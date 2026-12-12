import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Cloud,
  Download,
  Heart,
  LogOut,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  ACTIVITY_MULTIPLIERS,
  AKG_PROFILES,
  CURRICULUM_QUIZ_QUESTIONS,
} from '../data/kemenkesCurriculum';
import { CURRICULUM_MODULES } from '../data/curriculumModules';
import { downloadCurriculumPdf } from '../utils/curriculumPdf';
import { HappyPlateIllustration } from './NutrioMascot';

export default function ProfileView({
  profile,
  setProfile,
  personalAKG,
  personalIMT,
  habits = [],
  onToggleHabit,
  onSaveProfile,
  profileToast,
  authUser,
  onOpenAuthModal,
  onSignOut,
  dailyTotals,
  lang = 'id',
}) {
  const isEn = lang === 'en';
  const [profTab, setProfTab] = useState('akg'); // 'akg' | 'habits' | 'quiz_pdf'
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [pdfNotice, setPdfNotice] = useState('');

  const quizScore = useMemo(
    () =>
      CURRICULUM_QUIZ_QUESTIONS.reduce(
        (total, q) => total + (quizAnswers[q.id] === q.answerIndex ? 1 : 0),
        0
      ),
    [quizAnswers]
  );

  const displayName = authUser?.displayName || profile.full_name || 'Sahabat Nutrio';
  const doneHabits = habits.filter((h) => h.done).length;

  const handleDownloadPdf = () => {
    const res = downloadCurriculumPdf({
      lang,
      modules: CURRICULUM_MODULES,
      mode: 'full',
      profileName: displayName,
    });
    setPdfNotice(
      isEn ? `Workbook downloaded: ${res.filename}` : `Modul PDF berhasil diunduh: ${res.filename}`
    );
    setTimeout(() => setPdfNotice(''), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Whimsical Profile Banner */}
      <section className="bg-surface border border-line rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-peach-bg border border-peach-border flex items-center justify-center shrink-0">
              <HappyPlateIllustration size={56} />
            </div>
            <div>
              <p className="text-xs font-semibold text-peach-ink">
                {isEn ? 'Personal Nutrition Profile' : 'Profil & Target Gizi Pribadi'}
              </p>
              <h2 className="font-display text-2xl font-bold text-ink mt-0.5">{displayName}</h2>
              <p className="text-xs text-ink-soft mt-0.5 tabular-nums">
                {isEn ? `Daily target: ${personalAKG.calories} kcal` : `Target harian: ${personalAKG.calories} kkal`} ·{' '}
                {personalIMT ? `IMT ${personalIMT.bmi.toFixed(1)} kg/m²` : ''} ·{' '}
                {doneHabits}/{habits.length} {isEn ? 'habits today' : 'kebiasaan hari ini'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authUser ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-blush-bg text-blush-ink border border-blush-border text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>{isEn ? 'Sign out' : 'Keluar Akun'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-bg text-sky-ink border border-sky-border text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-sky-border/40 transition-colors"
              >
                <Cloud size={15} aria-hidden="true" />
                <span>{isEn ? 'Sync with Cloud' : 'Sinkron Akun Cloud'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-tabs inside Profil */}
        <div
          className="mt-5 inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-cream border border-line"
          role="tablist"
          aria-label={isEn ? 'Profile sections' : 'Bagian profil'}
        >
          {[
            { id: 'akg', label: isEn ? 'Profile & AKG Target' : 'Biodata & Target AKG', icon: User },
            { id: 'habits', label: isEn ? 'Daily Habits' : 'Kebiasaan Harian', icon: Heart },
            { id: 'quiz_pdf', label: isEn ? 'Nutrition Quiz & PDF' : 'Kuis & Modul PDF', icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={profTab === id}
              onClick={() => setProfTab(id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                profTab === id
                  ? 'bg-matcha-accent text-white'
                  : 'text-ink-soft hover:text-ink hover:bg-oat'
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* SUB-TAB 1: BIODATA, IMT & TARGET AKG */}
      {profTab === 'akg' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-surface border border-line rounded-3xl p-5 sm:p-6">
            <h3 className="font-display text-xl font-bold text-ink">
              {isEn ? 'Customize Daily Nutrition Targets' : 'Atur Target Gizi Harianmu (AKG)'}
            </h3>
            <p className="text-sm text-ink-soft mt-1">
              {isEn
                ? 'Calculated from Permenkes No. 28/2019 & synced directly with your FatSecret-style calorie tracker.'
                : 'Dihitung mengikuti Permenkes No. 28/2019 dan langsung memperbarui kalkulator % AKG di seluruh Nutrio.'}
            </p>

            <form onSubmit={onSaveProfile} className="mt-5 space-y-4">
              <div>
                <label htmlFor="prof-name" className="text-xs font-semibold text-ink block mb-1.5">
                  {isEn ? 'Display Name' : 'Nama Panggilan / Lengkap'}
                </label>
                <input
                  id="prof-name"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  required
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-cream border border-line text-sm text-ink outline-none focus:border-matcha-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-akg" className="text-xs font-semibold text-ink block mb-1.5">
                    {isEn ? 'Age & Sex Group (AKG)' : 'Kelompok Usia (AKG Kemenkes)'}
                  </label>
                  <select
                    id="prof-akg"
                    value={profile.akgKey}
                    onChange={(e) => setProfile({ ...profile, akgKey: e.target.value })}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-cream border border-line text-sm text-ink outline-none focus:border-matcha-accent"
                  >
                    {Object.values(AKG_PROFILES).map((p) => (
                      <option key={p.id} value={p.id}>
                        {isEn ? p.labelEn : p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prof-act" className="text-xs font-semibold text-ink block mb-1.5">
                    {isEn ? 'Daily Activity Level' : 'Aktivitas Harian'}
                  </label>
                  <select
                    id="prof-act"
                    value={profile.activityKey}
                    onChange={(e) => setProfile({ ...profile, activityKey: e.target.value })}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-cream border border-line text-sm text-ink outline-none focus:border-matcha-accent"
                  >
                    {Object.values(ACTIVITY_MULTIPLIERS).map((a) => (
                      <option key={a.id} value={a.id}>
                        {isEn ? a.labelEn : a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-w" className="text-xs font-semibold text-ink block mb-1.5">
                    {isEn ? 'Weight (kg)' : 'Berat Badan (kg)'}
                  </label>
                  <input
                    id="prof-w"
                    type="number"
                    min={25}
                    max={220}
                    value={profile.weightKg}
                    onChange={(e) => setProfile({ ...profile, weightKg: Number(e.target.value) })}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-cream border border-line font-mono text-sm text-ink outline-none focus:border-matcha-accent tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="prof-h" className="text-xs font-semibold text-ink block mb-1.5">
                    {isEn ? 'Height (cm)' : 'Tinggi Badan (cm)'}
                  </label>
                  <input
                    id="prof-h"
                    type="number"
                    min={100}
                    max={220}
                    value={profile.heightCm}
                    onChange={(e) => setProfile({ ...profile, heightCm: Number(e.target.value) })}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-cream border border-line font-mono text-sm text-ink outline-none focus:border-matcha-accent tabular-nums"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-matcha-accent hover:bg-matcha-ink text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Check size={16} aria-hidden="true" />
                  <span>{isEn ? 'Save Profile & Targets' : 'Simpan Profil & Target'}</span>
                </button>
                {profileToast && (
                  <span className="text-xs font-semibold text-matcha-ink" role="status">
                    {profileToast}
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Right: Live IMT + Daily AKG Breakdown */}
          <section className="lg:col-span-5 space-y-4">
            {personalIMT && (
              <div className="bg-sky-bg/60 border border-sky-border rounded-3xl p-5 space-y-2">
                <span className="text-xs font-semibold text-sky-ink">
                  {isEn ? 'Kemenkes RI BMI (IMT) Check' : 'Indeks Massa Tubuh (IMT Kemenkes)'}
                </span>
                <div className="flex items-baseline gap-2">
                  <strong className="font-mono text-3xl font-bold text-ink tabular-nums">
                    {personalIMT.bmi.toFixed(1)}
                  </strong>
                  <span className="text-xs font-semibold text-ink-soft">kg/m²</span>
                </div>
                <p className="text-sm font-bold text-ink">{personalIMT.category}</p>
                <p className="text-xs text-ink-soft leading-relaxed">{personalIMT.advice}</p>
              </div>
            )}

            <div className="bg-surface border border-line rounded-3xl p-5 space-y-3">
              <h4 className="font-display text-base font-bold text-ink">
                {isEn ? 'Your Daily Target (AKG)' : 'Ringkasan Target Harianmu'}
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-2xl bg-peach-bg/70 p-3">
                  <span className="text-[11px] font-semibold text-peach-ink block">Energi</span>
                  <strong className="font-mono text-lg font-bold text-ink tabular-nums">
                    {personalAKG.calories} kkal
                  </strong>
                </div>
                <div className="rounded-2xl bg-butter-bg/75 p-3">
                  <span className="text-[11px] font-semibold text-butter-ink block">Karbohidrat</span>
                  <strong className="font-mono text-lg font-bold text-ink tabular-nums">
                    {personalAKG.carbsG} g
                  </strong>
                </div>
                <div className="rounded-2xl bg-matcha-bg/75 p-3">
                  <span className="text-[11px] font-semibold text-matcha-ink block">Protein</span>
                  <strong className="font-mono text-lg font-bold text-ink tabular-nums">
                    {personalAKG.proteinG} g
                  </strong>
                </div>
                <div className="rounded-2xl bg-lavender-bg/75 p-3">
                  <span className="text-[11px] font-semibold text-lavender-ink block">Lemak Maks</span>
                  <strong className="font-mono text-lg font-bold text-ink tabular-nums">
                    {personalAKG.fatG} g
                  </strong>
                </div>
              </div>
              <p className="text-xs text-ink-soft text-center tabular-nums">
                {isEn
                  ? `Fiber ${personalAKG.fiberG}g · Water ${(personalAKG.waterMl / 1000).toFixed(1)}L · Today logged: ${dailyTotals.caloriesKcal || 0} kcal`
                  : `Target Serat ${personalAKG.fiberG}g · Air ${(personalAKG.waterMl / 1000).toFixed(1)}L · Tercatat hari ini: ${dailyTotals.caloriesKcal || 0} kkal`}
              </p>
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 2: DAILY HEALTHY & ECO HABITS */}
      {profTab === 'habits' && (
        <section className="bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                {isEn ? 'Daily Healthy & Earth-Kind Habits' : 'Checklist Kebiasaan Sehat & Ramah Bumi'}
              </h3>
              <p className="text-sm text-ink-soft mt-0.5">
                {isEn
                  ? 'Tap each habit as you go through your day. Automatically syncs with your ESG & Nutrition challenges!'
                  : 'Nyalakan kebiasaan baikmu hari ini. Otomatis terhubung dengan progres tantangan di halaman ESG & Gizi!'}
              </p>
            </div>
            <span className="font-mono text-lg font-bold text-matcha-ink tabular-nums">
              {doneHabits}/{habits.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {habits.map((h) => (
              <label
                key={h.id}
                className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border cursor-pointer transition-colors ${
                  h.done
                    ? 'bg-matcha-bg/55 border-matcha-border'
                    : 'bg-cream border-line hover:border-line-strong'
                }`}
              >
                <div>
                  <span className="text-sm font-semibold text-ink block">
                    {isEn ? h.labelEn : h.labelId}
                  </span>
                  <span className="text-xs text-ink-soft">{h.tag}</span>
                </div>
                <input
                  type="checkbox"
                  checked={h.done}
                  onChange={() => onToggleHabit?.(h.id)}
                  className="nutrio-switch"
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {/* SUB-TAB 3: NUTRITION QUIZ & PDF WORKBOOK (PRESERVED FROM PRD) */}
      {profTab === 'quiz_pdf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Kemenkes & Eco Quiz */}
          <section className="lg:col-span-7 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-4">
            {!quizSubmitted ? (
              (() => {
                const q = CURRICULUM_QUIZ_QUESTIONS[quizIdx];
                const picked = quizAnswers[q.id];
                const answered = picked !== undefined;
                const opts = isEn ? q.optionsEn : q.options;

                return (
                  <>
                    <div className="flex items-center justify-between text-xs text-ink-soft font-semibold">
                      <span className="text-lavender-ink">{isEn ? q.topicEn : q.topic}</span>
                      <span className="font-mono tabular-nums">
                        {quizIdx + 1} / {CURRICULUM_QUIZ_QUESTIONS.length}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-ink leading-snug">
                      {isEn ? q.questionEn : q.question}
                    </h3>
                    <div className="space-y-2">
                      {opts.map((opt, idx) => {
                        let cls = 'bg-cream border-line text-ink hover:border-line-strong';
                        if (answered && idx === q.answerIndex) {
                          cls = 'bg-matcha-bg border-matcha-border text-matcha-ink font-semibold';
                        } else if (answered && picked === idx && idx !== q.answerIndex) {
                          cls = 'bg-blush-bg border-blush-border text-blush-ink';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={answered}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className={`w-full text-left px-4 py-3 rounded-2xl border text-sm flex items-center justify-between gap-2 transition-colors ${cls}`}
                          >
                            <span>{opt}</span>
                            {answered && idx === q.answerIndex && <Check size={16} aria-hidden="true" />}
                            {answered && picked === idx && idx !== q.answerIndex && <X size={16} aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <p className="text-xs font-medium text-matcha-ink bg-matcha-bg/60 border border-matcha-border rounded-2xl px-4 py-3" role="status">
                        {isEn ? q.explanationEn : q.explanation}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        disabled={quizIdx === 0}
                        onClick={() => setQuizIdx((i) => Math.max(0, i - 1))}
                        className="px-4 py-2 rounded-xl bg-cream border border-line text-xs font-semibold text-ink disabled:opacity-40"
                      >
                        {isEn ? 'Back' : 'Sebelumnya'}
                      </button>
                      {quizIdx < CURRICULUM_QUIZ_QUESTIONS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setQuizIdx((i) => i + 1)}
                          className="px-4 py-2 rounded-xl bg-lavender-accent text-white text-xs font-semibold"
                        >
                          {isEn ? 'Next Question' : 'Lanjut'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setQuizSubmitted(true)}
                          className="px-4 py-2 rounded-xl bg-matcha-accent text-white text-xs font-semibold"
                        >
                          {isEn ? 'See My Score' : 'Lihat Skor'}
                        </button>
                      )}
                    </div>
                  </>
                );
              })()
            ) : (
              <div className="py-6 text-center space-y-3">
                <Award size={40} className="mx-auto text-matcha-accent" aria-hidden="true" />
                <div className="font-mono text-4xl font-bold text-matcha-ink tabular-nums">
                  {Math.round((quizScore / CURRICULUM_QUIZ_QUESTIONS.length) * 100)}%
                </div>
                <p className="text-sm text-ink-soft max-w-md mx-auto">
                  {quizScore >= 6
                    ? isEn
                      ? 'Awesome! You know Kemenkes 2026 & everyday Indonesia eco-nutrition super well.'
                      : 'Keren banget! Kamu sudah paham banget panduan gizi Kemenkes 2026 & kebiasaan ramah bumi.'
                    : isEn
                      ? 'Great warm-up! Keep practicing Isi Piringku and low-waste habits daily.'
                      : 'Awal yang bagus! Yuk terus praktikkan Isi Piringku dan kebiasaan tanpa sisa setiap hari.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizIdx(0);
                    setQuizSubmitted(false);
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-lavender-accent text-white text-sm font-semibold"
                >
                  {isEn ? 'Try Again' : 'Ulangi Kuis'}
                </button>
              </div>
            )}
          </section>

          {/* Compact PDF Curriculum Workbook Export */}
          <section className="lg:col-span-5 bg-lavender-bg/50 border border-lavender-border rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-lavender-ink">
              <Sparkles size={14} aria-hidden="true" />
              <span>{isEn ? 'Printable Guidebook' : 'Buku Saku Gizi Kemenkes 2026'}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink">
              {isEn ? 'Download PDF Nutrition Workbook' : 'Unduh Modul Kurikulum PDF'}
            </h3>
            <p className="text-sm text-ink-soft leading-relaxed">
              {isEn
                ? 'Save all 5 Kemenkes 2026 & Indonesia Eco-Nutrition modules (Isi Piringku, G4 G1 L5, TKPI, and zero-waste tips) as a clean A4 PDF.'
                : 'Simpan 5 ringkasan materi Gizi Seimbang Kemenkes 2026 (Isi Piringku, G4 G1 L5, TKPI, dan tips tanpa sisa) dalam format PDF A4 siap baca.'}
            </p>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-lavender-accent hover:bg-lavender-ink text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download size={16} aria-hidden="true" />
              <span>{isEn ? 'Download Full PDF Workbook' : 'Unduh Buku Saku PDF'}</span>
            </button>
            {pdfNotice && (
              <p className="text-xs font-semibold text-lavender-ink" role="status">
                {pdfNotice}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
