// Friendly, relatable, non-technical ESG & Nutrition Education + Everyday Indonesian Challenges
// Designed specifically for daily life in Indonesia (warteg, kantin kampus, kopi kekinian, anak kos, keluarga).

import { GGL_DAILY_LIMITS, calculateNutriLevel } from './kemenkesCurriculum.js';
import { calculateIndonesiaESG } from './esgIndonesia.js';

export const INDONESIA_ECO_STORIES = [
  {
    id: 'warteg-tanpa-sisa',
    tone: 'matcha',
    categoryId: 'Anti Mubazir',
    categoryEn: 'Zero Waste',
    readMin: '2 mnt',
    titleId: 'Piring Bersih di Warteg & Kantin',
    titleEn: 'Clean Plates at Warteg & Campus Canteens',
    hookId: 'Tau gak? Menyisakan 3 sendok nasi setiap hari bukan cuma sayang uang jajan, tapi juga sumber sampah terbesar di TPA kita.',
    hookEn: 'Did you know leaving just 3 spoons of rice daily wastes money and adds up to massive landfill methane in Indonesia?',
    tipsId: [
      'Bilang "nasi setengah ya Bu/Pak" kalau lagi tidak terlalu lapar — perut nyaman, piring bersih!',
      'Ambil sambal dan kuah secukupnya biar tidak terbuang di piring.',
      'Kalau pesan ojol terlalu banyak, sisihkan separuh di wadah bersih sebelum mulai makan untuk nanti malam.',
    ],
    tipsEn: [
      'Ask for half-portion rice when less hungry so you finish every bite happily.',
      'Take just enough chili sauce and broth to avoid plate waste.',
      'Split oversized delivery portions into a clean container before digging in.',
    ],
    factId: 'Di Indonesia, 1 orang rata-rata menghasilkan ~115–184 kg sisa makanan per tahun (kajian Bappenas).',
    factEn: 'In Indonesia, food loss & waste averages ~115–184 kg per person yearly (Bappenas study).',
  },
  {
    id: 'jagoan-protein-lokal',
    tone: 'peach',
    categoryId: 'Protein Ramah Kantong',
    categoryEn: 'Budget Local Protein',
    readMin: '2 mnt',
    titleId: 'Tempe, Tahu & Ikan Kembung: Juara Gizi Lokal',
    titleEn: 'Tempe, Tofu & Local Mackerel: Everyday Superfoods',
    hookId: 'Gizi tinggi gak harus mahal atau impor! Tempe Rp 3.000 dan ikan kembung pasar punya nutrisi luar biasa buat otot & otak.',
    hookEn: 'Great nutrition does not require pricey imports! Local tempe and mackerel rival salmon at a fraction of the cost and carbon.',
    tipsId: [
      'Ikan kembung lokal punya Omega-3 lebih tinggi dari salmon impor dengan harga jauh lebih ramah di kantong.',
      'Tempe fermentasi mudah dicerna, tinggi protein nabati, dan jejak karbonnya 10× lebih kecil dari daging sapi.',
      'Coba kombinasi tempe bacem/panggang + telur rebus + sayur bening untuk menu anak kos super seimbang.',
    ],
    tipsEn: [
      'Local mackerel packs more Omega-3 than imported salmon at a budget-friendly price.',
      'Fermented tempe is easy to digest and emits roughly 10x less carbon than beef.',
      'Pair grilled tempe, boiled egg, and clear spinach soup for a complete everyday meal.',
    ],
    factId: 'Tukar 1 porsi daging sapi ke tempe/ikan lokal hemat ~2,3 kg CO₂e — setara tidak naik motor sejauh 19 km!',
    factEn: 'Swapping 1 beef dish for tempe or local fish saves ~2.3 kg CO₂e — like skipping a 19 km motorbike trip!',
  },
  {
    id: 'jebakan-gula-kekinian',
    tone: 'blush',
    categoryId: 'Cerdas Gula',
    categoryEn: 'Sugar Smart',
    readMin: '2 mnt',
    titleId: 'Hati-Hati Gula di Es Teh & Kopi Kekinian',
    titleEn: 'Hidden Sugar in Iced Tea & Trendy Lattes',
    hookId: 'Segelas es teh manis warung atau kopi gula aren bisa diam-diam menghabiskan lebih dari separuh batas gula harianmu.',
    hookEn: 'A single glass of sweet iced tea or palm-sugar latte can quietly eat up over half your daily sugar cap.',
    tipsId: [
      'Biasakan pesan "less sugar" (gula 30–50%) atau teh tawar dingin saat makan siang.',
      'Ingat patokan gampang Kemenkes: maksimal 4 sendok makan gula (50 g) sehari termasuk dari minuman!',
      'Kalau ingin rasa segar, pilih air kelapa muda murni atau infused water jeruk nipis.',
    ],
    tipsEn: [
      'Ask for less sugar (30–50%) or unsweetened iced tea at lunch.',
      'Remember the easy daily cap: max 4 tablespoons (50 g) of sugar including drinks.',
      'Choose fresh young coconut water or lime-infused water for natural refreshment.',
    ],
    factId: 'Ganti 1 es teh manis jadi teh tawar setiap hari = kurangi ~135 kkal & 28 g gula tanpa bikin lapar!',
    factEn: 'Swapping 1 sweet iced tea for unsweetened tea daily cuts ~135 kcal and 28 g sugar effortlessly.',
  },
  {
    id: 'tim-tumbler-wadah',
    tone: 'sky',
    categoryId: 'Minim Plastik',
    categoryEn: 'Less Plastic',
    readMin: '2 mnt',
    titleId: 'Bawa Tumbler & Kotak Makan Sendiri',
    titleEn: 'Bring Your Own Tumbler & Lunchbox',
    hookId: 'Beli bubur, nasi bungkus, dan kopi tiap hari bisa bikin 15+ sampah plastik seminggu. Bawa wadah sendiri itu simpel & hemat!',
    hookEn: 'Daily takeout coffee and wrapped rice add up to 15+ single-use plastics a week. Carrying a tumbler is easy and saves cash.',
    tipsId: [
      'Simpan 1 tumbler lipat atau kotak makan ringan di tas kerja/kuliah.',
      'Banyak kedai kopi lokal kasih potongan Rp 2.000–Rp 5.000 kalau kamu bawa tumbler sendiri!',
      'Kalau beli makanan tradisional, bungkus daun pisang (seperti pepes/nasi pecel) jauh lebih ramah bumi daripada styrofoam.',
    ],
    tipsEn: [
      'Keep a lightweight tumbler or lunchbox in your everyday bag.',
      'Many local cafes give Rp 2,000–Rp 5,000 off when you bring your own tumbler.',
      'Choose natural banana-leaf wraps (like pepes) over styrofoam when eating out.',
    ],
    factId: 'Membawa tumbler 5 hari kerja saja menghindari ~260 gelas plastik sekali pakai dalam setahun.',
    factEn: 'Bringing a tumbler on weekdays avoids ~260 disposable plastic cups every year.',
  },
  {
    id: 'isi-piringku-warteg',
    tone: 'butter',
    categoryId: 'Porsi Seimbang',
    categoryEn: 'Balanced Plate',
    readMin: '2 mnt',
    titleId: 'Cara Gampang Isi Piringku Tanpa Timbangan',
    titleEn: 'Easy Isi Piringku Without a Kitchen Scale',
    hookId: 'Gak perlu bawa timbangan ke kantin! Cukup pakai aturan mata "Setengah Piring Warna-Warni" biar kenyang lebih lama.',
    hookEn: 'No scale needed at the canteen! Just use the visual "Half Colorful Plate" rule to stay full and energized longer.',
    tipsId: [
      '1/3 piring nasi/ubi/jagung (sekitar 1 kepalan tangan) sebagai sumber tenaga utama.',
      '1/3 piring sayur (tumis kangkung, sayur asem, capcay, atau lalapan segar) buat serat.',
      '1/6 lauk protein (ikan, telur, tempe, tahu) + 1/6 buah lokal (pisang atau pepaya potong Rp 5.000).',
    ],
    tipsEn: [
      '1/3 plate local staples (roughly one fist) for steady brain energy.',
      '1/3 plate colorful veggies for gut-friendly fiber.',
      '1/6 protein (fish, egg, tempe, tofu) + 1/6 local fruit (banana or papaya slices).',
    ],
    factId: 'Makan sayur dulu sebelum nasi membantu gula darah lebih stabil dan gak gampang ngantuk siang hari.',
    factEn: 'Eating veggies before rice helps keep blood sugar steadier and prevents afternoon slumps.',
  },
  {
    id: 'buah-lokal-musiman',
    tone: 'lavender',
    categoryId: 'Camilan Sehat',
    categoryEn: 'Local Snacks',
    readMin: '2 mnt',
    titleId: 'Buah Potong & Jajan Pasar Lebih Ramah Bumi',
    titleEn: 'Fresh Local Fruit & Market Snacks',
    hookId: 'Sore-sore pengen ngemil? Pisang, pepaya, jambu merah, atau ubi kukus lokal jauh lebih segar & hemat dibanding snack kemasan.',
    hookEn: 'Craving an afternoon snack? Local banana, papaya, guava, or steamed sweet potato beat packaged chips in taste and nutrition.',
    tipsId: [
      'Buah musiman Indonesia (pepaya, mangga, rambutan, pisang) panen dekat rumah — lebih segar dan minim jejak angkut.',
      'Kacang rebus, edamame, atau bubur kacang hijau kurang gula bikin kenyang tanpa lonjakan natrium.',
      'Belanja di tukang buah atau pasar dekat rumah ikut menggerakkan ekonomi UMKM tetangga.',
    ],
    tipsEn: [
      'Seasonal local fruits travel short distances, staying fresher with lower transport emissions.',
      'Boiled peanuts, edamame, or light mung bean porridge satisfy cravings without excess sodium.',
      'Buying from nearby fruit stalls directly supports neighborhood micro-businesses.',
    ],
    factId: '1 potong pepaya lokal (100 g) sudah mencukupi >80% kebutuhan Vitamin C harianmu!',
    factEn: 'Just 100 g of fresh local papaya supplies over 80% of your daily Vitamin C needs!',
  },
];

export const RELATABLE_INDONESIA_CHALLENGES = [
  {
    id: 'ch-piring-bersih',
    code: 'CH-BERSIH',
    tone: 'matcha',
    durationId: 'Tantangan Harian',
    durationEn: 'Daily Challenge',
    badgeId: 'Penyelamat Nasi',
    badgeEn: 'Zero-Waste Hero',
    titleId: 'Tantangan Piring Bersih Tanpa Sisa',
    titleEn: 'Clean Plate Zero-Leftovers Challenge',
    descId: 'Habiskan makananmu hari ini tanpa menyisakan nasi atau lauk — mulai dari ambil porsi yang pas!',
    descEn: 'Finish your meals today with zero leftovers by picking right-sized portions from the start.',
    impactNoteId: 'Bantu kurangi sampah makanan & hemat uang makan!',
    impactNoteEn: 'Cuts food waste methane and saves daily meal money!',
    targetPage: 'home',
    ctaId: 'Lihat Jurnal',
    ctaEn: 'View Diary',
    steps: [
      { id: 'pb-1', textId: 'Ambil atau pesan nasi sesuai rasa lapar (boleh minta setengah porsi)', textEn: 'Order rice matched to your actual appetite (half portion is fine!)' },
      { id: 'pb-2', textId: 'Habiskan seluruh makanan di piring tanpa sisa hari ini', textEn: 'Finish everything on your plate with zero leftovers today' },
      { id: 'pb-3', textId: 'Catat minimal 1 makanan hari ini di Buku Harian Nutrio', textEn: 'Log at least 1 meal today in your Nutrio diary' },
    ],
  },
  {
    id: 'ch-less-sugar',
    code: 'CH-GULA',
    tone: 'blush',
    durationId: 'Tantangan 3 Hari',
    durationEn: '3-Day Challenge',
    badgeId: 'Tim Less Sugar',
    badgeEn: 'Sugar-Smart Champ',
    titleId: 'Tantangan Anti Gula Berlebih (Es Teh / Kopi)',
    titleEn: 'Less-Sugar Drink Challenge',
    descId: 'Jaga asupan gula harian tetap di bawah 50 g (4 sdm) dengan memilih air putih, teh tawar, atau kopi less sugar.',
    descEn: 'Stay under 50 g daily sugar by choosing plain water, unsweetened tea, or less-sugar coffee.',
    impactNoteId: 'Lebih bertenaga tanpa crash gula di siang hari!',
    impactNoteEn: 'Steadier afternoon focus without the sugar crash!',
    targetPage: 'catalog',
    ctaId: 'Cek Gula Menu',
    ctaEn: 'Check Menu Sugar',
    steps: [
      { id: 'ls-1', textId: 'Pilih air putih atau teh tawar saat makan siang hari ini', textEn: 'Pick plain water or unsweetened tea for lunch today' },
      { id: 'ls-2', textId: 'Kalau jajan kopi/minuman kekinian, minta "less sugar" atau tanpa sirup ekstra', textEn: 'Ask for less sugar or skip extra syrup on coffee/boba runs' },
      { id: 'ls-3', textId: 'Jaga total gula di Beranda tetap di zona Aman (<= 50 g)', textEn: 'Keep today’s sugar tracker in the safe zone (<= 50 g)' },
    ],
  },
  {
    id: 'ch-jagoan-lokal',
    code: 'CH-LOKAL',
    tone: 'peach',
    durationId: 'Tantangan Mingguan',
    durationEn: 'Weekly Challenge',
    badgeId: 'Jagoan Tempe & Ikan',
    badgeEn: 'Local Protein Star',
    titleId: 'Makan Protein Lokal: Tempe, Tahu & Ikan',
    titleEn: 'Local Protein Pick: Tempe, Tofu & Fish',
    descId: 'Pilih minimal 1 menu berbahan tempe, tahu, telur, atau ikan lokal Nusantara hari ini.',
    descEn: 'Enjoy at least 1 meal featuring local tempe, tofu, eggs, or Indonesian fish today.',
    impactNoteId: 'Tinggi protein, hemat di kantong, ramah bumi!',
    impactNoteEn: 'Protein-rich, budget-friendly, and planet-kind!',
    targetPage: 'catalog',
    ctaId: 'Pilih Menu Lokal',
    ctaEn: 'Browse Local Foods',
    steps: [
      { id: 'jl-1', textId: 'Pilih lauk tempe, tahu, atau ikan kembung lokal hari ini', textEn: 'Choose tempe, tofu, or local mackerel for a meal today' },
      { id: 'jl-2', textId: 'Bandingkan kalorinya di Daftar Makanan (standar FatSecret & TKPI)', textEn: 'Check its FatSecret & TKPI Nutrition Facts in Food List' },
      { id: 'jl-3', textId: 'Dukung warung atau UMKM kuliner lokal di sekitar kamu', textEn: 'Buy from a neighborhood stall or local SME kitchen' },
    ],
  },
  {
    id: 'ch-tumbler-hero',
    code: 'CH-TUMBLER',
    tone: 'sky',
    durationId: 'Tantangan 5 Hari',
    durationEn: '5-Day Challenge',
    badgeId: 'Pahlawan Tumbler',
    badgeEn: 'Tumbler Hero',
    titleId: 'Bawa Tumbler & Kotak Makan Sendiri',
    titleEn: 'Bring Your Own Tumbler & Box',
    descId: 'Kurangi gelas plastik & kantong kresek saat jajan atau beli makan siang di luar.',
    descEn: 'Skip disposable plastic cups and bags when grabbing coffee or lunch out.',
    impactNoteId: 'Hindari 2–3 sampah plastik sekali pakai setiap hari!',
    impactNoteEn: 'Avoids 2–3 single-use plastic items every day!',
    targetPage: 'audit',
    ctaId: 'Coba Simulasi',
    ctaEn: 'Try Eco Swap',
    steps: [
      { id: 'th-1', textId: 'Isi tumbler air putih dari rumah/kos sebelum berangkat', textEn: 'Fill a reusable water tumbler before heading out' },
      { id: 'th-2', textId: 'Tolak sedotan dan kantong plastik kalau tidak perlu', textEn: 'Decline disposable straws and plastic bags when not needed' },
      { id: 'th-3', textId: 'Bawa kotak makan sendiri atau makan langsung di tempat (dine-in)', textEn: 'Use a reusable container or dine in instead of plastic takeout' },
    ],
  },
  {
    id: 'ch-sayur-setengah',
    code: 'CH-SAYUR',
    tone: 'butter',
    durationId: 'Tantangan Harian',
    durationEn: 'Daily Challenge',
    badgeId: 'Sahabat Piringku',
    badgeEn: 'Veggie Lover',
    titleId: 'Isi Setengah Piring dengan Sayur & Buah',
    titleEn: 'Half-Plate Veggies & Local Fruit',
    descId: 'Lengkapi makan siang atau malam dengan sayur segar & 1 porsi buah lokal seperti pisang atau pepaya.',
    descEn: 'Pair your main meal with fresh veggies and 1 serving of local fruit like banana or papaya.',
    impactNoteId: 'Target serat harian lebih cepat tercapai, pencernaan lancar!',
    impactNoteEn: 'Boosts daily fiber and keeps digestion happy!',
    targetPage: 'home',
    ctaId: 'Rakit Piringku',
    ctaEn: 'Build My Plate',
    steps: [
      { id: 'ss-1', textId: 'Coba fitur Rakit Isi Piringku di Beranda', textEn: 'Try the Build Isi Piringku tool on Home' },
      { id: 'ss-2', textId: 'Tambahkan minimal 1 jenis sayur (bayam, kangkung, capcay, atau lalapan)', textEn: 'Add at least 1 serving of local greens or soup veggies' },
      { id: 'ss-3', textId: 'Makan 1 buah potong lokal (pepaya, pisang, atau jeruk) hari ini', textEn: 'Enjoy 1 serving of local fruit (papaya, banana, or tangerine) today' },
    ],
  },
];

export const DEFAULT_FRIENDLY_SWAPS = {
  servings: 1,
  bringTumblerBox: false,
  finishNoWaste: false,
  addLocalGreens: false,
  grilledOrSteamed: false,
  unsweetenedDrink: false,
};

/**
 * Computes friendly, relatable Indonesian everyday impact (motorbike km, water gallons, plastic items, rupiah saved)
 * without overwhelming users with dense financial taxonomy jargon.
 */
export function calculateFriendlyEcoImpact(menu, swaps = DEFAULT_FRIENDLY_SWAPS, lang = 'id') {
  const isEn = lang === 'en';
  const s = { ...DEFAULT_FRIENDLY_SWAPS, ...swaps };

  // Reuse underlying validated ESG math while mapping to friendly everyday actions
  const rawEsg = calculateIndonesiaESG(
    menu,
    {
      servings: s.servings,
      reusableContainer: s.bringTumblerBox,
      zeroFoodWaste: s.finishNoWaste,
      extraLocalVeggies: s.addLocalGreens,
      lowOilCooking: s.grilledOrSteamed,
      localFarmerSource: s.unsweetenedDrink || s.addLocalGreens,
    },
    lang
  );

  const extraSugarSavedG = s.unsweetenedDrink ? Math.min(28, Math.max(8, Number(menu?.sugarG || 0))) : 0;
  const extraKcalSaved = (s.grilledOrSteamed ? 65 : 0) + (s.unsweetenedDrink ? Math.round(extraSugarSavedG * 4) : 0);

  const co2SavedKg = Number((rawEsg.savings.co2eSavedKg + (s.unsweetenedDrink ? 0.08 : 0)).toFixed(2));
  const motorbikeKmSaved = Number((co2SavedKg / 0.11).toFixed(1)); // ~110g CO2e per km on a 125cc scooter in Indonesia
  const waterGallonsSaved = Number((rawEsg.savings.waterSavedL / 19).toFixed(1)); // 19L standard Indonesian water gallon
  const plasticItemsAvoided = (s.bringTumblerBox ? 2 : 0) + (s.unsweetenedDrink ? 1 : 0);
  const rupiahSaved =
    (s.bringTumblerBox ? 3000 : 0) +
    (s.unsweetenedDrink ? 5000 : 0) +
    (s.finishNoWaste ? 2500 : 0);

  const earthScore = Math.min(100, rawEsg.compositeScore + (s.unsweetenedDrink ? 4 : 0));

  let friendlyBadge = {
    tier: 'need-balance',
    label: isEn ? 'Enjoy Mindfully' : 'Nikmati Secukupnya',
    tone: 'blush',
    summary: isEn
      ? 'Higher carbon or sugar/fat load. Balance it with local greens and plain water!'
      : 'Lumayan tinggi karbon atau lemak/gula. Yuk imbangi dengan sayur segar & air putih!',
  };

  if (earthScore >= 78 && rawEsg.totals.co2eKg <= 1.15) {
    friendlyBadge = {
      tier: 'earth-friend',
      label: isEn ? 'Earth & Body Friendly' : 'Ramah Bumi & Tubuh',
      tone: 'matcha',
      summary: isEn
        ? 'Low carbon, local ingredients, and comfortable nutrition for everyday eating.'
        : 'Pilihan keren! Rendah jejak karbon, bahan lokal Nusantara, dan nyaman buat harian.',
    };
  } else if (earthScore >= 62) {
    friendlyBadge = {
      tier: 'good-step',
      label: isEn ? 'Good Everyday Choice' : 'Cukup Baik',
      tone: 'butter',
      summary: isEn
        ? 'Nice balance! Add local veggies or bring your own box to level it up.'
        : 'Sudah oke! Tambah sayur lokal atau bawa wadah sendiri biar makin ramah bumi.',
    };
  }

  const adjustedNutri = calculateNutriLevel(
    {
      ...rawEsg.adjustedNutrition,
      sugarG: Math.max(0, Number(rawEsg.adjustedNutrition.sugarG || 0) - extraSugarSavedG),
    },
    lang
  );

  return {
    earthScore,
    friendlyBadge,
    nutriLevel: adjustedNutri,
    rawEsg,
    co2eKg: rawEsg.totals.co2eKg,
    waterFootprintL: rawEsg.totals.waterFootprintL,
    co2SavedKg,
    motorbikeKmSaved,
    waterGallonsSaved,
    plasticItemsAvoided,
    rupiahSaved,
    extraKcalSaved,
    extraSugarSavedG,
  };
}

/**
 * Evaluates live progress of a relatable Indonesia challenge based on today's diary & checked steps.
 */
export function evaluateRelatableChallenge(challenge, context = {}) {
  const { journal = [], dailyTotals = {}, habits = [], stepChecks = {}, lang = 'id' } = context;
  const isEn = lang === 'en';

  let autoMet = false;
  let autoHint = '';

  if (challenge.id === 'ch-piring-bersih') {
    const flwHabit = habits.some((h) => h.id === 'flw' && h.done);
    autoMet = journal.length >= 1 && (flwHabit || Number(dailyTotals.co2eKg || 0) <= 1.8);
    autoHint = isEn
      ? `${journal.length} meal logged today`
      : `${journal.length} menu tercatat hari ini`;
  } else if (challenge.id === 'ch-less-sugar') {
    const sugar = Number(dailyTotals.sugarG || 0);
    const safe = journal.length >= 1 && sugar <= GGL_DAILY_LIMITS.sugarG;
    autoMet = safe;
    autoHint = isEn
      ? `Today's sugar: ${sugar}g / 50g`
      : `Gula hari ini: ${sugar}g / 50g`;
  } else if (challenge.id === 'ch-jagoan-lokal') {
    const localMatch = journal.some((e) =>
      /tempe|tahu|ikan|kembung|telur|gado|pecel|sayur|pepes|cakalang|kacang/i.test(
        `${e.name || ''} ${e.foodId || ''}`
      )
    );
    autoMet = localMatch;
    autoHint = localMatch
      ? isEn ? 'Local protein logged today!' : 'Protein lokal sudah tercatat!'
      : isEn ? 'Log tempe, tofu, egg, or local fish' : 'Catat tempe, tahu, telur, atau ikan lokal';
  } else if (challenge.id === 'ch-tumbler-hero') {
    const wadahHabit = habits.some((h) => h.id === 'wadah' && h.done);
    autoMet = wadahHabit;
    autoHint = wadahHabit
      ? isEn ? 'Reusable tumbler habit is ON' : 'Kebiasaan bawa tumbler aktif'
      : isEn ? 'Toggle tumbler habit in Profile or steps' : 'Aktifkan kebiasaan tumbler di Profil atau langkah di bawah';
  } else if (challenge.id === 'ch-sayur-setengah') {
    const hasPlate = journal.some((e) => String(e.foodId || '').startsWith('isi-piringku-'));
    const fiber = Number(dailyTotals.fiberG || 0);
    autoMet = hasPlate || fiber >= 12;
    autoHint = isEn
      ? `Daily fiber: ${fiber}g / 12g+`
      : `Serat hari ini: ${fiber}g / target 12g+`;
  }

  const checkedCount = challenge.steps.reduce((acc, st) => acc + (stepChecks[st.id] ? 1 : 0), 0);
  const totalMilestones = challenge.steps.length + 1;
  const doneMilestones = checkedCount + (autoMet ? 1 : 0);
  const progressPct = Math.round((doneMilestones / totalMilestones) * 100);
  const isCompleted = progressPct >= 100 || (autoMet && checkedCount >= 2);

  return {
    autoMet,
    autoHint,
    checkedCount,
    totalSteps: challenge.steps.length,
    progressPct,
    isCompleted,
  };
}
