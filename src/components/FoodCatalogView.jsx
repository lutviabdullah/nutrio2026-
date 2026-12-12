import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { TKPI_GROUPS } from '../data/foodCatalog';
import { calculateFatSecretNutrition } from '../utils/fatSecretCalc';
import { calculateFriendlyEcoImpact } from '../data/esgRelatable';
import FatSecretNutritionCard from './FatSecretNutritionCard';
import { NutriGradeBadge } from './NutrioMascot';

export default function FoodCatalogView({
  menuList = [],
  personalAKG,
  lang = 'id',
  onLogFood,
  onOpenEsgSwap,
}) {
  const isEn = lang === 'en';
  const [searchText, setSearchText] = useState('');
  const [filterTkpiGroup, setFilterTkpiGroup] = useState('ALL');
  const [filterQuick, setFilterQuick] = useState('ALL'); // 'ALL' | 'LEVEL_A' | 'EARTH'
  const [activeFoodId, setActiveFoodId] = useState(menuList[0]?.id || 'gado-gado');
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const filteredMenus = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return menuList.filter((item) => {
      if (filterTkpiGroup !== 'ALL' && item.tkpiGroup !== filterTkpiGroup) return false;
      if (filterQuick === 'LEVEL_A' && item.nutriLevel?.grade !== 'A') return false;
      if (filterQuick === 'EARTH' && (item.esg?.compositeScore ?? 0) < 78) return false;
      if (!q) return true;
      return `${item.name} ${item.nameEn || ''} ${item.tkpiCode} ${item.region || ''} ${item.subtitle} ${(item.keywords || []).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [menuList, searchText, filterTkpiGroup, filterQuick]);

  const activeFood = useMemo(
    () =>
      menuList.find((m) => m.id === activeFoodId) ||
      filteredMenus[0] ||
      menuList[0] ||
      null,
    [menuList, filteredMenus, activeFoodId]
  );

  const handleQuickLog = (item) => {
    const facts = calculateFatSecretNutrition(item, {
      grams: item.servingGrams || 250,
      akgTarget: personalAKG,
      lang,
    });
    const eco = calculateFriendlyEcoImpact(item, { servings: 1 }, lang);
    onLogFood?.({
      food: item,
      facts,
      mealSlot: 'makan_siang',
      earthScore: eco.earthScore,
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Search Controls */}
      <section className="bg-surface border border-line rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-sky-ink">
              {isEn ? 'TKPI Kemenkes RI · FatSecret Indonesia Standard' : 'TKPI Kemenkes RI · Standar Kalkulasi FatSecret Indonesia'}
            </p>
            <h2 className="font-display text-2xl font-bold text-ink mt-0.5">
              {isEn ? 'Indonesian Food List' : 'Daftar Makanan & Informasi Gizi'}
            </h2>
            <p className="text-sm text-ink-soft mt-1">
              {isEn
                ? `${menuList.length} everyday dishes & staples with per-100g, custom gram calculator, and % daily AKG.`
                : `${menuList.length} menu Nusantara & pangan harian lengkap dengan kalkulator porsi (100 g / bebas gram) serta % AKG.`}
            </p>
          </div>
          <span className="text-xs font-mono text-ink-soft tabular-nums shrink-0">
            {filteredMenus.length} / {menuList.length} {isEn ? 'items' : 'menu'}
          </span>
        </div>

        {/* Search Input */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <label
            htmlFor="tkpi-search"
            className="flex-1 flex items-center gap-2.5 px-4 min-h-[44px] rounded-2xl bg-cream border border-line focus-within:border-matcha-accent transition-colors"
          >
            <Search size={16} className="text-ink-soft shrink-0" aria-hidden="true" />
            <input
              id="tkpi-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={
                isEn
                  ? 'Search e.g. nasi putih, gado-gado, telur rebus, rendang...'
                  : 'Cari misal: nasi putih, gado-gado, telur rebus, tempe, rendang...'
              }
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-soft/75 outline-none"
            />
          </label>

          <div className="flex items-center gap-1.5" role="group" aria-label={isEn ? 'Quick filters' : 'Filter cepat'}>
            <button
              type="button"
              onClick={() => setFilterQuick((v) => (v === 'LEVEL_A' ? 'ALL' : 'LEVEL_A'))}
              className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                filterQuick === 'LEVEL_A'
                  ? 'bg-matcha-bg text-matcha-ink border-matcha-border'
                  : 'bg-cream text-ink-soft border-line hover:text-ink'
              }`}
            >
              Nutri Level A
            </button>
            <button
              type="button"
              onClick={() => setFilterQuick((v) => (v === 'EARTH' ? 'ALL' : 'EARTH'))}
              className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                filterQuick === 'EARTH'
                  ? 'bg-lavender-bg text-lavender-ink border-lavender-border'
                  : 'bg-cream text-ink-soft border-line hover:text-ink'
              }`}
            >
              {isEn ? 'Earth-Friendly' : 'Ramah Bumi'}
            </button>
          </div>
        </div>

        {/* TKPI Group Filter Buttons */}
        <div
          className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label={isEn ? 'TKPI food categories' : 'Kategori pangan TKPI'}
        >
          {TKPI_GROUPS.map((g) => (
            <button
              key={g.code}
              type="button"
              onClick={() => setFilterTkpiGroup(g.code)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                filterTkpiGroup === g.code
                  ? 'bg-ink text-white border-ink'
                  : 'bg-cream text-ink-soft border-line hover:border-line-strong hover:text-ink'
              }`}
            >
              {g.code === 'ALL' ? (isEn ? g.en : g.id) : `${isEn ? g.en : g.id}`}
            </button>
          ))}
          {(searchText || filterTkpiGroup !== 'ALL' || filterQuick !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                setFilterTkpiGroup('ALL');
                setFilterQuick('ALL');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-blush-ink hover:underline whitespace-nowrap shrink-0"
            >
              {isEn ? 'Reset' : 'Reset'}
            </button>
          )}
        </div>
      </section>

      {/* Master-Detail Grid (2-col on Desktop, Modal Sheet on Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Scannable Food List */}
        <section className="lg:col-span-6 bg-surface border border-line rounded-3xl overflow-hidden" aria-label={isEn ? 'Food results' : 'Hasil makanan'}>
          {filteredMenus.length > 0 ? (
            <ul className="divide-y divide-line">
              {filteredMenus.map((item) => {
                const isSelected = activeFood?.id === item.id;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center gap-2 px-4 py-3 transition-colors ${
                      isSelected ? 'bg-matcha-bg/45' : 'hover:bg-cream'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFoodId(item.id);
                        setMobileDetailOpen(true);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left py-0.5"
                    >
                      <span
                        className="w-10 h-10 rounded-2xl bg-oat flex items-center justify-center text-xl shrink-0"
                        aria-hidden="true"
                      >
                        {item.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-ink truncate">
                            {isEn ? item.nameEn || item.name : item.name}
                          </span>
                          <NutriGradeBadge grade={item.nutriLevel?.grade || 'B'} compact />
                        </div>
                        <div className="text-xs text-ink-soft mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                          <span>{isEn ? item.servingLabelEn : item.servingLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-ink">{item.caloriesKcal} kkal</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            K {item.carbsG || 0}g · P {item.proteinG}g · L {item.fatG}g
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickLog(item)}
                      aria-label={`${isEn ? 'Quick log' : 'Catat cepat'} ${isEn ? item.nameEn || item.name : item.name}`}
                      className="w-10 h-10 rounded-xl bg-matcha-bg hover:bg-matcha-accent text-matcha-ink hover:text-white border border-matcha-border flex items-center justify-center transition-colors shrink-0"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-ink">
                {isEn ? 'No foods match your search yet.' : 'Belum ada makanan yang cocok dengan pencarianmu.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setFilterTkpiGroup('ALL');
                  setFilterQuick('ALL');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-oat text-xs font-semibold text-ink hover:bg-line"
              >
                {isEn ? 'Show all foods' : 'Tampilkan semua makanan'}
              </button>
            </div>
          )}
        </section>

        {/* Right (Desktop Sticky): Live FatSecret Nutrition Facts Calculator */}
        <div className="hidden lg:block lg:col-span-6 sticky top-20">
          {activeFood && (
            <FatSecretNutritionCard
              food={activeFood}
              personalAKG={personalAKG}
              lang={lang}
              onLogFood={onLogFood}
              onOpenEsgSwap={onOpenEsgSwap}
            />
          )}
        </div>
      </div>

      {/* Mobile Detail Sheet Modal */}
      {mobileDetailOpen && activeFood && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-end justify-center p-2"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? activeFood.nameEn || activeFood.name : activeFood.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDetailOpen(false);
          }}
        >
          <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-3xl relative">
            <button
              type="button"
              onClick={() => setMobileDetailOpen(false)}
              aria-label={isEn ? 'Close nutrition facts' : 'Tutup informasi gizi'}
              className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-xl bg-oat hover:bg-line text-ink flex items-center justify-center"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <FatSecretNutritionCard
              food={activeFood}
              personalAKG={personalAKG}
              lang={lang}
              onLogFood={(payload) => {
                onLogFood?.(payload);
                setMobileDetailOpen(false);
              }}
              onOpenEsgSwap={(dish) => {
                setMobileDetailOpen(false);
                onOpenEsgSwap?.(dish);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
