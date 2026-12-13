import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Droplets,
  Leaf,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { MEAL_SLOTS } from '../utils/fatSecretCalc';
import { GGL_DAILY_LIMITS } from '../data/kemenkesCurriculum';
import { RELATABLE_INDONESIA_CHALLENGES, evaluateRelatableChallenge } from '../data/esgRelatable';
import IsiPiringkuPlate from './IsiPiringkuPlate';
import { CalorieRing, HappyPlateIllustration, NutriGradeBadge, PiriCompanion } from './NutrioMascot';

const PIRI_TIPS = {
  id: [
    'Isi Piringku Kemenkes: isi 1/3 makanan pokok, 1/3 sayur, 1/6 lauk, dan 1/6 buah di setiap makan utama.',
    'Patokan G4 G1 L5: maksimal 50 g Gula (4 sdm), 5 g Garam / 2.000 mg Na (1 sdt), dan 67 g Lemak (5 sdm) per hari.',
    'Tempe, tahu & ikan kembung lokal meraih skor ESG tinggi karena emisi karbonnya jauh lebih hemat daripada daging merah.',
    'Minum 8 gelas (2L) air putih per hari membantu metabolisme dan mencegah kelelahan ringan.',
    'Ambil porsi pas dan habiskan tanpa sisa untuk memangkas jejak limbah makanan Bappenas FLW 2045.',
  ],
  en: [
    'Isi Piringku: aim for 1/3 staples, 1/3 vegetables, 1/6 protein, and 1/6 fruit at every main meal.',
    'Kemenkes G4 G1 L5 cap: max 50 g sugar (4 tbsp), 5 g salt / 2,000 mg Na (1 tsp), and 67 g fat (5 tbsp) daily.',
    'Local tempe, tofu, and mackerel score higher on ESG because their carbon footprint is far lower than red meat.',
    'Drinking 8 glasses (2L) of plain water daily keeps hydration steady and reduces sugary drink cravings.',
    'Pick right-sized portions with zero leftovers to help cut Indonesia’s household food waste.',
  ],
};

const SLOT_STYLE = {
  butter: {
    dot: 'bg-butter-accent',
    soft: 'bg-butter-bg/60 border-butter-border',
    ink: 'text-butter-ink',
  },
  matcha: {
    dot: 'bg-matcha-accent',
    soft: 'bg-matcha-bg/55 border-matcha-border',
    ink: 'text-matcha-ink',
  },
  lavender: {
    dot: 'bg-lavender-accent',
    soft: 'bg-lavender-bg/55 border-lavender-border',
    ink: 'text-lavender-ink',
  },
  peach: {
    dot: 'bg-peach-accent',
    soft: 'bg-peach-bg/55 border-peach-border',
    ink: 'text-peach-ink',
  },
};

function getGglStatus(pct, isEn) {
  if (pct > 100) {
    return {
      label: isEn ? 'High' : 'Tinggi',
      bar: 'bg-blush-accent',
      text: 'text-blush-ink',
    };
  }
  if (pct >= 75) {
    return {
      label: isEn ? 'Watch' : 'Waspada',
      bar: 'bg-butter-accent',
      text: 'text-butter-ink',
    };
  }
  return {
    label: isEn ? 'Safe' : 'Aman',
    bar: 'bg-matcha-accent',
    text: 'text-matcha-ink',
  };
}

export default function HomeDashboard({
  displayName = 'Sahabat Nutrio',
  dailySummary,
  personalAKG,
  journal = [],
  habits = [],
  activeChallenges = [],
  challengeStepChecks = {},
  waterCups = 4,
  onSetWaterCups,
  onRemoveEntry,
  onResetToday,
  onLogCustomPlate,
  onNavigate,
  lang = 'id',
}) {
  const isEn = lang === 'en';
  const [plateOpen, setPlateOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [customTipActive, setCustomTipActive] = useState(false);

  const isOverGgl =
    dailySummary.sugarPct > 100 || dailySummary.sodiumPct > 100 || dailySummary.fatPct > 100;

  const piriState = useMemo(() => {
    const tips = isEn ? PIRI_TIPS.en : PIRI_TIPS.id;
    const mood = isOverGgl ? 'nudge' : waterCups >= 8 ? 'hydrated' : 'happy';
    if (customTipActive) {
      return { mood, text: tips[tipIndex % tips.length] };
    }
    if (isOverGgl) {
      return {
        mood: 'nudge',
        text: isEn
          ? 'Heads up: sugar, sodium, or fat passed the G4 G1 L5 cap. Balance your next meal with greens & water.'
          : 'Ups, gula, natrium, atau lemak hari ini melewati batas G4 G1 L5. Imbangi dengan sayur & air putih ya!',
      };
    }
    if (waterCups >= 8) {
      return {
        mood: 'hydrated',
        text: isEn
          ? 'Awesome! 8/8 glasses of plain water achieved today while keeping G4 G1 L5 balanced!'
          : 'Hore! Target 8/8 gelas air putih hari ini tercapai & G4 G1 L5 tetap terjaga!',
      };
    }
    return {
      mood: 'happy',
      text: isEn
        ? 'Your balanced plate & G4 G1 L5 limits look great today. Tap Piri anytime for Kemenkes 2026 tips!'
        : 'Pola makan seimbang & batas G4 G1 L5 aman terjaga! Ketuk Piri untuk tips Gizi & ESG harian.',
    };
  }, [isEn, isOverGgl, waterCups, customTipActive, tipIndex]);

  const joinedChallengePreviews = useMemo(() => {
    return RELATABLE_INDONESIA_CHALLENGES.filter((ch) => activeChallenges.includes(ch.id))
      .slice(0, 3)
      .map((ch) => ({
        ...ch,
        evalResult: evaluateRelatableChallenge(ch, {
          journal,
          dailyTotals: dailySummary,
          habits,
          stepChecks: challengeStepChecks,
          lang,
        }),
      }));
  }, [activeChallenges, challengeStepChecks, journal, dailySummary, habits, lang]);

  const gglItems = [
    {
      key: 'sugar',
      label: isEn ? 'G4 Sugar' : 'G4 Gula',
      value: `${dailySummary.sugarG} g`,
      limit: `${GGL_DAILY_LIMITS.sugarG} g`,
      pct: dailySummary.sugarPct,
    },
    {
      key: 'sodium',
      label: isEn ? 'G1 Sodium' : 'G1 Natrium',
      value: `${dailySummary.sodiumMg.toLocaleString('id-ID')} mg`,
      limit: `${GGL_DAILY_LIMITS.sodiumMg.toLocaleString('id-ID')} mg`,
      pct: dailySummary.sodiumPct,
    },
    {
      key: 'fat',
      label: isEn ? 'L5 Fat' : 'L5 Lemak',
      value: `${dailySummary.fatG} g`,
      limit: `${GGL_DAILY_LIMITS.fatG} g`,
      pct: dailySummary.fatPct,
    },
  ];

  const remainingLabel =
    dailySummary.remainingKcal >= 0
      ? isEn
        ? `${dailySummary.remainingKcal.toLocaleString('id-ID')} kcal left today`
        : `Sisa ${dailySummary.remainingKcal.toLocaleString('id-ID')} kkal lagi hari ini`
      : isEn
        ? `${Math.abs(dailySummary.remainingKcal).toLocaleString('id-ID')} kcal above target`
        : `Lebih ${Math.abs(dailySummary.remainingKcal).toLocaleString('id-ID')} kkal dari target`;

  return (
    <div className="space-y-6">
      {/* Interactive Piri Companion */}
      <PiriCompanion
        mood={piriState.mood}
        message={piriState.text}
        onTap={() => {
          setCustomTipActive(true);
          setTipIndex((i) => i + 1);
        }}
        tapHint={isEn ? 'Next tip' : 'Ketuk Piri!'}
        badgeLabel="Piri · Eco-Nutri Buddy"
      />

      {/* Greeting & Quick Action Strip */}
      <section className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-matcha-ink uppercase">
            {isEn ? 'Daily Nutrition & Eco Journal' : 'Buku Harian Gizi & Ramah Bumi'}
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">
            {isEn ? `Hi, ${displayName}!` : `Halo, ${displayName}!`}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {isEn
              ? 'Balanced Indonesian plates with FatSecret calorie clarity and Kemenkes 2026 standards.'
              : 'Pantau porsi seimbang ala FatSecret & TKPI Kemenkes 2026 sambil menjaga bumi.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-2xl bg-matcha-accent px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-matcha-ink"
          >
            <Camera className="h-4 w-4 shrink-0" />
            {isEn ? 'AI Food Scan' : 'Scan Foto AI'}
          </button>
          <button
            type="button"
            onClick={() => setPlateOpen((prev) => !prev)}
            aria-expanded={plateOpen}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
              plateOpen
                ? 'border-lavender-accent bg-lavender-bg text-lavender-ink'
                : 'border-line bg-cream text-ink hover:border-line-strong'
            }`}
          >
            <Utensils className="h-4 w-4 shrink-0" />
            {plateOpen
              ? isEn
                ? 'Close Plate'
                : 'Tutup Piringku'
              : isEn
                ? 'Build Isi Piringku'
                : 'Rakit Isi Piringku'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink-muted transition hover:border-line-strong hover:text-ink"
          >
            <Plus className="h-4 w-4 shrink-0" />
            {isEn ? 'Food List' : 'Daftar Makanan'}
          </button>
        </div>
      </section>

      {/* Collapsible Interactive Isi Piringku Plate */}
      {plateOpen && (
        <section>
          <IsiPiringkuPlate
            lang={lang}
            onLogCustomPlate={(syntheticMenu, rawEsg) => {
              onLogCustomPlate(syntheticMenu, rawEsg);
              setPlateOpen(false);
            }}
          />
        </section>
      )}

      {/* Main Summary Grid: FatSecret Daily Calorie Ring + G4 G1 L5 Monitor */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: FatSecret Calorie Summary & Macro Breakdown */}
        <div className="rounded-3xl border border-line bg-surface p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                {isEn ? 'Today’s Calorie & Macro Balance' : 'Ringkasan Kalori & Makro Hari Ini'}
              </h3>
              <p className="text-xs text-ink-muted">
                {isEn ? 'FatSecret × AKG Kemenkes Calculation' : 'Kalkulasi ala FatSecret × AKG Kemenkes'}
                {' · '}
                <span className="font-mono font-semibold text-ink">{dailySummary.energyKj.toLocaleString('id-ID')} kJ</span>
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-matcha-ink">
              {remainingLabel}
            </span>
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="shrink-0">
              <CalorieRing
                consumed={dailySummary.caloriesKcal}
                target={dailySummary.targetKcal}
                size={136}
              />
            </div>

            <div className="w-full flex-1 space-y-4">
              {/* FatSecret Rincian Kalori Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-ink">
                    {isEn ? 'Calorie Breakdown (Fat / Carbs / Prot)' : 'Rincian Kalori (Lemak / Karb / Prot)'}
                  </span>
                  <span className="font-mono text-ink-muted">
                    {dailySummary.macroBreakdown.fatPct}% · {dailySummary.macroBreakdown.carbsPct}% ·{' '}
                    {dailySummary.macroBreakdown.proteinPct}%
                  </span>
                </div>
                <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full bg-butter-accent transition-all"
                    style={{ width: `${dailySummary.macroBreakdown.fatPct}%` }}
                  />
                  <div
                    className="h-full bg-peach-accent transition-all"
                    style={{ width: `${dailySummary.macroBreakdown.carbsPct}%` }}
                  />
                  <div
                    className="h-full bg-matcha-accent transition-all"
                    style={{ width: `${dailySummary.macroBreakdown.proteinPct}%` }}
                  />
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="inline-block h-2 w-2 rounded-full bg-butter-accent mr-1.5" />
                    <span className="text-ink-muted">{isEn ? 'Fat' : 'Lemak'}</span>
                    <p className="font-mono font-bold text-ink">{dailySummary.fatG} g</p>
                  </div>
                  <div>
                    <span className="inline-block h-2 w-2 rounded-full bg-peach-accent mr-1.5" />
                    <span className="text-ink-muted">{isEn ? 'Carbs' : 'Karb'}</span>
                    <p className="font-mono font-bold text-ink">{dailySummary.carbsG} g</p>
                  </div>
                  <div>
                    <span className="inline-block h-2 w-2 rounded-full bg-matcha-accent mr-1.5" />
                    <span className="text-ink-muted">Protein</span>
                    <p className="font-mono font-bold text-ink">{dailySummary.proteinG} g</p>
                  </div>
                </div>
              </div>

              {/* 4 Clean KPI Tiles */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl bg-matcha-bg/50 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-matcha-ink">Protein</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                    {dailySummary.proteinG}
                    <span className="text-[11px] font-normal text-ink-muted">/{personalAKG.proteinG}g</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-sky-bg/55 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-sky-ink">{isEn ? 'Fiber' : 'Serat'}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                    {dailySummary.fiberG}
                    <span className="text-[11px] font-normal text-ink-muted">/{personalAKG.fiberG}g</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-lavender-bg/55 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-lavender-ink">
                    {isEn ? 'Earth Score' : 'Skor Bumi'}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                    {dailySummary.avgEsg || '--'}
                    <span className="text-[11px] font-normal text-ink-muted">/100</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-peach-bg/55 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-peach-ink">CO₂e</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-ink">
                    {dailySummary.co2eKg}
                    <span className="text-[11px] font-normal text-ink-muted"> kg</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Kemenkes G4 G1 L5 + Active Relatable Challenges */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* G4 G1 L5 Card */}
          <div className="rounded-3xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-ink">
                {isEn ? 'Kemenkes G4 G1 L5 Guard' : 'Batas Gula, Garam & Lemak (G4 G1 L5)'}
              </h3>
              <span className="text-xs font-medium text-ink-muted">KMK 2026</span>
            </div>

            <div className="mt-4 space-y-3.5">
              {gglItems.map((item) => {
                const status = getGglStatus(item.pct, isEn);
                return (
                  <div key={item.key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-ink-muted">
                          {item.value} / {item.limit}
                        </span>
                        <span className={`font-semibold ${status.text}`}>{status.label}</span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-cream">
                      <div
                        className={`h-full rounded-full transition-all ${status.bar}`}
                        style={{ width: `${Math.min(100, item.pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Relatable Challenges Summary */}
          <div className="flex-1 rounded-3xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 text-matcha-accent shrink-0" />
                <h3 className="font-display text-base font-bold text-ink">
                  {isEn ? 'Active Eco Challenges' : 'Tantangan Ramah Bumi Aktif'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('esg')}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-matcha-ink hover:underline"
              >
                {isEn ? 'Explore' : 'Lihat Semua'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {joinedChallengePreviews.length === 0 ? (
              <p className="mt-3 text-xs text-ink-muted">
                {isEn
                  ? 'No active challenges yet. Pick fun everyday habits in ESG & Nutri!'
                  : 'Belum ada tantangan aktif. Yuk pilih tantangan seru sehari-hari di menu ESG & Gizi!'}
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {joinedChallengePreviews.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-cream/75 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">
                        {isEn ? ch.titleEn : ch.titleId}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {ch.evalResult.checkedCount}/{ch.evalResult.totalSteps}{' '}
                        {isEn ? 'steps done' : 'langkah selesai'} · {isEn ? ch.badgeEn : ch.badgeId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap font-mono text-xs font-bold ${
                        ch.evalResult.isCompleted ? 'text-matcha-ink' : 'text-ink-muted'
                      }`}
                    >
                      {ch.evalResult.isCompleted && (
                        <Check className="h-3.5 w-3.5 text-matcha-accent" />
                      )}
                      {ch.evalResult.progressPct}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8-Cup Daily Hydration Tracker (Kemenkes Isi Piringku) */}
      <section aria-label={isEn ? 'Daily hydration tracker' : 'Pemantau hidrasi 8 gelas'} className="rounded-3xl border border-line bg-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-sky-bg border border-sky-border text-sky-ink flex items-center justify-center shrink-0">
              <Droplets size={18} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-ink">
                {isEn ? '8-Cup Water Hydration Goal' : 'Target 8 Gelas Air Putih Harian'}
              </h3>
              <p className="text-xs text-ink-muted">
                {isEn
                  ? 'Tap cups as you drink (1 cup = ~250 ml under Isi Piringku)'
                  : 'Ketuk gelas setiap kali minum (1 gelas = ~250 ml anjuran Isi Piringku)'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-sky-bg border border-sky-border font-mono text-xs font-bold text-sky-ink tabular-nums">
            {waterCups}/8 ({waterCups * 250} ml)
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {Array.from({ length: 8 }).map((_, idx) => {
            const filled = idx < waterCups;
            const targetVal = idx + 1 === waterCups ? idx : idx + 1;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={filled}
                aria-label={isEn ? `Water glass ${idx + 1} of 8` : `Gelas air ${idx + 1} dari 8`}
                onClick={() => {
                  setCustomTipActive(false);
                  onSetWaterCups?.(targetVal);
                }}
                className={`min-h-[48px] rounded-2xl border flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
                  filled
                    ? 'bg-sky-accent text-white border-sky-accent shadow-2xs'
                    : 'bg-cream text-ink-muted border-line hover:border-sky-border hover:text-sky-ink'
                }`}
              >
                <Droplets size={15} aria-hidden="true" />
                <span className="font-mono tabular-nums">{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* FatSecret-Style Today's Food Diary (Grouped by 4 Meal Slots) */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-line">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              {isEn ? 'Today’s Food Diary' : 'Buku Harian Makanan Hari Ini'}
            </h3>
            <p className="text-xs text-ink-muted">
              {journal.length} {isEn ? 'items logged' : 'makanan tercatat'} ·{' '}
              <span className="font-mono font-semibold text-ink">
                {dailySummary.caloriesKcal.toLocaleString('id-ID')} kkal
              </span>{' '}
              · Rp {dailySummary.totalSpend.toLocaleString('id-ID')}
            </p>
          </div>
          {journal.length > 0 && (
            <button
              type="button"
              onClick={onResetToday}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-blush-border hover:bg-blush-bg hover:text-blush-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isEn ? 'Reset Today' : 'Reset Hari Ini'}
            </button>
          )}
        </div>

        {journal.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <HappyPlateIllustration className="h-28 w-28" />
            <p className="mt-3 font-display text-base font-bold text-ink">
              {isEn ? 'Your plate is still fresh and empty!' : 'Piring hari ini masih kosong ceria!'}
            </p>
            <p className="mt-1 max-w-md text-xs text-ink-muted">
              {isEn
                ? 'Start by snapping a meal photo with AI Scan or picking Indonesian foods from the TKPI × FatSecret list.'
                : 'Yuk mulai catat makanmu lewat AI Scan atau pilih menu Nusantara dari Daftar Makanan.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('scan')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl bg-matcha-accent px-4 py-2 text-xs font-bold text-white hover:bg-matcha-ink"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isEn ? 'Try AI Scan' : 'Coba AI Scan'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl border border-line bg-cream px-4 py-2 text-xs font-semibold text-ink hover:border-line-strong"
              >
                {isEn ? 'Browse Food List' : 'Buka Daftar Makanan'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {MEAL_SLOTS.map((slot) => {
              const slotData = dailySummary.bySlot[slot.id];
              const style = SLOT_STYLE[slot.tone] || SLOT_STYLE.matcha;
              return (
                <div
                  key={slot.id}
                  className="flex flex-col rounded-2xl border border-line bg-cream/45 p-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line/70">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${style.dot}`} />
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-ink">
                          {isEn ? slot.labelEn : slot.labelId}
                        </h4>
                        <p className="text-[11px] text-ink-muted">{slot.timeHint}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-bold text-ink">
                        {slotData.caloriesKcal} kkal
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('catalog')}
                        aria-label={`${isEn ? 'Add to' : 'Tambah ke'} ${isEn ? slot.labelEn : slot.labelId}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted transition hover:border-matcha-accent hover:text-matcha-ink"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {slotData.entries.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-muted">
                      {isEn ? 'No items yet' : 'Belum ada menu dicatat'}
                    </p>
                  ) : (
                    <ul className="mt-2.5 divide-y divide-line/60">
                      {slotData.entries.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-0"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <NutriGradeBadge grade={entry.nutriGrade || 'A'} compact />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">
                                {entry.name}
                              </p>
                              <p className="font-mono text-[11px] text-ink-muted">
                                {entry.grams ? `${entry.grams}g` : `${entry.servings} porsi`} · P{' '}
                                {entry.proteinG}g · K {entry.carbsG}g · L {entry.fatG}g
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-xs font-bold text-ink">
                              {entry.caloriesKcal} kkal
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveEntry(entry.id)}
                              aria-label={`${isEn ? 'Remove' : 'Hapus'} ${entry.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted transition hover:bg-blush-bg hover:text-blush-ink"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
