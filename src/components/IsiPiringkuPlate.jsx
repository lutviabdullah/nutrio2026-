import { useMemo, useState } from 'react';
import { Check, Droplets, Plus } from 'lucide-react';
import { t } from '../data/i18n';
import { PLATE_BUILDER_OPTIONS, calculateNutriLevel } from '../data/kemenkesCurriculum';
import { calculateFriendlyEcoImpact } from '../data/esgRelatable';
import { calculateCalorieBreakdown } from '../utils/fatSecretCalc';
import { NutriGradeBadge } from './NutrioMascot';

export default function IsiPiringkuPlate({ lang = 'id', onLogCustomPlate }) {
  const ui = t(lang).plate;
  const isEn = lang === 'en';

  const [activeSlot, setActiveSlot] = useState('sayur');
  const [selections, setSelections] = useState({
    pokok: PLATE_BUILDER_OPTIONS.pokok[0].id,
    sayur: PLATE_BUILDER_OPTIONS.sayur[0].id,
    lauk: PLATE_BUILDER_OPTIONS.lauk[0].id,
    buah: PLATE_BUILDER_OPTIONS.buah[0].id,
    minuman: PLATE_BUILDER_OPTIONS.minuman[0].id,
  });
  const [loggedToast, setLoggedToast] = useState('');

  const quadrants = [
    { key: 'pokok', label: ui.pokok, ratio: ui.pokokRatio },
    { key: 'sayur', label: ui.sayur, ratio: ui.sayurRatio },
    { key: 'lauk', label: ui.lauk, ratio: ui.laukRatio },
    { key: 'buah', label: ui.buah, ratio: ui.buahRatio },
    { key: 'minuman', label: ui.minuman, ratio: ui.minumRatio },
  ];

  const picked = useMemo(
    () => ({
      pokok: PLATE_BUILDER_OPTIONS.pokok.find((i) => i.id === selections.pokok) || PLATE_BUILDER_OPTIONS.pokok[0],
      sayur: PLATE_BUILDER_OPTIONS.sayur.find((i) => i.id === selections.sayur) || PLATE_BUILDER_OPTIONS.sayur[0],
      lauk: PLATE_BUILDER_OPTIONS.lauk.find((i) => i.id === selections.lauk) || PLATE_BUILDER_OPTIONS.lauk[0],
      buah: PLATE_BUILDER_OPTIONS.buah.find((i) => i.id === selections.buah) || PLATE_BUILDER_OPTIONS.buah[0],
      minuman: PLATE_BUILDER_OPTIONS.minuman.find((i) => i.id === selections.minuman) || PLATE_BUILDER_OPTIONS.minuman[0],
    }),
    [selections]
  );

  const plateSummary = useMemo(() => {
    const items = [picked.pokok, picked.sayur, picked.lauk, picked.buah, picked.minuman];
    const caloriesKcal = items.reduce((sum, it) => sum + it.kcal, 0);
    const proteinG = Number(items.reduce((sum, it) => sum + it.proteinG, 0).toFixed(1));
    const fiberG = Number(items.reduce((sum, it) => sum + it.fiberG, 0).toFixed(1));
    const sugarG = Number(items.reduce((sum, it) => sum + it.sugarG, 0).toFixed(1));
    const sodiumMg = Math.round(items.reduce((sum, it) => sum + it.sodiumMg, 0));
    const fatG = Number(items.reduce((sum, it) => sum + it.fatG, 0).toFixed(1));
    const carbsG = Number(Math.max(0, (caloriesKcal - proteinG * 4 - fatG * 9) / 4).toFixed(1));
    const co2eKg = Number(items.reduce((sum, it) => sum + it.co2eKg, 0).toFixed(2));
    const waterFootprintL = Math.round(items.reduce((sum, it) => sum + it.waterL, 0));
    const avgLocalPct = Math.round(items.reduce((sum, it) => sum + it.localPct, 0) / items.length);
    const plantRatio = picked.lauk.plant ? 95 : 58;

    const pName = isEn ? picked.pokok.nameEn.split(' ')[0] : picked.pokok.name.split(' ')[0];
    const lName = isEn ? picked.lauk.nameEn.split(' ')[0] : picked.lauk.name.split(' ')[0];

    const syntheticMenu = {
      id: `isi-piringku-${Date.now()}`,
      tkpiCode: 'TKPI-PLATE',
      name: `Isi Piringku: ${pName} & ${lName}`,
      nameEn: `Balanced Plate: ${pName} & ${lName}`,
      subtitle: `${isEn ? picked.pokok.nameEn : picked.pokok.name}, ${isEn ? picked.lauk.nameEn : picked.lauk.name}, ${isEn ? picked.sayur.nameEn : picked.sayur.name}`,
      subtitleEn: `${picked.pokok.nameEn}, ${picked.lauk.nameEn}, ${picked.sayur.nameEn}`,
      emoji: '🍽️',
      category: 'Isi Piringku',
      basePriceMinor: 16000,
      currencyCode: 'IDR',
      servingGrams: 480,
      caloriesKcal,
      carbsG,
      proteinG,
      fiberG,
      sugarG,
      sodiumMg,
      fatG,
      saturatedFatG: Number((fatG * 0.28).toFixed(1)),
      calciumMg: 145,
      ironMg: 3.6,
      vitaminCMg: 28,
      co2eKg,
      waterFootprintL,
      flwRiskPct: 6,
      plantProteinRatio: plantRatio,
      localFarmerPct: avgLocalPct,
      circularPackagingScore: 90,
      traceabilityScore: 90,
    };

    const nutriLevel = calculateNutriLevel(syntheticMenu, lang);
    const friendlyEco = calculateFriendlyEcoImpact(
      syntheticMenu,
      { bringTumblerBox: true, finishNoWaste: true },
      lang
    );
    const breakdown = calculateCalorieBreakdown(fatG, carbsG, proteinG);

    return { syntheticMenu, nutriLevel, friendlyEco, breakdown };
  }, [picked, isEn, lang]);

  const handleLog = () => {
    if (!onLogCustomPlate) return;
    onLogCustomPlate(plateSummary.syntheticMenu, plateSummary.friendlyEco.rawEsg);
    setLoggedToast(ui.loggedToast);
    setTimeout(() => setLoggedToast(''), 3000);
  };

  return (
    <section className="bg-surface border border-line rounded-3xl p-5 sm:p-6" aria-labelledby="plate-builder-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-matcha-ink">{ui.badge}</span>
          <h3 id="plate-builder-heading" className="font-display text-xl font-bold text-ink mt-0.5">
            {ui.title}
          </h3>
          <p className="text-sm text-ink-soft mt-0.5">{ui.desc}</p>
        </div>
        <div className="flex items-center gap-2">
          <NutriGradeBadge grade={plateSummary.nutriLevel.grade} />
          <span className="text-xs font-semibold text-matcha-ink">
            {plateSummary.friendlyEco.friendlyBadge.label}
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Interactive Pastel SVG Plate */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <svg
            viewBox="0 0 340 245"
            className="w-full max-w-[330px] h-auto"
            role="img"
            aria-label={ui.title}
          >
            <circle cx="128" cy="124" r="106" fill="#FFFFFF" stroke="#E4DDD0" strokeWidth="4" />

            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setActiveSlot('pokok')}
              role="button"
              tabIndex={0}
              aria-label={ui.pokok}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveSlot('pokok');
                }
              }}
            >
              <path
                d="M 128 124 L 48.3 170 A 92 92 0 0 1 128 32 Z"
                fill={activeSlot === 'pokok' ? '#FFE99A' : '#FFF7D8'}
                stroke="#BF830A"
                strokeWidth={activeSlot === 'pokok' ? '3' : '1.5'}
              />
              <text x="80" y="94" textAnchor="middle" fontSize="22">{picked.pokok.emoji}</text>
              <text x="82" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6E4806">
                1/3 {ui.pokok}
              </text>
            </g>

            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setActiveSlot('sayur')}
              role="button"
              tabIndex={0}
              aria-label={ui.sayur}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveSlot('sayur');
                }
              }}
            >
              <path
                d="M 128 124 L 128 32 A 92 92 0 0 1 207.7 170 Z"
                fill={activeSlot === 'sayur' ? '#BFEBD2' : '#E6F6ED'}
                stroke="#1E8857"
                strokeWidth={activeSlot === 'sayur' ? '3' : '1.5'}
              />
              <text x="176" y="94" textAnchor="middle" fontSize="22">{picked.sayur.emoji}</text>
              <text x="174" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#135437">
                1/3 {ui.sayur}
              </text>
            </g>

            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setActiveSlot('lauk')}
              role="button"
              tabIndex={0}
              aria-label={ui.lauk}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveSlot('lauk');
                }
              }}
            >
              <path
                d="M 128 124 L 128 216 A 92 92 0 0 1 48.3 170 Z"
                fill={activeSlot === 'lauk' ? '#FFD2B8' : '#FFF0E7'}
                stroke="#DC6B35"
                strokeWidth={activeSlot === 'lauk' ? '3' : '1.5'}
              />
              <text x="96" y="174" textAnchor="middle" fontSize="19">{picked.lauk.emoji}</text>
              <text x="96" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#843616">
                1/6 {ui.lauk}
              </text>
            </g>

            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setActiveSlot('buah')}
              role="button"
              tabIndex={0}
              aria-label={ui.buah}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveSlot('buah');
                }
              }}
            >
              <path
                d="M 128 124 L 207.7 170 A 92 92 0 0 1 128 216 Z"
                fill={activeSlot === 'buah' ? '#DDD0FC' : '#F3EEFF'}
                stroke="#6E49C7"
                strokeWidth={activeSlot === 'buah' ? '3' : '1.5'}
              />
              <text x="160" y="174" textAnchor="middle" fontSize="19">{picked.buah.emoji}</text>
              <text x="160" y="192" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4A2A8A">
                1/6 {ui.buah}
              </text>
            </g>

            <circle cx="128" cy="124" r="24" fill="#FDFCF8" stroke="#D6CEBE" strokeWidth="1.8" />
            <text x="128" y="122" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1F2925">
              {plateSummary.syntheticMenu.caloriesKcal}
            </text>
            <text x="128" y="134" textAnchor="middle" fontSize="8" fontWeight="700" fill="#54625C">
              kkal
            </text>

            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setActiveSlot('minuman')}
              role="button"
              tabIndex={0}
              aria-label={ui.minuman}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveSlot('minuman');
                }
              }}
            >
              <rect
                x="256"
                y="72"
                width="68"
                height="104"
                rx="20"
                fill={activeSlot === 'minuman' ? '#BFE6FB' : '#E7F5FE'}
                stroke="#167EB3"
                strokeWidth={activeSlot === 'minuman' ? '3' : '1.8'}
              />
              <text x="290" y="116" textAnchor="middle" fontSize="24">{picked.minuman.emoji}</text>
              <text x="290" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#104E70">
                {ui.minuman}
              </text>
              <text x="290" y="154" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#104E70">
                {picked.minuman.sugarG}g gula
              </text>
            </g>
          </svg>

          {/* Compact Nutrition Metrics */}
          <div className="w-full grid grid-cols-4 gap-2 mt-3 text-center">
            <div className="rounded-xl bg-peach-bg/70 py-2 px-1">
              <span className="text-[11px] text-peach-ink block">{ui.energy}</span>
              <strong className="font-mono text-sm font-bold text-ink tabular-nums">
                {plateSummary.syntheticMenu.caloriesKcal}
              </strong>
            </div>
            <div className="rounded-xl bg-matcha-bg/70 py-2 px-1">
              <span className="text-[11px] text-matcha-ink block">{ui.protein}</span>
              <strong className="font-mono text-sm font-bold text-ink tabular-nums">
                {plateSummary.syntheticMenu.proteinG}g
              </strong>
            </div>
            <div className="rounded-xl bg-lavender-bg/70 py-2 px-1">
              <span className="text-[11px] text-lavender-ink block">{ui.fiber}</span>
              <strong className="font-mono text-sm font-bold text-ink tabular-nums">
                {plateSummary.syntheticMenu.fiberG}g
              </strong>
            </div>
            <div className="rounded-xl bg-sky-bg/70 py-2 px-1">
              <span className="text-[11px] text-sky-ink block">CO₂e</span>
              <strong className="font-mono text-sm font-bold text-ink tabular-nums">
                {plateSummary.syntheticMenu.co2eKg}kg
              </strong>
            </div>
          </div>
        </div>

        {/* Selector Side */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5" role="tablist" aria-label={ui.title}>
            {quadrants.map((q) => (
              <button
                key={q.key}
                type="button"
                role="tab"
                aria-selected={activeSlot === q.key}
                onClick={() => setActiveSlot(q.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  activeSlot === q.key
                    ? 'bg-matcha-accent text-white border-matcha-accent'
                    : 'bg-cream text-ink-soft border-line hover:text-ink'
                }`}
              >
                {q.label} ({q.ratio})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PLATE_BUILDER_OPTIONS[activeSlot].map((opt) => {
              const isSelected = selections[activeSlot] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelections((prev) => ({ ...prev, [activeSlot]: opt.id }))}
                  className={`text-left p-3 rounded-2xl border transition-colors min-h-[56px] flex flex-col justify-between ${
                    isSelected
                      ? 'bg-matcha-bg border-matcha-border text-matcha-ink'
                      : 'bg-cream border-line text-ink hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {opt.emoji} {isEn ? opt.nameEn : opt.name}
                    </span>
                    <span className="font-mono text-xs text-ink-soft tabular-nums shrink-0">
                      {opt.kcal} kkal
                    </span>
                  </div>
                  <span className="text-xs text-ink-soft mt-1 line-clamp-1">
                    {isEn ? opt.noteEn : opt.note}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <Droplets size={14} className="text-sky-accent shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {ui.water} {plateSummary.syntheticMenu.waterFootprintL} L · {ui.local} {plateSummary.syntheticMenu.localFarmerPct}%
              </span>
            </div>
            <button
              type="button"
              onClick={handleLog}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-matcha-accent hover:bg-matcha-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus size={15} aria-hidden="true" />
              <span>{isEn ? 'Log Balanced Plate' : 'Catat ke Jurnal'}</span>
            </button>
          </div>

          {loggedToast && (
            <p className="text-xs font-semibold text-matcha-ink flex items-center gap-1.5" role="status">
              <Check size={14} aria-hidden="true" /> {loggedToast}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
