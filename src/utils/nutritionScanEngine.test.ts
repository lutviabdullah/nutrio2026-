import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INDONESIAN_BARCODE_MAP,
  QUICK_ADD_COMPONENTS,
  TKPI_PER_100G_ANCHORS,
  aggregateActiveComponents,
  buildTkpiReferencePrompt,
  deriveIsiPiringkuFromComponents,
  lookupFoodByQueryOrBarcode,
  reconcileComponentNutrition,
  reconcileFullScanAnalysis,
} from './nutritionScanEngine';
import { indonesianMenuCatalog } from '../data/foodCatalog';
import { calculateNutriLevel } from '../data/kemenkesCurriculum';

test('Atwater reconciliation fixes both overly high and overly low AI calorie hallucinations', () => {
  // 20g carbs (80) + 10g protein (40) + 5g fat (45) = 165 kcal expected
  const inflated = reconcileComponentNutrition({
    nameId: 'Ayam Bakar',
    grams: 100,
    caloriesKcal: 420,
    carbsG: 20,
    proteinG: 10,
    fatG: 5,
    plateGroup: 'lauk',
  });
  assert.equal(inflated.caloriesKcal, 165);

  const deflated = reconcileComponentNutrition({
    nameId: 'Nasi Goreng',
    grams: 150,
    caloriesKcal: 60,
    carbsG: 20,
    proteinG: 10,
    fatG: 5,
    plateGroup: 'pokok',
  });
  assert.equal(deflated.caloriesKcal, 165);
});

test('Physical macro-density constraint clamps impossible macro sums above gram weight', () => {
  const clamped = reconcileComponentNutrition({
    nameId: 'Sampel Tidak Valid',
    grams: 100,
    caloriesKcal: 1800,
    carbsG: 120,
    proteinG: 80,
    fatG: 50,
    plateGroup: 'lauk',
  });
  const totalMacros = clamped.carbsG + clamped.proteinG + clamped.fatG;
  assert.ok(totalMacros <= 101, `Expected scaled macros <= 100g, got ${totalMacros}`);
  assert.ok(clamped.caloriesKcal <= 900);
});

test('Unchecking Es Teh Manis drops dish sugar & improves Nutri Level from D to A/B accurately', () => {
  const baseDish = {
    id: 'nasi-tempe-teh',
    name: 'Nasi Merah, Tempe & Es Teh Manis',
    servingGrams: 465,
    caloriesKcal: 382,
    carbsG: 71.8,
    proteinG: 11.9,
    fatG: 7.1,
    saturatedFatG: 1.9,
    fiberG: 5.1,
    sugarG: 27.4,
    sodiumMg: 139,
    co2eKg: 0.51,
  };

  const components = [
    reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-nasi-merah')!, 0),
    reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-tempe-goreng')!, 1),
    reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-es-teh-manis')!, 2),
  ];

  const withTea = aggregateActiveComponents(baseDish, components, 1);
  assert.equal(withTea.activeCount, 3);
  assert.ok(withTea.effectiveDish.sugarG >= 27);
  assert.equal(calculateNutriLevel(withTea.effectiveDish, 'id').grade, 'D');

  const withoutTea = aggregateActiveComponents(
    baseDish,
    components.map((c) => (c.id === 'qa-es-teh-manis' ? { ...c, checked: false } : c)),
    1
  );
  assert.equal(withoutTea.activeCount, 2);
  assert.ok(withoutTea.effectiveDish.sugarG < 1.5);
  assert.equal(withoutTea.effectiveDish.proteinG, 11.9);
  assert.equal(calculateNutriLevel(withoutTea.effectiveDish, 'id').grade, 'A');
});

test('Editing grams on one component scales only that component without altering other items', () => {
  const rice = reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-nasi-putih')!, 0);
  const egg = reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-telur-rebus')!, 1);
  const baseDish = {
    id: 'rice-egg',
    name: 'Nasi & Telur',
    servingGrams: 205,
    caloriesKcal: rice.caloriesKcal + egg.caloriesKcal,
    carbsG: rice.carbsG + egg.carbsG,
    proteinG: rice.proteinG + egg.proteinG,
    fatG: rice.fatG + egg.fatG,
  };

  // Halve rice from 150g -> 75g while keeping egg untouched at 55g
  const edited = aggregateActiveComponents(
    baseDish,
    [{ ...rice, grams: 75 }, egg],
    1
  );

  assert.equal(edited.effectiveDish.servingGrams, 130);
  assert.equal(edited.effectiveDish.carbsG, Number((rice.carbsG * 0.5 + egg.carbsG).toFixed(1)));
  assert.equal(edited.effectiveDish.proteinG, Number((rice.proteinG * 0.5 + egg.proteinG).toFixed(1)));
});

test('Adding a side component (Kerupuk / Sambal) increments calories, fat, and sodium accurately', () => {
  const rice = reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-nasi-putih')!, 0);
  const sambal = reconcileComponentNutrition(QUICK_ADD_COMPONENTS.find((c) => c.id === 'qa-sambal')!, 1);
  const baseDish = { id: 'rice-only', servingGrams: 150, caloriesKcal: rice.caloriesKcal };

  const before = aggregateActiveComponents(baseDish, [rice], 1);
  const after = aggregateActiveComponents(baseDish, [rice, sambal], 1);

  assert.equal(after.activeCount, 2);
  assert.equal(after.effectiveDish.sodiumMg, rice.sodiumMg + sambal.sodiumMg);
  assert.ok(after.effectiveDish.caloriesKcal > before.effectiveDish.caloriesKcal);
});

test('BPOM Nutrition Label scan preserves label-declared calories while flagging Atwater delta audit', () => {
  const res = reconcileFullScanAnalysis(
    {
      scanType: 'nutrition_label',
      confidence: 95,
      dishNameId: 'Minuman Susu Oat Kemasan',
      dishNameEn: 'Packaged Oat Milk',
      estimatedGrams: 250,
      caloriesKcal: 130,
      carbsG: 20,
      proteinG: 3,
      fatG: 4.5,
      fiberG: 2,
      sugarG: 11,
      sodiumMg: 120,
      labelInfo: {
        productName: 'Oat Milk 250 ml',
        servingsPerPack: 1,
        servingSizeG: 250,
      },
      components: [],
    },
    indonesianMenuCatalog
  );

  assert.equal(res.scanType, 'nutrition_label');
  assert.equal(res.caloriesKcal, 130);
  assert.equal(res.accuracyAudit.groundingSource, 'BPOM Nutrition Facts OCR');
  assert.equal(res.accuracyAudit.isAtwaterAligned, true);
  assert.equal(res.labelInfo?.servingSizeG, 250);
});

test('Indonesian barcode & query lookup finds exact TKPI dishes accurately', () => {
  const byBarcode = lookupFoodByQueryOrBarcode('8992761134019', indonesianMenuCatalog);
  assert.equal(byBarcode.matchType, 'barcode');
  assert.equal(byBarcode.match?.id, 'gado-gado');

  for (const mappedId of Object.values(INDONESIAN_BARCODE_MAP)) {
    assert.ok(indonesianMenuCatalog.some((d) => d.id === mappedId), `Missing barcode target ${mappedId}`);
  }

  const byText = lookupFoodByQueryOrBarcode('papeda', indonesianMenuCatalog);
  assert.equal(byText.matchType, 'catalog');
  assert.equal(byText.match?.id, 'papeda-kuah-kuning');
});

test('Isi Piringku ratios sum cleanly to 100 and TKPI reference prompt includes core Indonesian anchors', () => {
  const split = deriveIsiPiringkuFromComponents([
    { grams: 150, plateGroup: 'pokok', checked: true },
    { grams: 120, plateGroup: 'sayur', checked: true },
    { grams: 80, plateGroup: 'lauk', checked: true },
    { grams: 50, plateGroup: 'buah', checked: true },
  ]);
  assert.equal(split.pokok + split.sayur + split.lauk + split.buah, 100);
  assert.ok(split.pokok > split.lauk);

  assert.ok(TKPI_PER_100G_ANCHORS.length >= 25);
  const prompt = buildTkpiReferencePrompt();
  assert.match(prompt, /Nasi putih kukus: 130 kkal/);
  assert.match(prompt, /Tempe goreng: 225 kkal/);
});
