// Precision Indonesian Food & BPOM Label Nutrition Reconciliation Engine
// Aligns Gemini Vision & Manual Lookups with TKPI Kemenkes RI, FatSecret Atwater factors (4/4/9),
// Physical macro-density constraints, KMK 301/2026 Nutri Level, and Isi Piringku ratios.

export const TKPI_PER_100G_ANCHORS = [
  { id: 'nasi-putih', nameId: 'Nasi putih kukus', nameEn: 'Steamed white rice', kcal: 130, carbs: 28.6, prot: 2.7, fat: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1, co2ePerKg: 1.9 },
  { id: 'nasi-merah', nameId: 'Nasi merah kukus', nameEn: 'Steamed red rice', kcal: 117, carbs: 24.7, prot: 2.5, fat: 0.9, fiber: 2.2, sugar: 0.2, sodium: 2, co2ePerKg: 1.7 },
  { id: 'nasi-goreng', nameId: 'Nasi goreng standar', nameEn: 'Indonesian fried rice', kcal: 182, carbs: 24.5, prot: 4.8, fat: 7.2, fiber: 1.1, sugar: 2.6, sodium: 310, co2ePerKg: 2.8 },
  { id: 'lontong', nameId: 'Lontong / ketupat', nameEn: 'Compressed rice cake', kcal: 140, carbs: 30.6, prot: 2.8, fat: 0.4, fiber: 0.5, sugar: 0.1, sodium: 4, co2ePerKg: 1.7 },
  { id: 'mie-goreng', nameId: 'Mie kuning / mie goreng', nameEn: 'Fried wheat noodles', kcal: 175, carbs: 25.0, prot: 4.5, fat: 6.4, fiber: 1.3, sugar: 2.1, sodium: 360, co2ePerKg: 2.6 },
  { id: 'ayam-goreng', nameId: 'Ayam goreng tanpa tepung', nameEn: 'Fried chicken (bone-in avg)', kcal: 245, carbs: 1.2, prot: 23.0, fat: 16.5, fiber: 0, sugar: 0, sodium: 240, co2ePerKg: 6.2 },
  { id: 'ayam-crispy', nameId: 'Ayam goreng tepung (crispy)', nameEn: 'Battered crispy fried chicken', kcal: 278, carbs: 14.5, prot: 18.5, fat: 16.2, fiber: 0.4, sugar: 0.8, sodium: 420, co2ePerKg: 6.4 },
  { id: 'ayam-bakar', nameId: 'Ayam bakar / panggang kecap', nameEn: 'Grilled sweet soy chicken', kcal: 192, carbs: 3.8, prot: 25.5, fat: 8.2, fiber: 0.2, sugar: 2.4, sodium: 280, co2ePerKg: 5.8 },
  { id: 'ayam-suwir', nameId: 'Daging ayam rebus / soto', nameEn: 'Shredded poached chicken', kcal: 165, carbs: 0, prot: 29.0, fat: 5.2, fiber: 0, sugar: 0, sodium: 130, co2ePerKg: 5.5 },
  { id: 'rendang-sapi', nameId: 'Rendang daging sapi', nameEn: 'Beef rendang', kcal: 285, carbs: 5.2, prot: 22.8, fat: 19.2, fiber: 0.8, sugar: 2.4, sodium: 390, co2ePerKg: 24.0 },
  { id: 'ikan-bakar', nameId: 'Ikan kembung / tongkol bakar', nameEn: 'Grilled mackerel / tuna', kcal: 176, carbs: 2.4, prot: 22.8, fat: 8.2, fiber: 0, sugar: 1.2, sodium: 220, co2ePerKg: 4.2 },
  { id: 'ikan-goreng', nameId: 'Ikan lele / kembung goreng', nameEn: 'Fried fish', kcal: 232, carbs: 1.5, prot: 20.5, fat: 16.0, fiber: 0, sugar: 0, sodium: 250, co2ePerKg: 4.6 },
  { id: 'tempe-goreng', nameId: 'Tempe goreng', nameEn: 'Fried tempe', kcal: 225, carbs: 10.6, prot: 18.0, fat: 12.6, fiber: 4.0, sugar: 0.6, sodium: 275, co2ePerKg: 2.3 },
  { id: 'tempe-kukus', nameId: 'Tempe kukus / bacem', nameEn: 'Steamed or braised tempe', kcal: 195, carbs: 13.5, prot: 18.5, fat: 7.5, fiber: 4.2, sugar: 3.4, sodium: 240, co2ePerKg: 2.0 },
  { id: 'tahu-goreng', nameId: 'Tahu goreng', nameEn: 'Fried tofu', kcal: 124, carbs: 2.4, prot: 9.6, fat: 8.4, fiber: 0.5, sugar: 0.3, sodium: 180, co2ePerKg: 1.6 },
  { id: 'tahu-kukus', nameId: 'Tahu putih kukus', nameEn: 'Steamed white tofu', kcal: 80, carbs: 1.9, prot: 8.2, fat: 4.8, fiber: 0.4, sugar: 0.3, sodium: 12, co2ePerKg: 1.3 },
  { id: 'telur-rebus', nameId: 'Telur ayam rebus', nameEn: 'Boiled chicken egg', kcal: 150, carbs: 1.1, prot: 12.5, fat: 10.5, fiber: 0, sugar: 1.1, sodium: 124, co2ePerKg: 4.0 },
  { id: 'telur-dadar', nameId: 'Telur dadar / ceplok minyak', nameEn: 'Pan-fried omelette / fried egg', kcal: 196, carbs: 1.5, prot: 11.8, fat: 15.8, fiber: 0, sugar: 0.8, sodium: 215, co2ePerKg: 4.2 },
  { id: 'sayur-rebus', nameId: 'Sayur rebus / lalapan segar', nameEn: 'Steamed veggies / raw greens', kcal: 34, carbs: 6.2, prot: 2.4, fat: 0.3, fiber: 3.1, sugar: 1.8, sodium: 28, co2ePerKg: 0.7 },
  { id: 'sayur-tumis', nameId: 'Tumis kangkung / bayam / capcay', nameEn: 'Stir-fried greens', kcal: 81, carbs: 7.8, prot: 2.8, fat: 4.4, fiber: 2.9, sugar: 1.5, sodium: 260, co2ePerKg: 0.9 },
  { id: 'bumbu-kacang', nameId: 'Bumbu kacang gado-gado / pecel', nameEn: 'Peanut sauce dressing', kcal: 215, carbs: 15.4, prot: 5.8, fat: 14.5, fiber: 2.2, sugar: 7.8, sodium: 420, co2ePerKg: 1.8 },
  { id: 'kuah-santan', nameId: 'Kuah gulai / santan kental', nameEn: 'Coconut curry gravy', kcal: 192, carbs: 5.0, prot: 2.0, fat: 18.2, fiber: 0.5, sugar: 1.6, sodium: 720, co2ePerKg: 2.1 },
  { id: 'sambal', nameId: 'Sambal goreng / terasi / matah', nameEn: 'Chili oil sambal', kcal: 185, carbs: 12.0, prot: 2.2, fat: 14.5, fiber: 2.5, sugar: 5.5, sodium: 1180, co2ePerKg: 1.1 },
  { id: 'kerupuk', nameId: 'Kerupuk aci / udang goreng', nameEn: 'Crispy fried crackers', kcal: 478, carbs: 61.5, prot: 4.2, fat: 24.0, fiber: 0.6, sugar: 1.5, sodium: 960, co2ePerKg: 1.8 },
  { id: 'buah-potong', nameId: 'Pepaya / pisang / semangka segar', nameEn: 'Fresh local fruit slices', kcal: 56, carbs: 13.5, prot: 0.7, fat: 0.2, fiber: 2.1, sugar: 9.2, sodium: 3, co2ePerKg: 0.6 },
  { id: 'es-teh-manis', nameId: 'Es teh manis (gula cair ~9%)', nameEn: 'Sweet iced tea', kcal: 43, carbs: 10.8, prot: 0, fat: 0, fiber: 0, sugar: 10.5, sodium: 5, co2ePerKg: 0.6 },
  { id: 'es-kopi-aren', nameId: 'Es kopi susu gula aren', nameEn: 'Palm sugar milk coffee', kcal: 77, carbs: 11.2, prot: 1.7, fat: 2.7, fiber: 0, sugar: 9.1, sodium: 30, co2ePerKg: 2.1 },
];

export function buildTkpiReferencePrompt() {
  const lines = TKPI_PER_100G_ANCHORS.map(
    (a) =>
      `- ${a.nameId}: ${a.kcal} kkal | K ${a.carbs}g | P ${a.prot}g | L ${a.fat}g | Serat ${a.fiber}g | Gula ${a.sugar}g | Na ${a.sodium}mg (per 100g)`
  );
  return `Acuan TKPI Kemenkes RI & FatSecret Indonesia per 100g/100ml:\n${lines.join('\n')}`;
}

export const SCAN_CONTEXT_OPTIONS = {
  scanModes: [
    { id: 'auto', labelId: 'Otomatis', labelEn: 'Auto' },
    { id: 'plate', labelId: 'Foto Piring', labelEn: 'Meal Plate' },
    { id: 'label', labelId: 'Label Gizi BPOM', labelEn: 'Nutrition Label' },
  ],
  cookingStyles: [
    { id: 'auto', labelId: 'Auto (Dari Foto)', labelEn: 'Auto (Visual)' },
    { id: 'steamed_grilled', labelId: 'Kukus / Bakar', labelEn: 'Steamed / Grilled' },
    { id: 'fried', labelId: 'Goreng / Tepung', labelEn: 'Fried / Crispy' },
    { id: 'santan', labelId: 'Santan / Kuah Kental', labelEn: 'Coconut Gravy' },
  ],
  portionSizes: [
    { id: 'auto', labelId: 'Porsi Normal', labelEn: 'Standard Plate' },
    { id: 'small', labelId: 'Porsi Kecil / 1/2 Nasi', labelEn: 'Small / Half Rice' },
    { id: 'large', labelId: 'Porsi Jumbo / Tambah', labelEn: 'Large / Extra' },
  ],
  sweetnessLevels: [
    { id: 'auto', labelId: 'Normal', labelEn: 'Regular' },
    { id: 'less_sugar', labelId: 'Less Sugar (30-50%)', labelEn: 'Less Sugar' },
    { id: 'no_sugar', labelId: 'Tawar (0g Gula)', labelEn: 'Unsweetened' },
  ],
};

export const QUICK_ADD_COMPONENTS = [
  {
    id: 'qa-nasi-putih',
    nameId: 'Nasi putih (1 centong)',
    nameEn: 'Steamed white rice (150g)',
    grams: 150,
    caloriesKcal: 191,
    carbsG: 42.9,
    proteinG: 4.0,
    fatG: 0.4,
    saturatedFatG: 0.1,
    fiberG: 0.6,
    sugarG: 0.1,
    sodiumMg: 2,
    co2eKg: 0.28,
    plateGroup: 'pokok',
    preparationNote: 'kukus',
  },
  {
    id: 'qa-nasi-merah',
    nameId: 'Nasi merah (150g)',
    nameEn: 'Steamed red rice (150g)',
    grams: 150,
    caloriesKcal: 176,
    carbsG: 37.0,
    proteinG: 3.8,
    fatG: 1.4,
    saturatedFatG: 0.3,
    fiberG: 3.3,
    sugarG: 0.3,
    sodiumMg: 3,
    co2eKg: 0.25,
    plateGroup: 'pokok',
    preparationNote: 'kukus',
  },
  {
    id: 'qa-tempe-goreng',
    nameId: 'Tempe goreng (1 ptg)',
    nameEn: 'Fried tempe (1 pc)',
    grams: 45,
    caloriesKcal: 103,
    carbsG: 4.8,
    proteinG: 8.1,
    fatG: 5.7,
    saturatedFatG: 1.6,
    fiberG: 1.8,
    sugarG: 0.3,
    sodiumMg: 124,
    co2eKg: 0.1,
    plateGroup: 'lauk',
    preparationNote: 'goreng',
  },
  {
    id: 'qa-tahu-goreng',
    nameId: 'Tahu goreng (1 ptg)',
    nameEn: 'Fried tofu (1 pc)',
    grams: 50,
    caloriesKcal: 62,
    carbsG: 1.2,
    proteinG: 4.8,
    fatG: 4.2,
    saturatedFatG: 1.1,
    fiberG: 0.3,
    sugarG: 0.2,
    sodiumMg: 90,
    co2eKg: 0.08,
    plateGroup: 'lauk',
    preparationNote: 'goreng',
  },
  {
    id: 'qa-telur-rebus',
    nameId: 'Telur rebus (1 btr)',
    nameEn: 'Hard-boiled egg (1 pc)',
    grams: 55,
    caloriesKcal: 82,
    carbsG: 0.6,
    proteinG: 6.9,
    fatG: 5.8,
    saturatedFatG: 1.8,
    fiberG: 0,
    sugarG: 0.6,
    sodiumMg: 68,
    co2eKg: 0.22,
    plateGroup: 'lauk',
    preparationNote: 'rebus',
  },
  {
    id: 'qa-sayur-tumis',
    nameId: 'Sayur tumis / bayam',
    nameEn: 'Stir-fried greens',
    grams: 80,
    caloriesKcal: 65,
    carbsG: 6.2,
    proteinG: 2.2,
    fatG: 3.5,
    saturatedFatG: 0.8,
    fiberG: 2.3,
    sugarG: 1.2,
    sodiumMg: 208,
    co2eKg: 0.07,
    plateGroup: 'sayur',
    preparationNote: 'tumis',
  },
  {
    id: 'qa-sambal',
    nameId: 'Sambal terasi / ijo (1 sdm)',
    nameEn: 'Indonesian chili sambal (1 tbsp)',
    grams: 15,
    caloriesKcal: 30,
    carbsG: 1.8,
    proteinG: 0.3,
    fatG: 2.4,
    saturatedFatG: 0.6,
    fiberG: 0.4,
    sugarG: 0.8,
    sodiumMg: 180,
    co2eKg: 0.02,
    plateGroup: 'bumbu',
    preparationNote: 'goreng',
  },
  {
    id: 'qa-kerupuk',
    nameId: 'Kerupuk putih / udang (1 bh)',
    nameEn: 'Fried cracker (1 pc)',
    grams: 15,
    caloriesKcal: 72,
    carbsG: 9.2,
    proteinG: 0.6,
    fatG: 3.6,
    saturatedFatG: 1.1,
    fiberG: 0.1,
    sugarG: 0.2,
    sodiumMg: 145,
    co2eKg: 0.03,
    plateGroup: 'pokok',
    preparationNote: 'goreng',
  },
  {
    id: 'qa-kuah-santan',
    nameId: 'Siraman kuah gulai / santan',
    nameEn: 'Extra coconut curry gravy',
    grams: 30,
    caloriesKcal: 58,
    carbsG: 1.5,
    proteinG: 0.6,
    fatG: 5.5,
    saturatedFatG: 4.1,
    fiberG: 0.2,
    sugarG: 0.5,
    sodiumMg: 215,
    co2eKg: 0.06,
    plateGroup: 'bumbu',
    preparationNote: 'santan',
  },
  {
    id: 'qa-es-teh-manis',
    nameId: 'Es teh manis (1 gelas)',
    nameEn: 'Sweet iced tea (1 glass)',
    grams: 250,
    caloriesKcal: 108,
    carbsG: 27.0,
    proteinG: 0,
    fatG: 0,
    saturatedFatG: 0,
    fiberG: 0,
    sugarG: 27.0,
    sodiumMg: 12,
    co2eKg: 0.16,
    plateGroup: 'minuman',
    preparationNote: 'gula cair',
  },
  {
    id: 'qa-pepaya',
    nameId: 'Pepaya potong segar',
    nameEn: 'Fresh sliced papaya',
    grams: 120,
    caloriesKcal: 54,
    carbsG: 12.5,
    proteinG: 0.6,
    fatG: 0.2,
    saturatedFatG: 0.1,
    fiberG: 2.2,
    sugarG: 9.4,
    sodiumMg: 4,
    co2eKg: 0.07,
    plateGroup: 'buah',
    preparationNote: 'segar',
  },
];

export const INDONESIAN_BARCODE_MAP = {
  '8991002101122': 'tempe-bowl',
  '8992761134019': 'gado-gado',
  '8993053210045': 'soto-ayam',
  '8994019882103': 'pepes-ikan-mas',
  '8995112009341': 'rendang',
  '8996001442098': 'bubur-kacang-hijau',
  '8997009112340': 'nasi-goreng',
  '8998866200315': 'kopi-susu-aren',
};

const VALID_GROUPS = new Set(['pokok', 'sayur', 'lauk', 'buah', 'minuman', 'bumbu']);

function estimateComponentCo2e(nameLower, plateGroup, grams) {
  if (/rendang|sapi|beef|rawon|bakso|empal|iga|tetelan/.test(nameLower)) {
    return Number((grams * 0.022).toFixed(3));
  }
  if (/ayam|bebek|telur|chicken|egg|duck/.test(nameLower)) {
    return Number((grams * 0.0055).toFixed(3));
  }
  if (/ikan|udang|cumi|tongkol|kembung|leleh|lele|fish|shrimp|tuna|mackerel/.test(nameLower)) {
    return Number((grams * 0.0045).toFixed(3));
  }
  if (plateGroup === 'minuman' && /susu|kopi|milk|latte|boba/.test(nameLower)) {
    return Number((grams * 0.0021).toFixed(3));
  }
  if (plateGroup === 'bumbu' && /santan|gulai|curry/.test(nameLower)) {
    return Number((grams * 0.002).toFixed(3));
  }
  return Number(Math.max(0.01, grams * 0.0012).toFixed(3));
}

/**
 * Normalizes a single recognized or user-edited food component using Atwater energy (4/4/9)
 * and physical mass-conservation bounds so impossible values cannot slip through.
 */
export function reconcileComponentNutrition(rawComp = {}, idx = 0) {
  const grams = Math.max(1, Math.min(2000, Math.round(Number(rawComp?.grams || 50))));
  let carbsG = Math.max(0, Number(rawComp?.carbsG || 0));
  let proteinG = Math.max(0, Number(rawComp?.proteinG || 0));
  let fatG = Math.max(0, Number(rawComp?.fatG || 0));
  let fiberG = Math.max(0, Number(rawComp?.fiberG || 0));
  let sugarG = Math.max(0, Number(rawComp?.sugarG || 0));

  if (carbsG === 0 && sugarG > 0) {
    carbsG = Math.min(grams, sugarG);
  }

  // Enforce physical mass conservation: carbs + protein + fat cannot exceed edible gram weight
  const macroSum = carbsG + proteinG + fatG;
  if (macroSum > grams * 1.05 && macroSum > 0) {
    const scale = grams / macroSum;
    carbsG *= scale;
    proteinG *= scale;
    fatG *= scale;
    fiberG *= scale;
    sugarG *= scale;
  }

  carbsG = Number(carbsG.toFixed(1));
  proteinG = Number(proteinG.toFixed(1));
  fatG = Number(fatG.toFixed(1));
  fiberG = Number(Math.min(carbsG, fiberG).toFixed(1));
  sugarG = Number(Math.min(carbsG, sugarG).toFixed(1));

  const saturatedFatG =
    rawComp?.saturatedFatG != null && Number.isFinite(Number(rawComp.saturatedFatG))
      ? Number(Math.min(fatG, Math.max(0, Number(rawComp.saturatedFatG))).toFixed(1))
      : Number((fatG * 0.34).toFixed(1));

  const sodiumMg = Math.max(0, Math.min(grams * 400, Math.round(Number(rawComp?.sodiumMg || 0))));

  const atwater = Math.round(carbsG * 4 + proteinG * 4 + fatG * 9);
  const rawKcal = Math.max(0, Math.round(Number(rawComp?.caloriesKcal || 0)));
  let caloriesKcal =
    atwater > 0 && (rawKcal === 0 || Math.abs(rawKcal - atwater) > Math.max(25, atwater * 0.15))
      ? atwater
      : rawKcal || atwater;

  caloriesKcal = Math.min(caloriesKcal, Math.round(grams * 9));

  const plateGroup = VALID_GROUPS.has(rawComp?.plateGroup) ? rawComp.plateGroup : 'lauk';
  const nameId = String(rawComp?.nameId || `Komponen ${idx + 1}`).trim();
  const nameEn = String(rawComp?.nameEn || nameId).trim();
  const rawCo2 = Number(rawComp?.co2eKg);
  const co2eKg =
    Number.isFinite(rawCo2) && rawCo2 > 0
      ? Number(Math.min(15, Math.max(0.01, rawCo2)).toFixed(3))
      : estimateComponentCo2e(`${nameId} ${nameEn}`.toLowerCase(), plateGroup, grams);

  const rawConf = Number(rawComp?.confidence);
  const confidence =
    Number.isFinite(rawConf) && rawConf > 0
      ? Math.max(30, Math.min(99, Math.round(rawConf)))
      : 88;

  return {
    id: String(rawComp?.id || `comp-${idx}-${nameId.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18)}`),
    nameId,
    nameEn,
    grams,
    baseGrams: Number(rawComp?.baseGrams || grams),
    caloriesKcal,
    carbsG,
    proteinG,
    fatG,
    saturatedFatG,
    fiberG,
    sugarG,
    sodiumMg,
    co2eKg,
    plateGroup,
    preparationNote: String(rawComp?.preparationNote || '').trim().slice(0, 48),
    confidence,
    checked: rawComp?.checked !== false,
  };
}

/**
 * Derives Kemenkes Isi Piringku quadrant % (pokok, sayur, lauk, buah summing to 100)
 * directly from recognized plate component weights.
 */
export function deriveIsiPiringkuFromComponents(
  components = [],
  fallback = { pokok: 34, sayur: 30, lauk: 26, buah: 10 }
) {
  const active = (Array.isArray(components) ? components : []).filter((c) => c && c.checked !== false);
  const totals = { pokok: 0, sayur: 0, lauk: 0, buah: 0 };

  for (const c of active) {
    const g = Math.max(0, Number(c.grams || 0));
    if (c.plateGroup === 'pokok') totals.pokok += g;
    else if (c.plateGroup === 'sayur') totals.sayur += g;
    else if (c.plateGroup === 'lauk') totals.lauk += g;
    else if (c.plateGroup === 'buah') totals.buah += g;
  }

  const plateSum = totals.pokok + totals.sayur + totals.lauk + totals.buah;
  if (plateSum <= 0) {
    return fallback || { pokok: 34, sayur: 30, lauk: 26, buah: 10 };
  }

  const pokok = Math.round((totals.pokok / plateSum) * 100);
  const sayur = Math.round((totals.sayur / plateSum) * 100);
  const lauk = Math.round((totals.lauk / plateSum) * 100);
  const buah = Math.max(0, 100 - pokok - sayur - lauk);

  return { pokok, sayur, lauk, buah };
}

/**
 * Reconciles full Gemini/scanner output: components, Atwater totals, Isi Piringku,
 * alternatives, and deterministic accuracyAudit diagnostics.
 */
export function reconcileFullScanAnalysis(raw = {}, catalog = []) {
  const rawList = Array.isArray(raw?.components) ? raw.components : [];
  const components = rawList
    .filter((c) => c && typeof c.nameId === 'string' && c.nameId.trim().length > 0 && Number(c.grams) > 0)
    .map((c, idx) => reconcileComponentNutrition(c, idx));

  const scanType = ['plate_meal', 'nutrition_label', 'beverage'].includes(raw?.scanType)
    ? raw.scanType
    : 'plate_meal';

  let estimatedGrams = Math.max(10, Math.round(Number(raw?.estimatedGrams || 0)));
  let carbsG = Math.max(0, Number(raw?.carbsG || 0));
  let proteinG = Math.max(0, Number(raw?.proteinG || 0));
  let fatG = Math.max(0, Number(raw?.fatG || 0));
  let saturatedFatG = Math.max(0, Number(raw?.saturatedFatG ?? fatG * 0.34));
  let fiberG = Math.max(0, Number(raw?.fiberG || 0));
  let sugarG = Math.max(0, Number(raw?.sugarG || 0));
  let sodiumMg = Math.max(0, Math.round(Number(raw?.sodiumMg || 0)));
  let co2eKg = Number(Math.max(0.05, Number(raw?.co2eKg || 0.65)).toFixed(2));
  let rawTotalKcal = Math.max(0, Math.round(Number(raw?.caloriesKcal || 0)));

  if (scanType !== 'nutrition_label' && components.length > 0) {
    estimatedGrams = components.reduce((s, c) => s + c.grams, 0);
    carbsG = Number(components.reduce((s, c) => s + c.carbsG, 0).toFixed(1));
    proteinG = Number(components.reduce((s, c) => s + c.proteinG, 0).toFixed(1));
    fatG = Number(components.reduce((s, c) => s + c.fatG, 0).toFixed(1));
    saturatedFatG = Number(
      Math.min(
        fatG,
        components.reduce((s, c) => s + c.saturatedFatG, 0)
      ).toFixed(1)
    );
    fiberG = Number(
      Math.min(
        carbsG,
        components.reduce((s, c) => s + c.fiberG, 0)
      ).toFixed(1)
    );
    sugarG = Number(
      Math.min(
        carbsG,
        components.reduce((s, c) => s + c.sugarG, 0)
      ).toFixed(1)
    );
    sodiumMg = Math.round(components.reduce((s, c) => s + c.sodiumMg, 0));
    co2eKg = Number(Math.max(0.03, components.reduce((s, c) => s + c.co2eKg, 0)).toFixed(2));
    rawTotalKcal = components.reduce((s, c) => s + c.caloriesKcal, 0);
  } else {
    fiberG = Number(Math.min(Math.max(carbsG, fiberG), fiberG).toFixed(1));
    sugarG = Number(Math.min(Math.max(carbsG, sugarG), sugarG).toFixed(1));
    saturatedFatG = Number(Math.min(fatG, saturatedFatG).toFixed(1));
  }

  const atwaterExpectedKcal = Math.round(carbsG * 4 + proteinG * 4 + fatG * 9);
  const rawDeltaPct =
    atwaterExpectedKcal > 0
      ? Math.round((Math.abs(rawTotalKcal - atwaterExpectedKcal) / atwaterExpectedKcal) * 100)
      : 0;

  let caloriesKcal = rawTotalKcal || atwaterExpectedKcal;
  let atwaterAdjusted = false;
  if (
    scanType !== 'nutrition_label' &&
    atwaterExpectedKcal > 0 &&
    (rawTotalKcal === 0 || Math.abs(rawTotalKcal - atwaterExpectedKcal) > Math.max(30, atwaterExpectedKcal * 0.15))
  ) {
    caloriesKcal = atwaterExpectedKcal;
    atwaterAdjusted = true;
  }

  const finalDeltaPct =
    atwaterExpectedKcal > 0
      ? Math.round((Math.abs(caloriesKcal - atwaterExpectedKcal) / atwaterExpectedKcal) * 100)
      : 0;
  const isAtwaterAligned = finalDeltaPct <= 15 || atwaterAdjusted;

  const confidence = Math.max(30, Math.min(99, Math.round(Number(raw?.confidence || 88))));
  const confidenceTier = confidence >= 85 ? 'high' : confidence >= 70 ? 'medium' : 'low';

  const warningsId = [];
  const warningsEn = [];
  const prepBlob = components.map((c) => `${c.preparationNote} ${c.nameId}`.toLowerCase()).join(' ');

  if (confidence < 75) {
    warningsId.push('Foto agak redup atau tertutup — cek ulang berat gram tiap komponen di bawah.');
    warningsEn.push('Lighting or angle uncertainty detected — verify component gram weights below.');
  }
  if (/goreng|crispy|kerupuk|minyak/.test(prepBlob)) {
    warningsId.push('Makanan digoreng menyerap minyak tersembunyi — sesuaikan gram lauk bila ditiriskan.');
    warningsEn.push('Fried items absorb hidden cooking oil — adjust grams if drained lightly.');
  }
  if (/santan|gulai|rendang|kuah/.test(prepBlob)) {
    warningsId.push('Kuah santan/gulai padat lemak & natrium — hapus centang kuah bila tidak dihabiskan.');
    warningsEn.push('Coconut gravy/broth is rich in fat & sodium — uncheck it if you leave broth behind.');
  }
  if (sugarG >= 15) {
    warningsId.push(`Gula tinggi (${sugarG.toFixed(1)} g) — sesuaikan porsi jika pesan less sugar.`);
    warningsEn.push(`Elevated sugar (${sugarG.toFixed(1)} g) — lower portion if ordered less sugar.`);
  }
  if (sodiumMg >= 800) {
    warningsId.push(`Natrium tinggi (${sodiumMg} mg) — hampir setengah batas harian G1.`);
    warningsEn.push(`High sodium (${sodiumMg} mg) — nearly half of the daily G1 salt cap.`);
  }

  const catalogMatch =
    raw?.matchedCatalogId && raw.matchedCatalogId !== 'custom' && Array.isArray(catalog)
      ? catalog.find((item) => item.id === raw.matchedCatalogId)
      : null;

  const alternatives = (Array.isArray(raw?.alternatives) ? raw.alternatives : [])
    .filter((a) => a && (a.nameId || a.nameEn || a.catalogId))
    .slice(0, 3)
    .map((a) => ({
      nameId: String(a.nameId || a.nameEn || '').trim(),
      nameEn: String(a.nameEn || a.nameId || '').trim(),
      catalogId: a.catalogId ? String(a.catalogId).trim() : '',
      confidence: Math.max(25, Math.min(98, Math.round(Number(a.confidence || Math.max(40, confidence - 10))))),
      reasonId: String(a.reasonId || '').trim(),
      reasonEn: String(a.reasonEn || a.reasonId || '').trim(),
    }));

  const isiPiringku =
    scanType === 'nutrition_label'
      ? raw?.isiPiringku || { pokok: 25, sayur: 25, lauk: 25, buah: 25 }
      : deriveIsiPiringkuFromComponents(components, catalogMatch?.isiPiringku || raw?.isiPiringku);

  const labelInfo =
    scanType === 'nutrition_label' && raw?.labelInfo
      ? {
          productName: String(raw.labelInfo.productName || raw?.dishNameId || '').trim(),
          servingsPerPack: Number(raw.labelInfo.servingsPerPack || 1),
          servingSizeG: Number(raw.labelInfo.servingSizeG || estimatedGrams),
        }
      : null;

  return {
    ...raw,
    scanType,
    confidence,
    components,
    alternatives,
    labelInfo,
    estimatedGrams,
    caloriesKcal,
    carbsG: Number(carbsG.toFixed(1)),
    proteinG: Number(proteinG.toFixed(1)),
    fatG: Number(fatG.toFixed(1)),
    saturatedFatG: Number(saturatedFatG.toFixed(1)),
    fiberG: Number(fiberG.toFixed(1)),
    sugarG: Number(sugarG.toFixed(1)),
    sodiumMg,
    calciumMg: Math.max(0, Math.round(Number(raw?.calciumMg || catalogMatch?.calciumMg || 65))),
    ironMg: Number(Math.max(0, Number(raw?.ironMg || catalogMatch?.ironMg || 2.1)).toFixed(1)),
    vitaminCMg: Math.max(0, Math.round(Number(raw?.vitaminCMg || catalogMatch?.vitaminCMg || 10))),
    isiPiringku,
    co2eKg: Number(co2eKg.toFixed(2)),
    waterFootprintL: Math.max(20, Math.round(Number(raw?.waterFootprintL || catalogMatch?.waterFootprintL || 320))),
    flwRiskPct: Math.max(2, Math.min(45, Math.round(Number(raw?.flwRiskPct || catalogMatch?.flwRiskPct || 10)))),
    plantProteinRatio: Math.max(0, Math.min(100, Math.round(Number(raw?.plantProteinRatio ?? catalogMatch?.plantProteinRatio ?? 50)))),
    localFarmerPct: Math.max(20, Math.min(100, Math.round(Number(raw?.localFarmerPct ?? catalogMatch?.localFarmerPct ?? 88)))),
    portionReferenceCueId: String(raw?.portionReferenceCueId || '').trim(),
    portionReferenceCueEn: String(raw?.portionReferenceCueEn || '').trim(),
    accuracyAudit: {
      atwaterExpectedKcal,
      rawDeltaPct,
      atwaterDeltaPct: finalDeltaPct,
      atwaterAdjusted,
      isAtwaterAligned,
      confidenceTier,
      groundingSource:
        scanType === 'nutrition_label'
          ? 'BPOM Nutrition Facts OCR'
          : catalogMatch
            ? `TKPI (${catalogMatch.tkpiCode}) + Atwater`
            : 'TKPI Kemenkes RI + Atwater (4/4/9)',
      warningsId,
      warningsEn,
    },
  };
}

/**
 * Re-aggregates nutrition from toggled & gram-edited components accurately without shrinking hidden ratios.
 */
export function aggregateActiveComponents(baseDish, components = [], portionMultiplier = 1) {
  if (!baseDish) {
    return { activeCount: 0, effectiveDish: null, atwaterExpectedKcal: 0, isAtwaterAligned: true };
  }

  const list = Array.isArray(components) ? components : [];
  if (list.length === 0) {
    return {
      activeCount: 1,
      effectiveDish: baseDish,
      atwaterExpectedKcal: Math.round(
        Number(baseDish.carbsG || 0) * 4 +
          Number(baseDish.proteinG || 0) * 4 +
          Number(baseDish.fatG || 0) * 9
      ),
      isAtwaterAligned: true,
    };
  }

  const active = list.filter((c) => c && c.checked !== false);
  if (active.length === 0) {
    return {
      activeCount: 0,
      effectiveDish: {
        ...baseDish,
        servingGrams: 0,
        caloriesKcal: 0,
        carbsG: 0,
        proteinG: 0,
        fatG: 0,
        saturatedFatG: 0,
        fiberG: 0,
        sugarG: 0,
        sodiumMg: 0,
        co2eKg: 0,
        waterFootprintL: 0,
      },
      atwaterExpectedKcal: 0,
      isAtwaterAligned: true,
    };
  }

  let grams = 0;
  let caloriesKcal = 0;
  let carbsG = 0;
  let proteinG = 0;
  let fatG = 0;
  let saturatedFatG = 0;
  let fiberG = 0;
  let sugarG = 0;
  let sodiumMg = 0;
  let co2eKg = 0;

  for (const c of active) {
    const baseG = Math.max(1, Number(c.baseGrams || c.grams || 1));
    const curG = Math.max(1, Number(c.grams || baseG));
    const ratio = curG / baseG;

    grams += curG;
    caloriesKcal += Number(c.caloriesKcal || 0) * ratio;
    carbsG += Number(c.carbsG || 0) * ratio;
    proteinG += Number(c.proteinG || 0) * ratio;
    fatG += Number(c.fatG || 0) * ratio;
    saturatedFatG += Number(c.saturatedFatG ?? (c.fatG || 0) * 0.34) * ratio;
    fiberG += Number(c.fiberG || 0) * ratio;
    sugarG += Number(c.sugarG || 0) * ratio;
    sodiumMg += Number(c.sodiumMg || 0) * ratio;
    co2eKg += Number(c.co2eKg || 0.05) * ratio;
  }

  const roundedGrams = Math.max(10, Math.round(grams));
  const cRounded = Number(carbsG.toFixed(1));
  const pRounded = Number(proteinG.toFixed(1));
  const fRounded = Number(fatG.toFixed(1));
  const atwaterExpectedKcal = Math.round(cRounded * 4 + pRounded * 4 + fRounded * 9);
  const summedKcal = Math.round(caloriesKcal);
  const finalKcal =
    atwaterExpectedKcal > 0 && Math.abs(summedKcal - atwaterExpectedKcal) > Math.max(25, atwaterExpectedKcal * 0.15)
      ? atwaterExpectedKcal
      : summedKcal || atwaterExpectedKcal;

  const baseWeight = Math.max(1, Number(baseDish.servingGrams || roundedGrams));
  const microScale = roundedGrams / baseWeight;
  const mult = Math.max(0.1, Number(portionMultiplier || 1));

  const effectiveDish = {
    ...baseDish,
    servingGrams: roundedGrams,
    caloriesKcal: finalKcal,
    carbsG: cRounded,
    proteinG: pRounded,
    fatG: fRounded,
    saturatedFatG: Number(Math.min(fRounded, saturatedFatG).toFixed(1)),
    fiberG: Number(fiberG.toFixed(1)),
    sugarG: Number(sugarG.toFixed(1)),
    sodiumMg: Math.round(sodiumMg),
    calciumMg: Math.round(Number(baseDish.calciumMg || 60) * microScale),
    ironMg: Number((Number(baseDish.ironMg || 1.8) * microScale).toFixed(1)),
    vitaminCMg: Math.round(Number(baseDish.vitaminCMg || 8) * microScale),
    co2eKg: Number(Math.max(0.02, co2eKg).toFixed(2)),
    waterFootprintL: Math.max(15, Math.round(Number(baseDish.waterFootprintL || 250) * microScale)),
    isiPiringku: deriveIsiPiringkuFromComponents(active, baseDish.isiPiringku),
  };

  return {
    activeCount: active.length,
    effectiveDish,
    scaledCaloriesPreview: Math.round(finalKcal * mult),
    atwaterExpectedKcal,
    isAtwaterAligned: atwaterExpectedKcal === 0 || Math.abs(finalKcal - atwaterExpectedKcal) <= Math.max(25, atwaterExpectedKcal * 0.15),
  };
}

/**
 * Matches an EAN-13 barcode, TKPI code, or dish query against the TKPI catalog and barcode directory.
 */
export function lookupFoodByQueryOrBarcode(rawQuery = '', catalog = []) {
  const clean = String(rawQuery || '').trim();
  const qLower = clean.toLowerCase();
  const digits = clean.replace(/\D/g, '');

  if (!clean) {
    return { match: null, matchType: 'empty', alternatives: [] };
  }

  if (digits.length >= 8) {
    const mappedId = INDONESIAN_BARCODE_MAP[digits];
    const barcodeMatch =
      (mappedId && catalog.find((d) => d.id === mappedId)) ||
      catalog.find((d) => String(d.barcode || '') === digits);
    if (barcodeMatch) {
      return {
        match: barcodeMatch,
        matchType: 'barcode',
        barcode: digits,
        alternatives: catalog.filter((d) => d.id !== barcodeMatch.id).slice(0, 3),
      };
    }
  }

  const scored = catalog
    .map((item) => {
      const id = String(item.id || '').toLowerCase();
      const tkpi = String(item.tkpiCode || '').toLowerCase();
      const name = String(item.name || '').toLowerCase();
      const nameEn = String(item.nameEn || '').toLowerCase();
      const keywords = (item.keywords || []).map((k) => String(k).toLowerCase());

      let score = 0;
      if (id === qLower || tkpi === qLower) score += 100;
      if (name === qLower || nameEn === qLower) score += 90;
      if (name.includes(qLower) || nameEn.includes(qLower)) score += 60;
      if (tkpi.includes(qLower)) score += 50;
      for (const kw of keywords) {
        if (kw === qLower) score += 45;
        else if (qLower.includes(kw) || kw.includes(qLower)) score += 20;
      }
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return {
      match: scored[0].item,
      matchType: 'catalog',
      alternatives: scored.slice(1, 4).map((x) => x.item),
    };
  }

  return {
    match: null,
    matchType: 'custom',
    alternatives: catalog.slice(0, 3),
  };
}
