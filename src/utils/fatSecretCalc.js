// FatSecret Indonesia (fatsecret.co.id) x TKPI Kemenkes RI Calculation Engine
// Pure, deterministic nutrition math: serving-size scaling, Atwater calorie breakdown (% Fat / % Carbs / % Protein),
// kJ energy conversion, personal % AKG (Angka Kecukupan Gizi), and Meal Slot Diary aggregation.

import { GGL_DAILY_LIMITS, TKPI_MICRO_TARGETS, calculateNutriLevel } from '../data/kemenkesCurriculum.js';

export const MEAL_SLOTS = [
  { id: 'sarapan', labelId: 'Sarapan', labelEn: 'Breakfast', timeHint: '06:00 – 10:00', tone: 'butter' },
  { id: 'makan_siang', labelId: 'Makan Siang', labelEn: 'Lunch', timeHint: '11:30 – 14:30', tone: 'matcha' },
  { id: 'makan_malam', labelId: 'Makan Malam', labelEn: 'Dinner', timeHint: '18:00 – 21:00', tone: 'lavender' },
  { id: 'camilan', labelId: 'Camilan', labelEn: 'Snacks', timeHint: 'Kapan saja', tone: 'peach' },
];

export const FATSECRET_DEFAULT_AKG = {
  calories: 2000,
  fatG: 67,
  saturatedFatG: 20,
  carbsG: 300,
  fiberG: 30,
  proteinG: 60,
  sugarMaxG: GGL_DAILY_LIMITS.sugarG,
  sodiumMaxMg: GGL_DAILY_LIMITS.sodiumMg,
  calciumMg: TKPI_MICRO_TARGETS.calciumMg,
  ironMg: TKPI_MICRO_TARGETS.ironMg,
  vitaminCMg: TKPI_MICRO_TARGETS.vitaminCMg,
};

/**
 * Generates FatSecret-style practical serving size options for any Indonesian dish or ingredient.
 */
export function getServingOptionsForFood(food, lang = 'id') {
  const isEn = lang === 'en';
  const stdGrams = Math.max(20, Math.round(Number(food?.servingGrams || 250)));
  const isDrink = food?.tkpiGroup === 'K' || food?.category === 'Minuman';
  const unitName = isDrink
    ? isEn ? '1 glass' : '1 gelas'
    : isEn ? '1 standard serving' : '1 porsi standar';

  const options = [
    {
      id: 'std',
      label: `${unitName} (${stdGrams} g)`,
      grams: stdGrams,
      servings: 1,
    },
    {
      id: '100g',
      label: '100 g (Standar TKPI / FatSecret)',
      grams: 100,
      servings: Number((100 / stdGrams).toFixed(3)),
    },
    {
      id: 'half',
      label: isEn
        ? `1/2 serving (${Math.round(stdGrams * 0.5)} g)`
        : `½ porsi (${Math.round(stdGrams * 0.5)} g)`,
      grams: Math.round(stdGrams * 0.5),
      servings: 0.5,
    },
    {
      id: 'one-half',
      label: isEn
        ? `1.5 servings (${Math.round(stdGrams * 1.5)} g)`
        : `1½ porsi (${Math.round(stdGrams * 1.5)} g)`,
      grams: Math.round(stdGrams * 1.5),
      servings: 1.5,
    },
  ];

  // Avoid duplicate 100g option when standard serving is already 100g
  if (stdGrams === 100) {
    return options.filter((o) => o.id !== '100g');
  }
  return options;
}

/**
 * Calculates FatSecret Indonesia "Rincian Kalori" (% Fat, % Carbs, % Protein)
 * using Atwater factors: Fat = 9 kcal/g, Carbs = 4 kcal/g, Protein = 4 kcal/g.
 */
export function calculateCalorieBreakdown(fatG = 0, carbsG = 0, proteinG = 0) {
  const fKcal = Math.max(0, Number(fatG || 0)) * 9;
  const cKcal = Math.max(0, Number(carbsG || 0)) * 4;
  const pKcal = Math.max(0, Number(proteinG || 0)) * 4;
  const total = fKcal + cKcal + pKcal;

  if (total <= 0) {
    return { fatPct: 0, carbsPct: 0, proteinPct: 0, atwaterKcal: 0 };
  }

  const fatPct = Math.round((fKcal / total) * 100);
  const carbsPct = Math.round((cKcal / total) * 100);
  const proteinPct = Math.max(0, 100 - fatPct - carbsPct);

  return {
    fatPct,
    carbsPct,
    proteinPct,
    atwaterKcal: Math.round(total),
  };
}

/**
 * Full FatSecret-aligned Nutrition Facts calculation for a given food and gram/serving quantity.
 */
export function calculateFatSecretNutrition(food, options = {}) {
  const { grams = null, servings = 1, akgTarget = FATSECRET_DEFAULT_AKG, lang = 'id' } = options;
  const baseGrams = Math.max(1, Number(food?.servingGrams || 100));
  const targetGrams =
    grams != null && Number.isFinite(Number(grams)) && Number(grams) > 0
      ? Number(grams)
      : baseGrams * Math.max(0.1, Number(servings || 1));

  const factor = targetGrams / baseGrams;
  const effectiveServings = Number(factor.toFixed(2));

  const carbsG = Number((Math.max(0, Number(food?.carbsG ?? 0)) * factor).toFixed(1));
  const proteinG = Number((Math.max(0, Number(food?.proteinG ?? 0)) * factor).toFixed(1));
  const fatG = Number((Math.max(0, Number(food?.fatG ?? 0)) * factor).toFixed(1));
  const saturatedFatG = Number(
    (Math.max(0, Number(food?.saturatedFatG ?? (food?.fatG ?? 0) * 0.32)) * factor).toFixed(1)
  );
  const fiberG = Number((Math.max(0, Number(food?.fiberG ?? 0)) * factor).toFixed(1));
  const sugarG = Number((Math.max(0, Number(food?.sugarG ?? 0)) * factor).toFixed(1));
  const sodiumMg = Math.round(Math.max(0, Number(food?.sodiumMg ?? 0)) * factor);
  const calciumMg = Math.round(Math.max(0, Number(food?.calciumMg ?? 0)) * factor);
  const ironMg = Number((Math.max(0, Number(food?.ironMg ?? 0)) * factor).toFixed(1));
  const vitaminCMg = Math.round(Math.max(0, Number(food?.vitaminCMg ?? 0)) * factor);

  const breakdown = calculateCalorieBreakdown(fatG, carbsG, proteinG);

  // Align energy with Atwater if catalog kcal is missing; otherwise scale accurately
  const rawScaledKcal = Math.round(Math.max(0, Number(food?.caloriesKcal ?? 0)) * factor);
  const caloriesKcal = rawScaledKcal > 0 ? rawScaledKcal : breakdown.atwaterKcal;
  const energyKj = Math.round(caloriesKcal * 4.184);

  const akg = { ...FATSECRET_DEFAULT_AKG, ...akgTarget };
  const pct = (val, ref) => (ref > 0 ? Math.round((val / ref) * 100) : 0);

  const akgPct = {
    calories: pct(caloriesKcal, akg.calories),
    fat: pct(fatG, akg.fatG),
    saturatedFat: pct(saturatedFatG, akg.saturatedFatG),
    carbs: pct(carbsG, akg.carbsG),
    fiber: pct(fiberG, akg.fiberG),
    protein: pct(proteinG, akg.proteinG),
    sugar: pct(sugarG, akg.sugarMaxG),
    sodium: pct(sodiumMg, akg.sodiumMaxMg),
    calcium: pct(calciumMg, akg.calciumMg),
    iron: pct(ironMg, akg.ironMg),
    vitaminC: pct(vitaminCMg, akg.vitaminCMg),
  };

  const nutriLevel = calculateNutriLevel(
    { sugarG, sodiumMg, fatG, saturatedFatG, fiberG },
    lang
  );

  return {
    grams: Math.round(targetGrams),
    servings: effectiveServings,
    caloriesKcal,
    energyKj,
    carbsG,
    proteinG,
    fatG,
    saturatedFatG,
    fiberG,
    sugarG,
    sodiumMg,
    calciumMg,
    ironMg,
    vitaminCMg,
    co2eKg: Number((Math.max(0, Number(food?.co2eKg ?? 0.5)) * factor).toFixed(2)),
    waterFootprintL: Math.round(Math.max(0, Number(food?.waterFootprintL ?? 250)) * factor),
    priceIdr: Math.round(Math.max(0, Number(food?.basePriceMinor ?? food?.basePrice ?? 0)) * factor),
    breakdown,
    akgPct,
    nutriLevel,
  };
}

/**
 * Per-100g normalization helper (like FatSecret's "per 100g" table view).
 */
export function getPer100gFacts(food, akgTarget = FATSECRET_DEFAULT_AKG, lang = 'id') {
  return calculateFatSecretNutrition(food, { grams: 100, akgTarget, lang });
}

/**
 * Aggregates today's journal entries by FatSecret-style meal slots (Sarapan, Makan Siang, Makan Malam, Camilan)
 * and computes total RDI/AKG progress + remaining calories.
 */
export function summarizeDailyDiary(entries = [], personalAKG = FATSECRET_DEFAULT_AKG) {
  const bySlot = {};
  for (const slot of MEAL_SLOTS) {
    bySlot[slot.id] = {
      ...slot,
      entries: [],
      caloriesKcal: 0,
      carbsG: 0,
      proteinG: 0,
      fatG: 0,
      fiberG: 0,
    };
  }

  let caloriesKcal = 0;
  let carbsG = 0;
  let proteinG = 0;
  let fatG = 0;
  let fiberG = 0;
  let sugarG = 0;
  let sodiumMg = 0;
  let co2eKg = 0;
  let waterFootprintL = 0;
  let totalSpend = 0;
  let esgSum = 0;
  let count = 0;

  for (const entry of entries) {
    const slotId = bySlot[entry.mealSlot] ? entry.mealSlot : 'makan_siang';
    const kcal = Number(entry.caloriesKcal || 0);
    const carbs = Number(entry.carbsG || 0);
    const prot = Number(entry.proteinG || 0);
    const fat = Number(entry.fatG || 0);
    const fib = Number(entry.fiberG || 0);

    bySlot[slotId].entries.push(entry);
    bySlot[slotId].caloriesKcal += kcal;
    bySlot[slotId].carbsG = Number((bySlot[slotId].carbsG + carbs).toFixed(1));
    bySlot[slotId].proteinG = Number((bySlot[slotId].proteinG + prot).toFixed(1));
    bySlot[slotId].fatG = Number((bySlot[slotId].fatG + fat).toFixed(1));
    bySlot[slotId].fiberG = Number((bySlot[slotId].fiberG + fib).toFixed(1));

    caloriesKcal += kcal;
    carbsG += carbs;
    proteinG += prot;
    fatG += fat;
    fiberG += fib;
    sugarG += Number(entry.sugarG || 0);
    sodiumMg += Number(entry.sodiumMg || 0);
    co2eKg += Number(entry.co2eKg || 0);
    waterFootprintL += Number(entry.waterFootprintL || 0);
    totalSpend += Number(entry.amountMinor || 0);
    esgSum += Number(entry.esgScore || 75);
    count += Number(entry.servings || 1);
  }

  const targetKcal = Math.max(1200, Number(personalAKG?.calories || 2000));
  const remainingKcal = targetKcal - Math.round(caloriesKcal);
  const progressPct = Math.min(100, Math.round((caloriesKcal / targetKcal) * 100));
  const macroBreakdown = calculateCalorieBreakdown(fatG, carbsG, proteinG);

  return {
    bySlot,
    count: Number(count.toFixed(1)),
    caloriesKcal: Math.round(caloriesKcal),
    energyKj: Math.round(caloriesKcal * 4.184),
    targetKcal,
    remainingKcal,
    progressPct,
    carbsG: Number(carbsG.toFixed(1)),
    proteinG: Number(proteinG.toFixed(1)),
    fatG: Number(fatG.toFixed(1)),
    fiberG: Number(fiberG.toFixed(1)),
    sugarG: Number(sugarG.toFixed(1)),
    sodiumMg: Math.round(sodiumMg),
    co2eKg: Number(co2eKg.toFixed(2)),
    waterFootprintL: Math.round(waterFootprintL),
    totalSpend: Math.round(totalSpend),
    avgEsg: entries.length ? Math.round(esgSum / entries.length) : 0,
    sugarPct: Math.round((sugarG / GGL_DAILY_LIMITS.sugarG) * 100),
    sodiumPct: Math.round((sodiumMg / GGL_DAILY_LIMITS.sodiumMg) * 100),
    fatPct: Math.round((fatG / GGL_DAILY_LIMITS.fatG) * 100),
    macroBreakdown,
  };
}
