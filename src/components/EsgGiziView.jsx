import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Leaf,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_FRIENDLY_SWAPS,
  INDONESIA_ECO_STORIES,
  RELATABLE_INDONESIA_CHALLENGES,
  calculateFriendlyEcoImpact,
  evaluateRelatableChallenge,
} from '../data/esgRelatable';
import { calculateFatSecretNutrition } from '../utils/fatSecretCalc';
import { NutriGradeBadge } from './NutrioMascot';

const KEMENKES_QUIZ_QUESTIONS = [
  {
    qId: 'Berapa batas maksimal konsumsi Gula harian menurut pesan Kemenkes G4 G1 L5?',
    qEn: 'What is the maximum daily sugar cap under Kemenkes G4 G1 L5?',
    optionsId: ['25 gram (2 sdm)', '50 gram (4 sdm)', '100 gram (8 sdm)'],
    optionsEn: ['25 grams (2 tbsp)', '50 grams (4 tbsp)', '100 grams (8 tbsp)'],
    correct: 1,
    expId: 'G4 berarti maksimal 4 sendok makan gula atau setara 50 gram per orang per hari.',
    expEn: 'G4 means at most 4 tablespoons of sugar, equivalent to 50 grams per day.',
  },
  {
    qId: 'Dalam panduan Isi Piringku, berapa proporsi Sayuran dan Makanan Pokok setiap makan?',
    qEn: 'In Isi Piringku, what share of your plate belongs to Vegetables and Staples?',
    optionsId: ['Masing-masing 1/3 piring', 'Masing-masing 1/6 piring', 'Setengah piring untuk lauk'],
    optionsEn: ['1/3 of the plate each', '1/6 of the plate each', 'Half the plate for meat'],
    correct: 0,
    expId: 'Makanan pokok (1/3) dan sayuran (1/3) mengisi dua pertiga piring, sementara lauk & buah masing-masing 1/6.',
    expEn: 'Staples (1/3) and vegetables (1/3) fill two-thirds of the plate, alongside 1/6 protein and 1/6 fruit.',
  },
  {
    qId: 'Apa arti label Nutri Level D menurut KMK No. HK.01.07/MENKES/301/2026?',
    qEn: 'What does a Nutri Level D label indicate under KMK 301/2026?',
    optionsId: [
      'Rendah gula, garam, dan lemak',
      'Konsumsi bebas tanpa batas',
      'Tinggi gula/garam/lemak — nikmati sesekali dalam porsi kecil',
    ],
    optionsEn: [
      'Lowest in sugar, salt, and fat',
      'Unlimited everyday intake',
      'High sugar/salt/fat — enjoy occasionally in smaller portions',
    ],
    correct: 2,
    expId: 'Nutri Level D (Merah) menandai pangan tinggi GGL sehingga dianjurkan membatasi frekuensi dan porsinya.',
    expEn: 'Nutri Level D marks high sugar/salt/fat foods, nudging smaller portions or lower frequency.',
  },
  {
    qId: 'Kategori OJK TKBI v3 (2026) untuk pangan lokal rendah emisi & minim limbah adalah...',
    qEn: 'The OJK TKBI v3 (2026) tier for low-emission, low-waste Indonesian food is...',
    optionsId: ['Perlu Perbaikan (Sandi 1)', 'Transisi (Sandi 2)', 'Hijau (Sandi 3)'],
    optionsEn: ['Needs Improvement (Sandi 1)', 'Transition (Sandi 2)', 'Green (Sandi 3)'],
    correct: 2,
    expId: 'Kategori Hijau (Sandi 3) pada OJK TKBI v3 menandai pilihan pangan berkelanjutan rendah emisi GRK.',
    expEn: 'Green (Sandi 3) in OJK TKBI v3 designates low-GHG, sustainable food choices.',
  },
];

const TONE_CLASSES = {
  matcha: { card: 'bg-matcha-bg/45 border-matcha-border', text: 'text-matcha-ink', bar: 'bg-matcha-accent' },
  peach: { card: 'bg-peach-bg/55 border-peach-border', text: 'text-peach-ink', bar: 'bg-peach-accent' },
  lavender: { card: 'bg-lavender-bg/55 border-lavender-border', text: 'text-lavender-ink', bar: 'bg-lavender-accent' },
  butter: { card: 'bg-butter-bg/60 border-butter-border', text: 'text-butter-ink', bar: 'bg-butter-accent' },
  blush: { card: 'bg-blush-bg/55 border-blush-border', text: 'text-blush-ink', bar: 'bg-blush-accent' },
  sky: { card: 'bg-sky-bg/55 border-sky-border', text: 'text-sky-ink', bar: 'bg-sky-accent' },
};

export default function EsgGiziView({
  menuList = [],
  selectedMenu,
  onSelectMenuId,
  compareMenu,
  onSelectCompareMenuId,
  journal = [],
  dailyTotals = {},
  habits = [],
  personalAKG,
  activeChallenges = [],
  challengeStepChecks = {},
  onToggleJoinChallenge,
  onToggleChallengeStep,
  onLogSwappedMeal,
  onNavigatePage,
  lang = 'id',
}) {
  const isEn = lang === 'en';
  const [subTab, setSubTab] = useState('challenges'); // 'challenges' | 'education' | 'swaps'
  const [expandedStoryId, setExpandedStoryId] = useState(INDONESIA_ECO_STORIES[0].id);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [swaps, setSwaps] = useState(DEFAULT_FRIENDLY_SWAPS);
  const [swapLoggedNotice, setSwapLoggedNotice] = useState('');

  const quizScore = useMemo(
    () =>
      KEMENKES_QUIZ_QUESTIONS.reduce(
        (acc, q, idx) => (quizAnswers[idx] === q.correct ? acc + 1 : acc),
        0
      ),
    [quizAnswers]
  );

  const friendlyImpact = useMemo(
    () => calculateFriendlyEcoImpact(selectedMenu, swaps, lang),
    [selectedMenu, swaps, lang]
  );

  const challengeEvaluations = useMemo(
    () =>
      RELATABLE_INDONESIA_CHALLENGES.map((ch) => ({
        ch,
        joined: activeChallenges.includes(ch.id),
        evalRes: evaluateRelatableChallenge(ch, {
          journal,
          dailyTotals,
          habits,
          stepChecks: challengeStepChecks,
          lang,
        }),
      })),
    [activeChallenges, journal, dailyTotals, habits, challengeStepChecks, lang]
  );

  const completedChallengesCount = challengeEvaluations.filter((c) => c.evalRes.isCompleted).length;

  const handleLogSwapped = () => {
    if (!selectedMenu || !onLogSwappedMeal) return;
    const facts = calculateFatSecretNutrition(selectedMenu, {
      servings: swaps.servings,
      akgTarget: personalAKG,
      lang,
    });
    const adjustedFacts = {
      ...facts,
      caloriesKcal: Math.max(20, facts.caloriesKcal - friendlyImpact.extraKcalSaved),
      sugarG: Math.max(0, Number((facts.sugarG - friendlyImpact.extraSugarSavedG).toFixed(1))),
      co2eKg: friendlyImpact.co2eKg,
      waterFootprintL: friendlyImpact.waterFootprintL,
    };
    onLogSwappedMeal({
      food: selectedMenu,
      facts: adjustedFacts,
      mealSlot: 'makan_siang',
      earthScore: friendlyImpact.earthScore,
    });
    setSwapLoggedNotice(
      isEn ? 'Logged your greener meal choice!' : 'Pilihan menu lebih ramah bumi tercatat!'
    );
    setTimeout(() => setSwapLoggedNotice(''), 2800);
  };

  return (
    <div className="space-y-6">
      {/* Friendly Relatable Hero Banner */}
      <section className="bg-matcha-bg/55 border border-matcha-border rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-matcha-ink">
              {isEn ? 'Everyday Indonesia Eco-Nutrition' : 'Gizi Sehat & Kebiasaan Ramah Bumi Sehari-hari'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
              {isEn ? 'Small Plate Habits, Big Impact for Indonesia' : 'Langkah Kecil di Piringmu, Dampak Besar untuk Indonesia'}
            </h2>
            <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">
              {isEn
                ? 'No intimidating jargon. Discover everyday tips for warteg lunches, iced coffee runs, local tempe & mackerel, and fun challenges you can actually do.'
                : 'Tanpa istilah teknis yang bikin pusing! Temukan cerita sehari-hari soal makan di warteg, jajan es kopi, jagoan tempe & ikan lokal, plus tantangan seru yang gampang dicoba.'}
            </p>
          </div>

          <div className="flex items-center gap-3 bg-surface border border-matcha-border rounded-2xl px-4 py-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-matcha-bg text-matcha-accent flex items-center justify-center">
              <Award size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs text-ink-soft block">
                {isEn ? 'Challenges Done' : 'Tantangan Tercapai'}
              </span>
              <strong className="font-mono text-lg font-bold text-ink tabular-nums">
                {completedChallengesCount} / {RELATABLE_INDONESIA_CHALLENGES.length}
              </strong>
            </div>
          </div>
        </div>

        {/* Clean Segmented Tabs */}
        <div
          className="mt-5 inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-surface border border-line"
          role="tablist"
          aria-label={isEn ? 'ESG & Nutrition sections' : 'Bagian ESG & Gizi'}
        >
          {[
            { id: 'challenges', label: isEn ? 'Fun Challenges' : 'Tantangan Seru', icon: Sparkles },
            { id: 'education', label: isEn ? 'Everyday Stories' : 'Edukasi Sehari-hari', icon: BookOpen },
            { id: 'swaps', label: isEn ? 'Greener Swaps & Compare' : 'Tukar Menu & Bandingkan', icon: Leaf },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={subTab === id}
              onClick={() => setSubTab(id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                subTab === id
                  ? 'bg-matcha-accent text-white'
                  : 'text-ink-soft hover:text-ink hover:bg-cream'
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* SUB-TAB 1: RELATABLE INDONESIAN CHALLENGES */}
      {subTab === 'challenges' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label={isEn ? 'Relatable challenges' : 'Tantangan harian Indonesia'}>
          {challengeEvaluations.map(({ ch, joined, evalRes }) => {
            const tone = TONE_CLASSES[ch.tone] || TONE_CLASSES.matcha;
            return (
              <article
                key={ch.id}
                className="bg-surface border border-line rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-ink-soft font-medium">
                        <span className={`font-semibold ${tone.text}`}>
                          {isEn ? ch.durationEn : ch.durationId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{isEn ? ch.badgeEn : ch.badgeId}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-ink mt-1">
                        {isEn ? ch.titleEn : ch.titleId}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleJoinChallenge?.(ch.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                        joined
                          ? 'bg-matcha-bg text-matcha-ink border-matcha-border'
                          : 'bg-cream text-ink border-line hover:bg-oat'
                      }`}
                    >
                      {joined ? (isEn ? 'Joined' : 'Diikuti') : (isEn ? 'Join' : 'Ikut')}
                    </button>
                  </div>

                  <p className="text-sm text-ink-soft leading-relaxed">
                    {isEn ? ch.descEn : ch.descId}
                  </p>

                  {/* Live Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${evalRes.autoMet ? 'text-matcha-ink' : 'text-ink-soft'}`}>
                        {evalRes.autoHint}
                      </span>
                      <span className="font-mono font-bold text-ink tabular-nums">
                        {evalRes.isCompleted ? (isEn ? 'Done!' : 'Tercapai!') : `${evalRes.progressPct}%`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-oat overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                        style={{ width: `${evalRes.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Relatable Micro-Steps Checklist */}
                  <div className="space-y-1.5 pt-1">
                    {ch.steps.map((st) => {
                      const checked = Boolean(challengeStepChecks[st.id]);
                      return (
                        <label
                          key={st.id}
                          className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                            checked
                              ? `${tone.card} text-ink font-semibold`
                              : 'bg-cream border-line text-ink-soft hover:text-ink'
                          }`}
                        >
                          <span>{isEn ? st.textEn : st.textId}</span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleChallengeStep?.(st.id)}
                            className="nutrio-switch"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-soft">
                    {isEn ? ch.impactNoteEn : ch.impactNoteId}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigatePage?.(ch.targetPage)}
                    className="text-xs font-semibold text-matcha-ink hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>{isEn ? ch.ctaEn : ch.ctaId}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* SUB-TAB 2: RELATABLE EVERYDAY EDUCATION STORIES */}
      {subTab === 'education' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label={isEn ? 'Everyday nutrition & eco stories' : 'Edukasi gizi & bumi sehari-hari'}>
          {INDONESIA_ECO_STORIES.map((story) => {
            const tone = TONE_CLASSES[story.tone] || TONE_CLASSES.matcha;
            const isOpen = expandedStoryId === story.id;
            return (
              <article
                key={story.id}
                className="bg-surface border border-line rounded-3xl p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-ink-soft font-medium">
                    <span className={`font-semibold ${tone.text}`}>
                      {isEn ? story.categoryEn : story.categoryId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{story.readMin}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink mt-1">
                    {isEn ? story.titleEn : story.titleId}
                  </h3>
                  <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">
                    {isEn ? story.hookEn : story.hookId}
                  </p>

                  {isOpen && (
                    <div className="mt-4 space-y-3 pt-3 border-t border-line">
                      <ul className="space-y-2 text-sm text-ink">
                        {(isEn ? story.tipsEn : story.tipsId).map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <Check size={15} className="text-matcha-accent shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                      <p className={`text-xs font-semibold rounded-2xl border px-3.5 py-2.5 ${tone.card} ${tone.text}`}>
                        {isEn ? story.factEn : story.factId}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedStoryId(isOpen ? '' : story.id)}
                  className="self-start text-xs font-semibold text-ink hover:text-matcha-ink inline-flex items-center gap-1 pt-1"
                >
                  <span>{isOpen ? (isEn ? 'Hide tips' : 'Tutup tips') : (isEn ? 'Read practical tips' : 'Baca tips praktis')}</span>
                  {isOpen ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                </button>
              </article>
            );
          })}

          {/* Interactive 4-Question Kemenkes 2026 & OJK TKBI Quiz */}
          <section
            aria-label={isEn ? 'Kemenkes 2026 & ESG Quick Quiz' : 'Kuis Interaktif Gizi Kemenkes 2026 & ESG'}
            className="md:col-span-2 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-lavender-ink flex items-center gap-1.5">
                  <Award size={14} aria-hidden="true" />
                  <span>{isEn ? 'Check Your Understanding' : 'Uji Pemahaman Kurikulum 2026'}</span>
                </p>
                <h3 className="font-display text-xl font-bold text-ink mt-0.5">
                  {isEn ? 'Quick Kemenkes & ESG Quiz' : 'Kuis Singkat Gizi & ESG Indonesia'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-2xl bg-lavender-bg border border-lavender-border font-mono text-xs font-bold text-lavender-ink tabular-nums">
                  {quizScore} / {KEMENKES_QUIZ_QUESTIONS.length} {isEn ? 'correct' : 'benar'}
                </span>
                {Object.keys(quizAnswers).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuizAnswers({})}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-cream border border-line text-xs font-semibold text-ink-soft hover:text-ink inline-flex items-center gap-1"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{isEn ? 'Retry' : 'Ulangi'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {KEMENKES_QUIZ_QUESTIONS.map((q, qIdx) => {
                const chosen = quizAnswers[qIdx];
                const opts = isEn ? q.optionsEn : q.optionsId;
                return (
                  <div key={qIdx} className="rounded-2xl bg-cream border border-line p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-bold text-ink leading-snug">
                      {qIdx + 1}. {isEn ? q.qEn : q.qId}
                    </p>
                    <div className="space-y-1.5">
                      {opts.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isRight = q.correct === oIdx;
                        let toneCls = 'bg-surface border-line text-ink hover:border-line-strong';
                        if (chosen !== undefined) {
                          if (isRight) toneCls = 'bg-matcha-bg border-matcha-border text-matcha-ink';
                          else if (isSelected) toneCls = 'bg-blush-bg border-blush-border text-blush-ink';
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors ${toneCls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {chosen !== undefined && (
                      <p className="text-xs font-medium text-matcha-ink bg-matcha-bg/55 border border-matcha-border rounded-xl px-3 py-2">
                        {isEn ? q.expEn : q.expId}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </section>
      )}

      {/* SUB-TAB 3: FRIENDLY ECO SWAPS & EVERYDAY COMPARISON */}
      {subTab === 'swaps' && selectedMenu && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Friendly Everyday Swap Simulator */}
          <section className="lg:col-span-7 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-matcha-ink">
                  {isEn ? 'Friendly Everyday Swap' : 'Simulasi Tukar Kebiasaan Sehari-hari'}
                </p>
                <h3 className="font-display text-xl font-bold text-ink mt-0.5">
                  {selectedMenu.emoji} {isEn ? selectedMenu.nameEn || selectedMenu.name : selectedMenu.name}
                </h3>
              </div>

              <label className="text-xs font-semibold text-ink-soft">
                <span className="sr-only">{isEn ? 'Choose meal to simulate' : 'Pilih menu simulasi'}</span>
                <select
                  value={selectedMenu.id}
                  onChange={(e) => {
                    onSelectMenuId?.(e.target.value);
                    setSwaps(DEFAULT_FRIENDLY_SWAPS);
                  }}
                  className="px-3 py-2 rounded-xl bg-cream border border-line text-xs font-semibold text-ink outline-none"
                >
                  {menuList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {isEn ? m.nameEn || m.name : m.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Friendly Relatable Impact Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-2xl bg-matcha-bg/70 p-3">
                <span className="text-[11px] font-semibold text-matcha-ink block">
                  {isEn ? 'Earth Score' : 'Skor Ramah Bumi'}
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {friendlyImpact.earthScore}/100
                </strong>
                <span className="text-[11px] text-matcha-ink block mt-0.5">
                  {friendlyImpact.friendlyBadge.label}
                </span>
              </div>
              <div className="rounded-2xl bg-sky-bg/70 p-3">
                <span className="text-[11px] font-semibold text-sky-ink block">
                  {isEn ? 'Scooter km saved' : 'Setara Naik Motor'}
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {friendlyImpact.motorbikeKmSaved} km
                </strong>
                <span className="text-[11px] text-ink-soft block mt-0.5">
                  {friendlyImpact.co2SavedKg} kg CO₂e {isEn ? 'saved' : 'hemat'}
                </span>
              </div>
              <div className="rounded-2xl bg-butter-bg/75 p-3">
                <span className="text-[11px] font-semibold text-butter-ink block">
                  {isEn ? 'Plastics avoided' : 'Plastik Dihindari'}
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {friendlyImpact.plasticItemsAvoided} pcs
                </strong>
                <span className="text-[11px] text-ink-soft block mt-0.5">
                  {friendlyImpact.waterGallonsSaved} {isEn ? 'gallons water' : 'galon air'}
                </span>
              </div>
              <div className="rounded-2xl bg-peach-bg/75 p-3">
                <span className="text-[11px] font-semibold text-peach-ink block">
                  {isEn ? 'Est. Cash Saved' : 'Hemat Uang Jajan'}
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  Rp {(friendlyImpact.rupiahSaved / 1000).toFixed(1).replace('.0', '')}rb
                </strong>
                <span className="text-[11px] text-ink-soft block mt-0.5">
                  -{friendlyImpact.extraKcalSaved} kkal
                </span>
              </div>
            </div>

            {/* Everyday Swap Switches */}
            <div className="space-y-2">
              {[
                {
                  key: 'bringTumblerBox',
                  label: isEn ? 'Bring your own tumbler / lunchbox' : 'Bawa tumbler atau kotak makan sendiri',
                  sub: isEn ? 'Skips 2 plastic items & often gets cafe discounts' : 'Hindari 2 kemasan plastik & sering dapat diskon Rp 3.000',
                },
                {
                  key: 'finishNoWaste',
                  label: isEn ? 'Right portion & clean plate (zero leftovers)' : 'Ambil porsi pas & habiskan tanpa sisa',
                  sub: isEn ? 'Cuts landfill methane and saves meal budget' : 'Kurangi sampah makanan di TPA & gak mubazir',
                },
                {
                  key: 'addLocalGreens',
                  label: isEn ? 'Add extra local veggies / lalapan' : 'Tambah seporsi sayur lokal / lalapan segar',
                  sub: isEn ? 'Boosts fiber & fills half your Isi Piringku' : 'Naikkan serat, bikin kenyang lebih lama',
                },
                {
                  key: 'grilledOrSteamed',
                  label: isEn ? 'Choose grilled, steamed, or less oil' : 'Pilih olahan bakar, kukus, atau kurangi gorengan',
                  sub: isEn ? 'Cuts ~65 kcal and saturated fat gently' : 'Kurangi ~65 kkal & lemak jenuh tanpa hilang nikmat',
                },
                {
                  key: 'unsweetenedDrink',
                  label: isEn ? 'Swap sweet drink for plain water / unsweetened tea' : 'Ganti minuman manis jadi air putih / teh tawar',
                  sub: isEn ? 'Cuts hidden sugar & saves ~Rp 5.000' : 'Hemat gula harian & hemat jajan sekitar Rp 5.000',
                },
              ].map((sw) => {
                const active = swaps[sw.key];
                return (
                  <label
                    key={sw.key}
                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border cursor-pointer transition-colors ${
                      active
                        ? 'bg-matcha-bg/55 border-matcha-border'
                        : 'bg-cream border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="text-sm font-semibold text-ink block">{sw.label}</span>
                      <span className="text-xs text-ink-soft block mt-0.5">{sw.sub}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => setSwaps((prev) => ({ ...prev, [sw.key]: !prev[sw.key] }))}
                      className="nutrio-switch"
                    />
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
              <div className="flex items-center gap-2">
                <NutriGradeBadge grade={friendlyImpact.nutriLevel.grade} />
                <span className="text-xs text-ink-soft">{friendlyImpact.friendlyBadge.summary}</span>
              </div>
              <button
                type="button"
                onClick={handleLogSwapped}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-matcha-accent hover:bg-matcha-ink text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus size={15} aria-hidden="true" />
                <span>{isEn ? 'Log This Choice' : 'Catat Pilihan Ini'}</span>
              </button>
            </div>
            {swapLoggedNotice && (
              <p className="text-xs font-semibold text-matcha-ink" role="status">
                {swapLoggedNotice}
              </p>
            )}
          </section>

          {/* Right: Relatable Side-by-Side Comparison */}
          <section className="lg:col-span-5 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-lavender-ink">
                {isEn ? 'Side-by-Side Comparison' : 'Bandingkan Dua Menu Favorit'}
              </p>
              <h3 className="font-display text-xl font-bold text-ink mt-0.5">
                {isEn ? 'Which Fits Your Day Better?' : 'Mana yang Lebih Pas Buat Hari Ini?'}
              </h3>
            </div>

            <label className="block text-xs font-semibold text-ink-soft">
              {isEn ? 'Compare with:' : 'Bandingkan dengan:'}
              <select
                value={compareMenu?.id || ''}
                onChange={(e) => onSelectCompareMenuId?.(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-2xl bg-cream border border-line text-sm font-semibold text-ink outline-none"
              >
                {menuList.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.emoji} {isEn ? m.nameEn || m.name : m.name} ({m.caloriesKcal} kkal)
                  </option>
                ))}
              </select>
            </label>

            {compareMenu && (
              <div className="grid grid-cols-2 gap-3">
                {[selectedMenu, compareMenu].map((m, idx) => (
                  <div
                    key={`${m.id}-${idx}`}
                    className={`rounded-2xl border p-3.5 space-y-2.5 ${
                      idx === 0 ? 'bg-matcha-bg/45 border-matcha-border' : 'bg-cream border-line'
                    }`}
                  >
                    <div className="min-h-[44px]">
                      <span className="text-lg">{m.emoji}</span>
                      <strong className="text-xs font-bold text-ink block leading-snug mt-0.5">
                        {isEn ? m.nameEn || m.name : m.name}
                      </strong>
                    </div>
                    <dl className="divide-y divide-line text-xs tabular-nums">
                      {[
                        ['Nutri Level', m.nutriLevel?.grade || 'B'],
                        ['Kalori', `${m.caloriesKcal} kkal`],
                        ['Protein', `${m.proteinG} g`],
                        ['Gula', `${m.sugarG} g`],
                        ['Lemak', `${m.fatG} g`],
                        ['Emisi', `${m.co2eKg} kg`],
                        ['Bahan Lokal', `${m.localFarmerPct}%`],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between py-1.5">
                          <dt className="text-ink-soft">{k}</dt>
                          <dd className="font-mono font-bold text-ink">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
