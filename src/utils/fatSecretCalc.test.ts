import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCalorieBreakdown,
  calculateFatSecretNutrition,
  getPer100gFacts,
  getServingOptionsForFood,
  summarizeDailyDiary,
} from './fatSecretCalc';
import { indonesianMenuCatalog } from '../data/foodCatalog';

const gadoGado = indonesianMenuCatalog.find((m) => m.id === 'gado-gado')!;

test('Atwater calorie breakdown percentages sum cleanly to 100%', () => {
  const res = calculateCalorieBreakdown(12.5, 46, 16.5);
  assert.equal(res.fatPct + res.carbsPct + res.proteinPct, 100);
  // Fat: 112.5 kcal, Carbs: 184 kcal, Protein: 66 kcal -> Total 362.5 kcal
  assert.equal(res.atwaterKcal, 363);
  assert.equal(res.fatPct, 31);
  assert.equal(res.carbsPct, 51);
  assert.equal(res.proteinPct, 18);
});

test('Zero-calorie drinks return 0% macro breakdown without NaN', () => {
  const res = calculateCalorieBreakdown(0, 0, 0);
  assert.deepEqual(res, { fatPct: 0, carbsPct: 0, proteinPct: 0, atwaterKcal: 0 });
});

test('FatSecret serving scaling accurately computes per-100g and custom grams', () => {
  const std = calculateFatSecretNutrition(gadoGado, { servings: 1 });
  assert.equal(std.grams, 320);
  assert.equal(std.caloriesKcal, 390);
  assert.equal(std.energyKj, Math.round(390 * 4.184));

  const per100 = getPer100gFacts(gadoGado);
  assert.equal(per100.grams, 100);
  assert.equal(per100.caloriesKcal, Math.round(390 * (100 / 320)));
  assert.equal(per100.proteinG, Number((16.5 * (100 / 320)).toFixed(1)));

  const half = calculateFatSecretNutrition(gadoGado, { grams: 160 });
  assert.equal(half.caloriesKcal, 195);
  assert.equal(half.servings, 0.5);
});

test('Serving options include standard portion and 100g reference', () => {
  const opts = getServingOptionsForFood(gadoGado, 'id');
  assert.ok(opts.some((o) => o.grams === 320));
  assert.ok(opts.some((o) => o.grams === 100));
  assert.ok(opts.some((o) => o.grams === 160));
});

test('Daily diary aggregates entries cleanly across FatSecret meal slots', () => {
  const summary = summarizeDailyDiary(
    [
      {
        logId: '1',
        mealSlot: 'sarapan',
        servings: 1,
        caloriesKcal: 390,
        carbsG: 46,
        proteinG: 16.5,
        fatG: 12.5,
        fiberG: 9.2,
        sugarG: 5.5,
        sodiumMg: 460,
        co2eKg: 0.34,
        waterFootprintL: 260,
        amountMinor: 12000,
        esgScore: 91,
      },
      {
        logId: '2',
        mealSlot: 'makan_siang',
        servings: 1,
        caloriesKcal: 465,
        carbsG: 48,
        proteinG: 30.5,
        fatG: 11.8,
        fiberG: 4.5,
        sugarG: 3.2,
        sodiumMg: 520,
        co2eKg: 0.72,
        waterFootprintL: 380,
        amountMinor: 24000,
        esgScore: 79,
      },
    ],
    { calories: 2000 }
  );

  assert.equal(summary.caloriesKcal, 855);
  assert.equal(summary.remainingKcal, 1145);
  assert.equal(summary.bySlot.sarapan.caloriesKcal, 390);
  assert.equal(summary.bySlot.makan_siang.caloriesKcal, 465);
  assert.equal(summary.bySlot.makan_malam.entries.length, 0);
  assert.equal(summary.avgEsg, 85);
});
