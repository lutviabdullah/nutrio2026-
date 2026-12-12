import { useEffect, useMemo, useState } from 'react';
import { Check, Leaf, Plus, Scale } from 'lucide-react';
import {
  MEAL_SLOTS,
  calculateFatSecretNutrition,
  getServingOptionsForFood,
} from '../utils/fatSecretCalc';
import { calculateFriendlyEcoImpact } from '../data/esgRelatable';
import { NutriGradeBadge } from './NutrioMascot';

function formatIDR(amountMinor) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amountMinor || 0));
}

export default function FatSecretNutritionCard({
  food,
  personalAKG,
  lang = 'id',
  defaultMealSlot = 'makan_siang',
  onLogFood,
  onOpenEsgSwap,
}) {
  const isEn = lang === 'en';
  const servingOptions = useMemo(() => getServingOptionsForFood(food, lang), [food, lang]);

  const [selectedPresetId, setSelectedPresetId] = useState('std');
  const [customGrams, setCustomGrams] = useState(String(food?.servingGrams || 100));
  const [mealSlot, setMealSlot] = useState(defaultMealSlot);
  const [justLogged, setJustLogged] = useState(false);

  useEffect(() => {
    setSelectedPresetId('std');
    setCustomGrams(String(food?.servingGrams || 100));
    setJustLogged(false);
  }, [food?.id, food?.servingGrams]);

  const activeGrams = useMemo(() => {
    if (selectedPresetId === 'custom') {
      const parsed = Number(customGrams);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : food?.servingGrams || 100;
    }
    const found = servingOptions.find((o) => o.id === selectedPresetId);
    return found ? found.grams : food?.servingGrams || 100;
  }, [selectedPresetId, customGrams, servingOptions, food?.servingGrams]);

  const facts = useMemo(
    () =>
      calculateFatSecretNutrition(food, {
        grams: activeGrams,
        akgTarget: personalAKG,
        lang,
      }),
    [food, activeGrams, personalAKG, lang]
  );

  const ecoFriendly = useMemo(
    () => calculateFriendlyEcoImpact(food, { servings: facts.servings }, lang),
    [food, facts.servings, lang]
  );

  if (!food) return null;

  const handleLog = () => {
    onLogFood?.({
      food,
      facts,
      mealSlot,
      earthScore: ecoFriendly.earthScore,
    });
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 2200);
  };

  return (
    <div className="bg-surface border border-line rounded-3xl p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-ink-soft font-medium">
            <span>{food.tkpiCode}</span>
            <span aria-hidden="true">·</span>
            <span>{food.region || 'Indonesia'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatIDR(facts.priceIdr)}</span>
          </div>
          <h3 className="font-display text-xl font-bold text-ink mt-1 leading-snug">
            {food.emoji} {isEn ? food.nameEn || food.name : food.name}
          </h3>
          <p className="text-sm text-ink-soft mt-0.5">
            {isEn ? food.subtitleEn || food.subtitle : food.subtitle}
          </p>
        </div>
        <NutriGradeBadge grade={facts.nutriLevel.grade} />
      </div>

      {/* Serving Size Calculator (FatSecret Style) */}
      <div className="mt-5 pt-4 border-t border-line">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
            <Scale size={14} className="text-matcha-accent" aria-hidden="true" />
            {isEn ? 'Serving Size (FatSecret & TKPI)' : 'Ukuran Porsi (Kalkulator FatSecret & TKPI)'}
          </span>
          <span className="font-mono text-xs text-ink-soft tabular-nums">{facts.grams} g</span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={isEn ? 'Serving presets' : 'Pilihan porsi'}>
          {servingOptions.map((opt) => {
            const active = selectedPresetId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedPresetId(opt.id);
                  setCustomGrams(String(opt.grams));
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-matcha-bg text-matcha-ink border-matcha-border'
                    : 'bg-cream text-ink-soft border-line hover:border-line-strong hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-line bg-cream text-xs text-ink-soft focus-within:border-matcha-accent">
            <span className="sr-only">{isEn ? 'Custom grams' : 'Gram bebas'}</span>
            <input
              type="number"
              min={10}
              max={2000}
              step={5}
              value={customGrams}
              onFocus={() => setSelectedPresetId('custom')}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setCustomGrams(e.target.value);
              }}
              className="w-14 bg-transparent font-mono font-semibold text-ink text-right outline-none tabular-nums"
              aria-label={isEn ? 'Custom weight in grams' : 'Berat bebas dalam gram'}
            />
            <span className="font-medium">g</span>
          </label>
        </div>
      </div>

      {/* FatSecret Headline Summary + Rincian Kalori */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-cream rounded-2xl p-4 border border-line">
        <div>
          <span className="text-xs font-medium text-ink-soft">
            {isEn ? 'Energy per selected serving' : 'Energi per porsi pilihan'}
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-mono text-3xl font-bold text-ink tabular-nums">
              {facts.caloriesKcal}
            </span>
            <span className="text-sm font-semibold text-ink-soft">kkal</span>
            <span className="font-mono text-xs text-ink-soft tabular-nums">
              ({facts.energyKj} kJ)
            </span>
          </div>
          <p className="text-xs text-matcha-ink font-medium mt-1 tabular-nums">
            {facts.akgPct.calories}% {isEn ? 'of your daily RDI' : 'dari AKG harianmu'} ({personalAKG?.calories || 2000} kkal)
          </p>
        </div>

        {/* FatSecret Signature Rincian Kalori Bar */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs font-semibold text-ink mb-1.5">
            <span className="whitespace-nowrap">{isEn ? 'Calorie Breakdown' : 'Rincian Kalori'}</span>
            <span className="font-mono text-[11px] text-ink-soft tabular-nums whitespace-nowrap">
              {facts.breakdown.fatPct}% L · {facts.breakdown.carbsPct}% K · {facts.breakdown.proteinPct}% P
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-oat overflow-hidden flex">
            <div
              className="h-full bg-peach-accent transition-all duration-300"
              style={{ width: `${facts.breakdown.fatPct}%` }}
              title={`Lemak ${facts.breakdown.fatPct}%`}
            />
            <div
              className="h-full bg-butter-accent transition-all duration-300"
              style={{ width: `${facts.breakdown.carbsPct}%` }}
              title={`Karbohidrat ${facts.breakdown.carbsPct}%`}
            />
            <div
              className="h-full bg-matcha-accent transition-all duration-300"
              style={{ width: `${facts.breakdown.proteinPct}%` }}
              title={`Protein ${facts.breakdown.proteinPct}%`}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2 text-xs tabular-nums">
            <div>
              <span className="text-peach-ink font-semibold block">{isEn ? 'Fat' : 'Lemak'}</span>
              <span className="font-mono font-bold text-ink">{facts.fatG}g</span>
            </div>
            <div>
              <span className="text-butter-ink font-semibold block">{isEn ? 'Carbs' : 'Karb'}</span>
              <span className="font-mono font-bold text-ink">{facts.carbsG}g</span>
            </div>
            <div>
              <span className="text-matcha-ink font-semibold block">Protein</span>
              <span className="font-mono font-bold text-ink">{facts.proteinG}g</span>
            </div>
          </div>
        </div>
      </div>

      {/* Authentic FatSecret Informasi Gizi Table */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between pb-2 border-b-2 border-ink">
          <h4 className="font-display text-sm font-bold text-ink">
            {isEn ? 'Nutrition Facts' : 'Informasi Gizi'}
          </h4>
          <span className="text-[11px] font-semibold text-ink-soft">
            {isEn ? '% Daily Value (AKG)' : '% AKG*'}
          </span>
        </div>

        <dl className="divide-y divide-line text-sm">
          {[
            { label: isEn ? 'Total Fat' : 'Lemak Total', val: `${facts.fatG} g`, pct: facts.akgPct.fat, bold: true },
            { label: isEn ? 'Saturated Fat' : 'Lemak Jenuh', val: `${facts.saturatedFatG} g`, pct: facts.akgPct.saturatedFat, indent: true },
            { label: isEn ? 'Total Carbohydrate' : 'Karbohidrat Total', val: `${facts.carbsG} g`, pct: facts.akgPct.carbs, bold: true },
            { label: isEn ? 'Dietary Fiber' : 'Serat Pangan', val: `${facts.fiberG} g`, pct: facts.akgPct.fiber, indent: true },
            { label: isEn ? 'Sugars' : 'Gula', val: `${facts.sugarG} g`, pct: facts.akgPct.sugar, indent: true },
            { label: 'Protein', val: `${facts.proteinG} g`, pct: facts.akgPct.protein, bold: true },
            { label: isEn ? 'Sodium' : 'Natrium (Garam)', val: `${facts.sodiumMg} mg`, pct: facts.akgPct.sodium, bold: true },
            { label: isEn ? 'Calcium (TKPI)' : 'Kalsium (TKPI)', val: `${facts.calciumMg} mg`, pct: facts.akgPct.calcium },
            { label: isEn ? 'Iron (TKPI)' : 'Zat Besi (TKPI)', val: `${facts.ironMg} mg`, pct: facts.akgPct.iron },
            { label: 'Vitamin C (TKPI)', val: `${facts.vitaminCMg} mg`, pct: facts.akgPct.vitaminC },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between py-2 gap-3">
              <dt className={`${row.indent ? 'pl-4 text-ink-soft' : row.bold ? 'font-semibold text-ink' : 'text-ink-soft'}`}>
                {row.label}
              </dt>
              <dd className="flex items-center gap-4 font-mono tabular-nums text-xs sm:text-sm">
                <span className={row.bold ? 'font-bold text-ink' : 'text-ink'}>{row.val}</span>
                <span className="w-10 text-right font-semibold text-ink-soft">{row.pct}%</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-[11px] text-ink-soft mt-2">
          {isEn
            ? `*Percent Daily Values are based on your personal AKG (${personalAKG?.calories || 2000} kcal) & Kemenkes G4 G1 L5.`
            : `*Persen AKG dihitung dari kebutuhan harianmu (${personalAKG?.calories || 2000} kkal) & batas G4 G1 L5 Kemenkes.`}
        </p>
      </div>

      {/* Friendly Eco Note */}
      <div className="mt-4 rounded-2xl bg-matcha-bg/60 border border-matcha-border px-3.5 py-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-matcha-ink">
            <Leaf size={14} aria-hidden="true" />
            <span>{ecoFriendly.friendlyBadge.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{facts.co2eKg} kg CO₂e</span>
          </div>
          <p className="text-xs text-ink-soft mt-1 leading-relaxed">
            {isEn ? food.recommendationEn || food.recommendation : food.recommendation}
          </p>
        </div>
        {onOpenEsgSwap && (
          <button
            type="button"
            onClick={() => onOpenEsgSwap(food)}
            className="text-xs font-semibold text-matcha-ink hover:underline whitespace-nowrap shrink-0 mt-0.5"
          >
            {isEn ? 'Eco Swap' : 'Tukar Hijau'}
          </button>
        )}
      </div>

      {/* Meal Slot Picker & Primary Log CTA */}
      <div className="mt-5 pt-4 border-t border-line flex flex-col gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="group" aria-label={isEn ? 'Choose meal time' : 'Pilih waktu makan'}>
          {MEAL_SLOTS.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setMealSlot(slot.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                mealSlot === slot.id
                  ? 'bg-lavender-bg text-lavender-ink border-lavender-border'
                  : 'bg-cream text-ink-soft border-line hover:text-ink'
              }`}
            >
              {isEn ? slot.labelEn : slot.labelId}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleLog}
          className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-matcha-accent hover:bg-matcha-ink text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
        >
          {justLogged ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          <span>
            {justLogged
              ? isEn ? 'Added to Diary!' : 'Tercatat ke Buku Harian!'
              : isEn ? `Log ${facts.caloriesKcal} kcal to Diary` : `Catat ${facts.caloriesKcal} kkal ke Buku Harian`}
          </span>
        </button>
      </div>
    </div>
  );
}
