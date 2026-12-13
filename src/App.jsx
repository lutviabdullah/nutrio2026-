import { useEffect, useId, useMemo, useState } from 'react';
import {
  Camera,
  Cloud,
  Home,
  Leaf,
  LogOut,
  Sparkles,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { indonesianMenuCatalog } from './data/foodCatalog';
import { calculateIndonesiaESG } from './data/esgIndonesia';
import {
  calculateIMTKemenkes,
  calculateNutriLevel,
  calculatePersonalAKG,
} from './data/kemenkesCurriculum';
import { t } from './data/i18n';
import {
  calculateFatSecretNutrition,
  summarizeDailyDiary,
} from './utils/fatSecretCalc';
import {
  formatFirebaseAuthError,
  getJakartaDayId,
  recordMealLogTransaction,
  saveUserProfileToFirestore,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  subscribeAuthState,
  subscribeUserProfile,
} from './services/firebaseService';
import HomeDashboard from './components/HomeDashboard';
import FoodCatalogView from './components/FoodCatalogView';
import FoodPhotoScanner from './components/FoodPhotoScanner';
import EsgGiziView from './components/EsgGiziView';
import ProfileView from './components/ProfileView';
import { NutrioLogoMark } from './components/NutrioMascot';

const STORAGE_KEYS = {
  journal: 'nutrio_2026_journal_v3',
  profile: 'nutrio_2026_profile_v2',
  habits: 'nutrio_2026_habits_v2',
  water: 'nutrio_2026_water_v1',
  challenges: 'nutrio_2026_relatable_challenges_v1',
  lang: 'nutrio_2026_lang_v1',
};

const DEFAULT_PROFILE = {
  full_name: 'Sahabat Nutrio',
  akgKey: 'dewasa_muda_p',
  activityKey: 'sedang',
  weightKg: 58,
  heightCm: 162,
  university: '',
  faculty: '',
  semester: '',
};

const DEFAULT_ECO_HABITS = [
  {
    id: 'air',
    labelId: 'Minum 8 gelas air putih (2 liter) hari ini',
    labelEn: 'Drink 8 glasses (2L) of plain water today',
    tag: 'Isi Piringku',
    done: true,
  },
  {
    id: 'flw',
    labelId: 'Habiskan isi piring tanpa menyisakan makanan',
    labelEn: 'Finish my plate with zero leftover food',
    tag: 'Anti Sisa Pangan',
    done: false,
  },
  {
    id: 'wadah',
    labelId: 'Bawa tumbler minum atau kotak makan sendiri',
    labelEn: 'Bring my own reusable tumbler or lunchbox',
    tag: 'Kurangi Plastik',
    done: true,
  },
  {
    id: 'sayur',
    labelId: 'Isi setengah piring dengan sayur & buah segar',
    labelEn: 'Fill half of my plate with veggies & fruit',
    tag: 'Serat & Vitamin',
    done: false,
  },
  {
    id: 'ggl',
    labelId: 'Pesan minuman less sugar / tawar hari ini',
    labelEn: 'Order less-sugar or unsweetened drinks today',
    tag: 'Batas G4 G1 L5',
    done: false,
  },
  {
    id: 'lokal',
    labelId: 'Pilih protein lokal Nusantara (tempe, tahu, ikan, telur)',
    labelEn: 'Choose local Indonesian protein (tempe, tofu, fish, egg)',
    tag: 'Pangan Lokal',
    done: false,
  },
];

const DEFAULT_ACTIVE_CHALLENGES = ['ch-piring-bersih', 'ch-less-sugar'];

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function createStarterJournal(enrichedCatalog) {
  const gado = enrichedCatalog.find((m) => m.id === 'gado-gado') || enrichedCatalog[0];
  if (!gado) return [];
  const facts = calculateFatSecretNutrition(gado, { grams: gado.servingGrams || 320 });
  return [
    {
      id: `starter-${gado.id}`,
      foodId: gado.id,
      name: gado.name,
      mealSlot: 'makan_siang',
      grams: facts.grams,
      servings: 1,
      caloriesKcal: facts.caloriesKcal,
      carbsG: facts.carbsG,
      proteinG: facts.proteinG,
      fatG: facts.fatG,
      fiberG: facts.fiberG,
      sugarG: facts.sugarG,
      sodiumMg: facts.sodiumMg,
      co2eKg: facts.co2eKg,
      waterFootprintL: facts.waterFootprintL,
      amountMinor: facts.priceIdr,
      esgScore: gado.esg?.compositeScore || 88,
      nutriGrade: facts.nutriLevel?.grade || 'A',
      createdAt: Date.now(),
    },
  ];
}

function getDefaultMealSlotByHour() {
  const h = new Date().getHours();
  if (h < 10) return 'sarapan';
  if (h < 15) return 'makan_siang';
  if (h < 21) return 'makan_malam';
  return 'camilan';
}

export default function App() {
  const authNameId = useId();
  const authEmailId = useId();
  const authPassId = useId();

  const [lang, setLang] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.lang, 'id');
    return saved === 'en' ? 'en' : 'id';
  });
  const isEn = lang === 'en';
  const copy = t(lang);

  // Enrich the 50-item TKPI × FatSecret catalog once per lang change
  const menuList = useMemo(
    () =>
      indonesianMenuCatalog.map((item) => ({
        ...item,
        nutriLevel: calculateNutriLevel(item, lang),
        esg: calculateIndonesiaESG(item, undefined, lang),
      })),
    [lang]
  );

  // Navigation state: 'home' | 'catalog' | 'scan' | 'esg' | 'profile'
  const [activePage, setActivePage] = useState('home');
  const [selectedEsgMenuId, setSelectedEsgMenuId] = useState('gado-gado');
  const [compareEsgMenuId, setCompareEsgMenuId] = useState('rendang');

  // Persisted daily journal
  const [journal, setJournal] = useState(() => {
    const today = getJakartaDayId();
    const saved = readJsonStorage(STORAGE_KEYS.journal, null);
    if (saved && saved.dayId === today && Array.isArray(saved.entries)) {
      return saved.entries;
    }
    return createStarterJournal(
      indonesianMenuCatalog.map((item) => ({
        ...item,
        nutriLevel: calculateNutriLevel(item, 'id'),
        esg: calculateIndonesiaESG(item, undefined, 'id'),
      }))
    );
  });

  // Persisted profile & AKG preferences
  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...readJsonStorage(STORAGE_KEYS.profile, {}),
  }));

  // Persisted daily habits & 8-cup water hydration
  const [habits, setHabits] = useState(() => {
    const today = getJakartaDayId();
    const saved = readJsonStorage(STORAGE_KEYS.habits, null);
    if (saved && saved.dayId === today && Array.isArray(saved.items)) {
      return saved.items;
    }
    return DEFAULT_ECO_HABITS;
  });

  const [waterCups, setWaterCups] = useState(() => {
    const today = getJakartaDayId();
    const saved = readJsonStorage(STORAGE_KEYS.water, null);
    if (saved && saved.dayId === today && Number.isFinite(Number(saved.cups))) {
      return Math.max(0, Math.min(8, Number(saved.cups)));
    }
    return 5;
  });

  // Persisted relatable ESG challenges + step checkmarks
  const [challengeState, setChallengeState] = useState(() => {
    const saved = readJsonStorage(STORAGE_KEYS.challenges, null);
    if (saved && Array.isArray(saved.activeIds)) {
      return {
        activeIds: saved.activeIds,
        stepChecks: saved.stepChecks || {},
      };
    }
    return {
      activeIds: DEFAULT_ACTIVE_CHALLENGES,
      stepChecks: {},
    };
  });

  // UI feedback states
  const [toast, setToast] = useState('');
  const [profileToast, setProfileToast] = useState('');

  // Optional Firebase Auth state
  const [authUser, setAuthUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  // Sync document title and HTML lang attribute
  useEffect(() => {
    document.title = copy.pageTitles[activePage] || copy.pageTitles.home;
    document.documentElement.lang = lang;
  }, [activePage, copy, lang]);

  // Persist local state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.water,
        JSON.stringify({ dayId: getJakartaDayId(), cups: waterCups })
      );
    } catch {
      // ignore
    }
  }, [waterCups]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.journal,
        JSON.stringify({ dayId: getJakartaDayId(), entries: journal })
      );
    } catch {
      // ignore
    }
  }, [journal]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.habits,
        JSON.stringify({ dayId: getJakartaDayId(), items: habits })
      );
    } catch {
      // ignore
    }
  }, [habits]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.challenges, JSON.stringify(challengeState));
    } catch {
      // ignore
    }
  }, [challengeState]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Optional Firebase Auth listener (graceful when offline)
  useEffect(() => {
    let unsub = null;
    try {
      unsub = subscribeAuthState(
        (user) => {
          setAuthUser(user || null);
        },
        () => {
          // Offline or auth unavailable
        }
      );
    } catch {
      // ignore
    }
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Optional Firestore profile sync when signed in
  useEffect(() => {
    if (!authUser?.uid) return undefined;
    let unsub = null;
    try {
      unsub = subscribeUserProfile(
        authUser.uid,
        authUser.displayName || profile.full_name,
        (remote) => {
          setProfile((prev) => ({
            ...prev,
            full_name: remote.full_name || prev.full_name,
            university: remote.university || prev.university,
            faculty: remote.faculty || prev.faculty,
            semester: remote.semester ?? prev.semester,
          }));
        },
        () => {
          // ignore offline read errors
        }
      );
    } catch {
      // ignore
    }
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [authUser?.uid]);

  // Derived nutrition metrics
  const personalAKG = useMemo(
    () => calculatePersonalAKG(profile.akgKey || 'dewasa_muda_p', profile.activityKey || 'sedang'),
    [profile.akgKey, profile.activityKey]
  );

  const personalIMT = useMemo(
    () => calculateIMTKemenkes(profile.weightKg, profile.heightCm, lang),
    [profile.weightKg, profile.heightCm, lang]
  );

  const dailySummary = useMemo(
    () => summarizeDailyDiary(journal, personalAKG),
    [journal, personalAKG]
  );

  const selectedEsgMenu = useMemo(
    () => menuList.find((m) => m.id === selectedEsgMenuId) || menuList[0],
    [menuList, selectedEsgMenuId]
  );

  const compareEsgMenu = useMemo(
    () => menuList.find((m) => m.id === compareEsgMenuId) || menuList[1] || menuList[0],
    [menuList, compareEsgMenuId]
  );

  const displayName = authUser?.displayName || profile.full_name || 'Sahabat Nutrio';

  // Core actions
  const handleLogFood = ({ food, facts, mealSlot, earthScore }) => {
    if (!food || !facts) return;
    const slot = mealSlot || getDefaultMealSlotByHour();
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: food.id,
      name: isEn && food.nameEn ? food.nameEn : food.name,
      mealSlot: slot,
      grams: facts.grams,
      servings: facts.servings || 1,
      caloriesKcal: facts.caloriesKcal,
      carbsG: facts.carbsG,
      proteinG: facts.proteinG,
      fatG: facts.fatG,
      fiberG: facts.fiberG,
      sugarG: facts.sugarG,
      sodiumMg: facts.sodiumMg,
      co2eKg: facts.co2eKg,
      waterFootprintL: facts.waterFootprintL,
      amountMinor: facts.priceIdr || 0,
      esgScore: earthScore ?? food.esg?.compositeScore ?? 80,
      nutriGrade: facts.nutriLevel?.grade || food.nutriLevel?.grade || 'A',
      createdAt: Date.now(),
    };

    setJournal((prev) => [entry, ...prev]);
    setToast(
      isEn
        ? `${entry.name} (${entry.caloriesKcal} kcal) logged!`
        : `${entry.name} (${entry.caloriesKcal} kkal) berhasil dicatat!`
    );

    if (authUser?.uid && Number.isInteger(entry.servings)) {
      recordMealLogTransaction(authUser.uid, food.id, entry.servings).catch(() => {});
    }
  };

  const handleLogCustomPlate = (syntheticMenu, rawEsg) => {
    const facts = calculateFatSecretNutrition(syntheticMenu, {
      grams: syntheticMenu.servingGrams || 420,
      akgTarget: personalAKG,
      lang,
    });
    handleLogFood({
      food: syntheticMenu,
      facts,
      mealSlot: getDefaultMealSlotByHour(),
      earthScore: rawEsg?.compositeScore || 88,
    });
  };

  const handleLogSwappedMeal = (menu, swaps, friendlyImpact) => {
    const facts = calculateFatSecretNutrition(menu, {
      grams: menu.servingGrams || 250,
      akgTarget: personalAKG,
      lang,
    });
    const adjustedFat = swaps?.lowOil ? Number((facts.fatG * 0.78).toFixed(1)) : facts.fatG;
    const adjustedFiber = swaps?.addLocalVeggies ? Number((facts.fiberG + 3.5).toFixed(1)) : facts.fiberG;
    const adjustedKcal = swaps?.lowOil ? Math.round(facts.caloriesKcal * 0.9) : facts.caloriesKcal;

    handleLogFood({
      food: {
        ...menu,
        name: `${menu.name} (${isEn ? 'Eco Version' : 'Versi Ramah Bumi'})`,
      },
      facts: {
        ...facts,
        caloriesKcal: adjustedKcal,
        fatG: adjustedFat,
        fiberG: adjustedFiber,
        co2eKg: Number(Math.max(0.08, facts.co2eKg - (friendlyImpact?.savedCo2Kg || 0)).toFixed(2)),
        waterFootprintL: Math.max(40, facts.waterFootprintL - (friendlyImpact?.savedWaterL || 0)),
      },
      mealSlot: getDefaultMealSlotByHour(),
      earthScore: friendlyImpact?.adjustedScore || 90,
    });
  };

  const handleRemoveEntry = (entryId) => {
    setJournal((prev) => prev.filter((item) => item.id !== entryId));
    setToast(isEn ? 'Entry removed from today.' : 'Catatan dihapus dari hari ini.');
  };

  const handleResetToday = () => {
    setJournal([]);
    setToast(isEn ? 'Today’s food diary cleared.' : 'Catatan makan hari ini dikosongkan.');
  };

  const handleToggleHabit = (habitId) => {
    const currentHabit = habits.find((h) => h.id === habitId);
    const nextDone = currentHabit ? !currentHabit.done : true;
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, done: nextDone } : h))
    );
    if (habitId === 'air') {
      setWaterCups((cups) => (nextDone ? Math.max(8, cups) : Math.min(cups, 7)));
    }
  };

  const handleSetWaterCups = (cups) => {
    const safeCups = Math.max(0, Math.min(12, Number(cups) || 0));
    setWaterCups(safeCups);
    setHabits((prev) =>
      prev.map((h) => (h.id === 'air' ? { ...h, done: safeCups >= 8 } : h))
    );
  };

  const handleToggleJoinChallenge = (challengeId) => {
    setChallengeState((prev) => {
      const exists = prev.activeIds.includes(challengeId);
      return {
        ...prev,
        activeIds: exists
          ? prev.activeIds.filter((id) => id !== challengeId)
          : [...prev.activeIds, challengeId],
      };
    });
  };

  const handleToggleChallengeStep = (stepId) => {
    setChallengeState((prev) => ({
      ...prev,
      stepChecks: {
        ...prev.stepChecks,
        [stepId]: !prev.stepChecks[stepId],
      },
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileToast(
      isEn ? 'Profile & AKG targets saved!' : 'Profil & target AKG harian berhasil disimpan!'
    );
    window.setTimeout(() => setProfileToast(''), 3000);
    if (authUser?.uid) {
      try {
        await saveUserProfileToFirestore(authUser.uid, profile, authUser);
      } catch {
        // Keep local save
      }
    }
  };

  const handleOpenEsgSwap = (foodOrId) => {
    const foodId = typeof foodOrId === 'string' ? foodOrId : foodOrId?.id;
    if (foodId && menuList.some((m) => m.id === foodId)) {
      setSelectedEsgMenuId(foodId);
    }
    setActivePage('esg');
  };

  // Optional Auth modal handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'signup') {
        await signUpWithEmail(authName || profile.full_name, authEmail, authPassword);
      } else {
        await signInWithEmail(authEmail, authPassword);
      }
      setAuthModalOpen(false);
      setAuthPassword('');
      setToast(isEn ? 'Cloud sync connected!' : 'Sinkronisasi Cloud aktif!');
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
      setToast(isEn ? 'Signed in with Google!' : 'Berhasil masuk dengan Google!');
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, lang));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setToast(isEn ? 'Signed out from Cloud Sync.' : 'Keluar dari Sinkronisasi Cloud.');
    } catch {
      // ignore
    }
  };

  // Exact requested sidebar order: Beranda, Daftar Makanan, AI Scan, ESG & Gizi, Profil
  const NAV_ITEMS = [
    {
      id: 'home',
      label: copy.nav.home,
      mobileLabel: isEn ? 'Home' : 'Beranda',
      icon: Home,
      activeTone: 'bg-matcha-bg text-matcha-ink border-matcha-border',
    },
    {
      id: 'catalog',
      label: copy.nav.catalog,
      mobileLabel: isEn ? 'Foods' : 'Makanan',
      icon: UtensilsCrossed,
      activeTone: 'bg-peach-bg text-peach-ink border-peach-border',
    },
    {
      id: 'scan',
      label: copy.nav.scan,
      mobileLabel: 'AI Scan',
      icon: Camera,
      activeTone: 'bg-lavender-bg text-lavender-ink border-lavender-border',
    },
    {
      id: 'esg',
      label: copy.nav.esg,
      mobileLabel: isEn ? 'ESG' : 'ESG & Gizi',
      icon: Leaf,
      activeTone: 'bg-sky-bg text-sky-ink border-sky-border',
    },
    {
      id: 'profile',
      label: copy.nav.profile,
      mobileLabel: isEn ? 'Profile' : 'Profil',
      icon: User,
      activeTone: 'bg-butter-bg text-butter-ink border-butter-border',
    },
  ];

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];
  const todayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isEn ? 'en-US' : 'id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return getJakartaDayId();
    }
  }, [isEn]);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <div className="flex min-h-dvh">
        {/* Desktop Clean Whimsical Pastel Left Sidebar */}
        <aside
          aria-label={isEn ? 'Primary Navigation' : 'Navigasi Utama'}
          className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:sticky md:top-0 md:h-dvh border-r border-line bg-surface px-4 py-5"
        >
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2">
            <NutrioLogoMark className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-xl font-bold leading-none text-ink">Nutrio</p>
              <p className="mt-1 truncate text-[11px] font-medium text-ink-muted">
                {isEn ? 'Kemenkes 2026 · FatSecret' : 'Gizi 2026 · Ramah Bumi'}
              </p>
            </div>
          </div>

          {/* 5 Ordered Sidebar Nav Items */}
          <nav className="mt-6 flex-1 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 whitespace-nowrap rounded-2xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? `${item.activeTone} shadow-2xs`
                      : 'border-transparent text-ink-muted hover:bg-cream hover:text-ink'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Daily Progress Mini-Card */}
          <div className="rounded-2xl border border-line bg-cream/75 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">
                {isEn ? 'Today’s Energy' : 'Energi Hari Ini'}
              </span>
              <span className="font-mono font-bold text-matcha-ink">
                {dailySummary.progressPct}%
              </span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-ink">
              {dailySummary.caloriesKcal.toLocaleString('id-ID')}{' '}
              <span className="text-xs font-normal text-ink-muted">
                / {dailySummary.targetKcal.toLocaleString('id-ID')} kkal
              </span>
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface">
              <div
                className="h-full rounded-full bg-matcha-accent transition-all"
                style={{ width: `${Math.min(100, dailySummary.progressPct)}%` }}
              />
            </div>
          </div>

          {/* Bottom Controls: Language + Cloud Sync */}
          <div className="mt-3 flex items-center justify-between gap-2 pt-3 border-t border-line">
            <div className="inline-flex rounded-xl border border-line bg-cream p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  lang === 'id' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  lang === 'en' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted'
                }`}
              >
                EN
              </button>
            </div>

            {authUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-matcha-border bg-matcha-bg px-2.5 py-1.5 text-xs font-semibold text-matcha-ink hover:bg-blush-bg hover:border-blush-border hover:text-blush-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
                {copy.auth.signOut}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-line-strong hover:text-ink"
              >
                <Cloud className="h-3.5 w-3.5" />
                {copy.auth.syncBtn}
              </button>
            )}
          </div>
        </aside>

        {/* Right Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Crisp Sticky Top Bar */}
          <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              {/* Mobile Brand / Desktop Page Heading */}
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="md:hidden">
                  <NutrioLogoMark className="h-8 w-8 shrink-0" />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate font-display text-lg font-bold text-ink sm:text-xl">
                    {activeNavMeta.label}
                  </h1>
                  <p className="hidden text-xs text-ink-muted sm:block">{todayLabel}</p>
                </div>
              </div>

              {/* Right Quick Actions (Keep uncluttered!) */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Mobile language pill */}
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'id' ? 'en' : 'id'))}
                  className="md:hidden inline-flex h-9 items-center justify-center rounded-xl border border-line bg-surface px-2.5 text-xs font-bold text-ink"
                  aria-label="Switch language"
                >
                  {lang.toUpperCase()}
                </button>

                {activePage !== 'scan' && (
                  <button
                    type="button"
                    onClick={() => setActivePage('scan')}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-matcha-accent px-3.5 text-xs font-bold text-white shadow-2xs transition hover:bg-matcha-ink"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{isEn ? 'AI Scan' : 'Scan Foto'}</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Main Scrollable Workspace */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 md:pb-10 lg:px-8">
            {activePage === 'home' && (
              <HomeDashboard
                displayName={displayName}
                dailySummary={dailySummary}
                personalAKG={personalAKG}
                journal={journal}
                habits={habits}
                waterCups={waterCups}
                onSetWaterCups={handleSetWaterCups}
                activeChallenges={challengeState.activeIds}
                challengeStepChecks={challengeState.stepChecks}
                onRemoveEntry={handleRemoveEntry}
                onResetToday={handleResetToday}
                onLogCustomPlate={handleLogCustomPlate}
                onNavigate={setActivePage}
                lang={lang}
              />
            )}

            {activePage === 'catalog' && (
              <FoodCatalogView
                menuList={menuList}
                personalAKG={personalAKG}
                lang={lang}
                onLogFood={handleLogFood}
                onOpenEsgSwap={handleOpenEsgSwap}
              />
            )}

            {activePage === 'scan' && (
              <FoodPhotoScanner
                catalog={menuList}
                personalAKG={personalAKG}
                lang={lang}
                onSaveMeal={handleLogFood}
                onOpenEsgSwap={handleOpenEsgSwap}
              />
            )}

            {activePage === 'esg' && (
              <EsgGiziView
                menuList={menuList}
                selectedMenu={selectedEsgMenu}
                onSelectMenuId={setSelectedEsgMenuId}
                compareMenu={compareEsgMenu}
                onSelectCompareMenuId={setCompareEsgMenuId}
                journal={journal}
                dailyTotals={dailySummary}
                habits={habits}
                personalAKG={personalAKG}
                activeChallenges={challengeState.activeIds}
                challengeStepChecks={challengeState.stepChecks}
                onToggleJoinChallenge={handleToggleJoinChallenge}
                onToggleChallengeStep={handleToggleChallengeStep}
                onLogSwappedMeal={handleLogFood}
                onNavigatePage={setActivePage}
                lang={lang}
              />
            )}

            {activePage === 'profile' && (
              <ProfileView
                profile={profile}
                setProfile={setProfile}
                personalAKG={personalAKG}
                personalIMT={personalIMT}
                habits={habits}
                onToggleHabit={handleToggleHabit}
                onSaveProfile={handleSaveProfile}
                profileToast={profileToast}
                authUser={authUser}
                onOpenAuthModal={() => setAuthModalOpen(true)}
                onSignOut={handleSignOut}
                dailyTotals={dailySummary}
                lang={lang}
              />
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (5 exact items in order) */}
      <nav
        aria-label={isEn ? 'Mobile Navigation' : 'Navigasi Mobile'}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-5 px-1.5 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-semibold transition ${
                  active ? 'bg-matcha-bg text-matcha-ink' : 'text-ink-muted'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="whitespace-nowrap leading-tight">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Friendly Floating Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-2xl border border-matcha-border bg-surface px-4 py-3 text-sm font-semibold text-matcha-ink shadow-md md:bottom-6 md:right-6"
        >
          <Sparkles className="h-4 w-4 text-matcha-accent shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Optional Firebase Cloud Sync Modal */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-lavender-ink">
                  {copy.auth.modalTag}
                </p>
                <h2 id="auth-modal-title" className="mt-1 font-display text-xl font-bold text-ink">
                  {authMode === 'login' ? copy.auth.loginTitle : copy.auth.signupTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label={copy.auth.close}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-cream text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs text-ink-muted">{copy.auth.modalDesc}</p>

            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-cream p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  authMode === 'login' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted'
                }`}
              >
                {copy.auth.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  authMode === 'signup' ? 'bg-surface text-ink shadow-2xs' : 'text-ink-muted'
                }`}
              >
                {copy.auth.tabSignup}
              </button>
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-cream py-2.5 text-sm font-semibold text-ink transition hover:border-line-strong disabled:opacity-60"
            >
              {copy.auth.googleBtn}
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-ink-muted">
              <span className="h-px flex-1 bg-line" />
              <span>{copy.auth.orDivider}</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === 'signup' && (
                <div>
                  <label htmlFor={authNameId} className="block text-xs font-semibold text-ink">
                    {copy.auth.nameLabel}
                  </label>
                  <input
                    id={authNameId}
                    type="text"
                    autoComplete="name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder={copy.auth.namePlaceholder}
                    className="mt-1 w-full rounded-xl border border-line bg-cream/60 px-3 py-2 text-base sm:text-sm text-ink"
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor={authEmailId} className="block text-xs font-semibold text-ink">
                  {copy.auth.emailLabel}
                </label>
                <input
                  id={authEmailId}
                  type="email"
                  autoComplete="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder={copy.auth.emailPlaceholder}
                  className="mt-1 w-full rounded-xl border border-line bg-cream/60 px-3 py-2 text-base sm:text-sm text-ink"
                  required
                />
              </div>

              <div>
                <label htmlFor={authPassId} className="block text-xs font-semibold text-ink">
                  {copy.auth.passLabel}
                </label>
                <input
                  id={authPassId}
                  type="password"
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder={copy.auth.passPlaceholder}
                  minLength={6}
                  className="mt-1 w-full rounded-xl border border-line bg-cream/60 px-3 py-2 text-base sm:text-sm text-ink"
                  required
                />
              </div>

              {authError && (
                <p className="rounded-xl bg-blush-bg px-3 py-2 text-xs font-semibold text-blush-ink">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full rounded-2xl bg-matcha-accent py-2.5 text-sm font-bold text-white transition hover:bg-matcha-ink disabled:opacity-60"
              >
                {authBusy
                  ? copy.auth.processing
                  : authMode === 'login'
                    ? copy.auth.submitLogin
                    : copy.auth.submitSignup}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
