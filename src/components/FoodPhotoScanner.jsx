import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ImagePlus,
  Leaf,
  RefreshCw,
  Search,
  Sparkles,
  Utensils,
  Video,
  VideoOff,
} from 'lucide-react';
import {
  MEAL_SLOTS,
  calculateCalorieBreakdown,
  calculateFatSecretNutrition,
} from '../utils/fatSecretCalc';
import { calculateFriendlyEcoImpact } from '../data/esgRelatable';
import {
  SAMPLE_MEAL_PHOTOS,
  analyzeFoodPhotoWithServerAI,
  buildSamplePreviewResult,
} from '../utils/aiFoodAnalyzer';
import { NutriGradeBadge } from './NutrioMascot';

const PORTION_STEPS = [0.5, 1, 1.5, 2];

export default function FoodPhotoScanner({
  catalog = [],
  personalAKG,
  lang = 'id',
  onSaveMeal,
  onOpenEsgSwap,
}) {
  const isEn = lang === 'en';

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [userHint, setUserHint] = useState('');
  const [liveCamOpen, setLiveCamOpen] = useState(false);
  const [camError, setCamError] = useState('');

  const [photoUrl, setPhotoUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [notFoodMsg, setNotFoodMsg] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [activeDish, setActiveDish] = useState(null);
  const [components, setComponents] = useState([]);
  const [disabledComponents, setDisabledComponents] = useState({});
  const [portion, setPortion] = useState(1);
  const [mealSlot, setMealSlot] = useState('makan_siang');
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setLiveCamOpen(false);
  };

  useEffect(() => stopCameraStream, []);

  const runServerAiScan = async (dataUrl, mimeType = 'image/jpeg', hintOverride = null) => {
    setPhotoUrl(dataUrl);
    setIsScanning(true);
    setScanError('');
    setNotFoodMsg('');
    setSavedNotice('');
    setShowPicker(false);
    setPortion(1);
    setDisabledComponents({});

    try {
      const res = await analyzeFoodPhotoWithServerAI({
        imageDataUrl: dataUrl,
        mimeType,
        userHint: hintOverride ?? userHint,
        catalog,
        lang,
      });

      if (res.isFoodDetected === false) {
        setScanResult(null);
        setActiveDish(null);
        setComponents([]);
        setNotFoodMsg(res.notFoodReason);
        return;
      }

      setScanResult(res);
      setActiveDish(res.primaryDish);
      setComponents(res.components || []);
    } catch (err) {
      setScanResult(null);
      setActiveDish(null);
      setComponents([]);
      setScanError(
        err?.message ||
          (isEn
            ? 'AI photo scan failed. You can retry or pick manually below.'
            : 'Gagal memindai foto dengan AI. Silakan coba lagi atau pilih manual di bawah.')
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoadSample = (sample) => {
    setPhotoUrl(sample.dataUrl);
    setScanError('');
    setNotFoodMsg('');
    setSavedNotice('');
    setShowPicker(false);
    setPortion(1);
    setDisabledComponents({});

    const preview = buildSamplePreviewResult(sample.id, catalog, lang);
    if (preview) {
      setScanResult(preview);
      setActiveDish(preview.primaryDish);
      setComponents(preview.components || []);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        runServerAiScan(reader.result, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const toggleLiveCam = async () => {
    setCamError('');
    if (liveCamOpen) {
      stopCameraStream();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError(
        isEn
          ? 'Live camera is unavailable in this browser. Use Camera or Gallery upload instead.'
          : 'Kamera langsung tidak tersedia di peramban ini. Gunakan tombol Kamera atau Galeri.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCamOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCamError(
        isEn
          ? 'Camera access was denied. Upload a photo from Gallery instead.'
          : 'Akses kamera ditolak. Kamu tetap bisa unggah foto dari Galeri.'
      );
    }
  };

  const captureFromLiveCam = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCameraStream();
    runServerAiScan(dataUrl, 'image/jpeg');
  };

  const pickerResults = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return catalog.slice(0, 14);
    return catalog.filter((d) =>
      `${d.name} ${d.nameEn || ''} ${d.tkpiCode} ${d.region || ''} ${(d.keywords || []).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [catalog, pickerSearch]);

  // Dynamic dish nutrition combining toggled components & portion multiplier
  const computedOutput = useMemo(() => {
    if (!activeDish) return null;

    const enabledComps = components.filter((_, idx) => !disabledComponents[idx]);
    let effectiveDish = activeDish;

    if (components.length > 0 && enabledComps.length > 0 && enabledComps.length < components.length) {
      const sumGrams = enabledComps.reduce((s, c) => s + Number(c.grams || 0), 0);
      const sumKcal = enabledComps.reduce((s, c) => s + Number(c.caloriesKcal || 0), 0);
      const sumCarbs = enabledComps.reduce((s, c) => s + Number(c.carbsG || 0), 0);
      const sumProt = enabledComps.reduce((s, c) => s + Number(c.proteinG || 0), 0);
      const sumFat = enabledComps.reduce((s, c) => s + Number(c.fatG || 0), 0);
      const ratio = sumGrams / Math.max(1, activeDish.servingGrams || sumGrams);

      effectiveDish = {
        ...activeDish,
        servingGrams: Math.max(20, Math.round(sumGrams)),
        caloriesKcal: Math.round(sumKcal),
        carbsG: Number(sumCarbs.toFixed(1)),
        proteinG: Number(sumProt.toFixed(1)),
        fatG: Number(sumFat.toFixed(1)),
        fiberG: Number(((activeDish.fiberG || 0) * ratio).toFixed(1)),
        sugarG: Number(((activeDish.sugarG || 0) * ratio).toFixed(1)),
        sodiumMg: Math.round((activeDish.sodiumMg || 0) * ratio),
        co2eKg: Number(((activeDish.co2eKg || 0.5) * ratio).toFixed(2)),
      };
    }

    const facts = calculateFatSecretNutrition(effectiveDish, {
      servings: portion,
      akgTarget: personalAKG,
      lang,
    });
    const eco = calculateFriendlyEcoImpact(effectiveDish, { servings: portion }, lang);
    const breakdown = calculateCalorieBreakdown(facts.fatG, facts.carbsG, facts.proteinG);

    return { effectiveDish, facts, eco, breakdown };
  }, [activeDish, components, disabledComponents, portion, personalAKG, lang]);

  const handleSave = () => {
    if (!computedOutput || !onSaveMeal) return;
    onSaveMeal({
      food: computedOutput.effectiveDish,
      facts: computedOutput.facts,
      mealSlot,
      earthScore: computedOutput.eco.earthScore,
      photoUrl,
    });
    setSavedNotice(
      isEn ? 'Scanned meal saved to your diary!' : 'Hasil pindai berhasil dicatat ke Buku Harian!'
    );
    setTimeout(() => setSavedNotice(''), 3200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Capture & Upload Workspace */}
      <section
        className="lg:col-span-5 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-4"
        aria-labelledby="scanner-heading"
      >
        <div>
          <p className="text-xs font-semibold text-lavender-ink flex items-center gap-1.5">
            <Sparkles size={13} aria-hidden="true" />
            <span>{isEn ? 'Nutrio AI Vision · Multi-Item Plate Analysis' : 'Nutrio AI Vision · Deteksi Komponen Piring'}</span>
          </p>
          <h2 id="scanner-heading" className="font-display text-2xl font-bold text-ink mt-1">
            {isEn ? 'Scan Your Food Photo' : 'Pindai Foto Makananmu'}
          </h2>
          <p className="text-sm text-ink-soft mt-1">
            {isEn
              ? 'Upload any Indonesian meal photo. AI identifies each item on the plate and calculates FatSecret & TKPI calories accurately.'
              : 'Unggah foto makanan atau minumanmu. AI akan mengenali setiap lauk & sayur di piring lalu menghitung kalori standar FatSecret & TKPI.'}
          </p>
        </div>

        {/* Hidden Native File Inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={handleFileChange}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileChange}
        />

        {/* Pastel Upload Frame / Live Preview */}
        {liveCamOpen ? (
          <div className="relative rounded-2xl overflow-hidden border border-line bg-ink">
            <video ref={videoRef} playsInline muted className="w-full h-64 object-cover" />
            <div className="p-3 bg-surface/95 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={stopCameraStream}
                className="min-h-[42px] px-3.5 rounded-xl bg-blush-bg text-blush-ink text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <VideoOff size={15} aria-hidden="true" />
                <span>{isEn ? 'Stop' : 'Tutup Kamera'}</span>
              </button>
              <button
                type="button"
                onClick={captureFromLiveCam}
                className="min-h-[42px] px-4 rounded-xl bg-matcha-accent text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Camera size={15} aria-hidden="true" />
                <span>{isEn ? 'Capture & Scan' : 'Jepret & Pindai'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-lavender-border bg-lavender-bg/40 p-5 text-center space-y-3">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={isEn ? 'Uploaded meal preview' : 'Pratinjau foto makanan'}
                className="w-40 h-40 mx-auto rounded-2xl object-cover border border-line bg-surface"
              />
            ) : (
              <div className="w-14 h-14 mx-auto rounded-2xl bg-surface border border-lavender-border text-lavender-accent flex items-center justify-center">
                <Camera size={26} aria-hidden="true" />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-matcha-accent hover:bg-matcha-ink text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Camera size={16} aria-hidden="true" />
                <span>{isEn ? 'Take Photo' : 'Ambil Foto'}</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-surface hover:bg-oat text-ink border border-line text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <ImagePlus size={16} aria-hidden="true" />
                <span>{isEn ? 'Upload Photo' : 'Pilih Galeri'}</span>
              </button>
              <button
                type="button"
                onClick={toggleLiveCam}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-lavender-bg hover:bg-lavender-border/60 text-lavender-ink text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Video size={15} aria-hidden="true" />
                <span>{isEn ? 'Live Cam' : 'Kamera Langsung'}</span>
              </button>
            </div>
          </div>
        )}

        {camError && (
          <p className="text-xs font-medium text-blush-ink bg-blush-bg border border-blush-border rounded-xl px-3.5 py-2.5" role="alert">
            {camError}
          </p>
        )}

        {/* Helpful Context Hint (improves AI accuracy for Indonesian sauces/drinks!) */}
        <div>
          <label htmlFor="food-hint-input" className="text-xs font-semibold text-ink block mb-1.5">
            {isEn ? 'Optional note for sharper accuracy' : 'Catatan opsional biar AI makin tepat'}
          </label>
          <div className="flex items-center gap-2 px-3.5 min-h-[44px] rounded-2xl bg-cream border border-line focus-within:border-lavender-accent">
            <Utensils size={15} className="text-ink-soft shrink-0" aria-hidden="true" />
            <input
              id="food-hint-input"
              type="text"
              value={userHint}
              onChange={(e) => setUserHint(e.target.value)}
              placeholder={
                isEn
                  ? 'e.g. Nasi warteg, ayam goreng, sayur bayam, less sugar'
                  : 'misal: nasi setengah, ayam goreng, sambal ijo, less sugar'
              }
              className="w-full bg-transparent text-sm text-ink placeholder:text-ink-soft/75 outline-none"
            />
          </div>
        </div>

        {/* Instant Verified Nusantara Samples */}
        <div className="pt-2 border-t border-line">
          <p className="text-xs font-semibold text-ink-soft mb-2.5">
            {isEn ? 'Or try a verified Indonesian meal example:' : 'Atau coba contoh hasil pindai menu Nusantara:'}
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
            {SAMPLE_MEAL_PHOTOS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample)}
                className={`p-2 rounded-2xl border text-center transition-colors flex flex-col items-center gap-1.5 ${
                  photoUrl === sample.dataUrl
                    ? 'bg-matcha-bg border-matcha-border text-matcha-ink'
                    : 'bg-cream border-line text-ink hover:border-line-strong'
                }`}
              >
                <img
                  src={sample.dataUrl}
                  alt={isEn ? sample.labelEn : sample.labelId}
                  width={48}
                  height={48}
                  className="rounded-xl"
                />
                <span className="text-[11px] font-semibold leading-tight line-clamp-2">
                  {isEn ? sample.labelEn : sample.labelId}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Right: AI Analysis Result & Interactive Plate Breakdown */}
      <section className="lg:col-span-7 space-y-4" aria-live="polite">
        {isScanning && (
          <div className="bg-surface border border-line rounded-3xl p-8 text-center space-y-3">
            <RefreshCw size={28} className="mx-auto text-lavender-accent animate-spin" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-ink">
              {isEn ? 'Reading every item on your plate...' : 'Sedang mengenali setiap lauk & sayur di piringmu...'}
            </h3>
            <p className="text-sm text-ink-soft max-w-md mx-auto">
              {isEn
                ? 'Calculating FatSecret & TKPI calories, grams, sugar/salt/fat limits, and earth-friendly tips.'
                : 'Menghitung estimasi gram, kalori FatSecret & TKPI, batas G4 G1 L5, dan tips ramah bumi.'}
            </p>
          </div>
        )}

        {!isScanning && notFoodMsg && (
          <div className="bg-butter-bg border border-butter-border rounded-3xl p-6 space-y-3" role="status">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-butter-ink shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold text-butter-ink">
                  {isEn ? 'Hmm, no food detected yet' : 'Hmm, belum terlihat makanan di foto ini'}
                </h3>
                <p className="text-sm text-butter-ink/90 mt-1">{notFoodMsg}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="px-4 py-2 rounded-xl bg-surface text-xs font-semibold text-ink border border-line hover:bg-cream"
            >
              {isEn ? 'Pick from Food List instead' : 'Pilih Manual dari Daftar Makanan'}
            </button>
          </div>
        )}

        {!isScanning && scanError && (
          <div className="bg-blush-bg border border-blush-border rounded-3xl p-6 space-y-3" role="alert">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-blush-ink shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-bold text-blush-ink">
                  {isEn ? 'Could not analyze photo' : 'Foto belum berhasil dipindai'}
                </h3>
                <p className="text-sm text-blush-ink/90 mt-1">{scanError}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => runServerAiScan(photoUrl, 'image/jpeg')}
                  className="px-4 py-2 rounded-xl bg-blush-accent text-white text-xs font-semibold"
                >
                  {isEn ? 'Retry AI Scan' : 'Coba Pindai Lagi'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="px-4 py-2 rounded-xl bg-surface text-xs font-semibold text-ink border border-line"
              >
                {isEn ? 'Choose dish manually' : 'Pilih Menu Manual'}
              </button>
            </div>
          </div>
        )}

        {!isScanning && !computedOutput && !scanError && !notFoodMsg && (
          <div className="bg-surface border border-line rounded-3xl p-8 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-matcha-bg text-matcha-accent flex items-center justify-center text-3xl">
              🍱
            </div>
            <h3 className="font-display text-xl font-bold text-ink">
              {isEn ? 'Ready to inspect your plate!' : 'Siap membaca isi piringmu!'}
            </h3>
            <p className="text-sm text-ink-soft max-w-md mx-auto">
              {isEn
                ? 'Snap a photo of your lunch, warteg plate, or iced coffee — or click any sample dish on the left to see how the FatSecret & TKPI breakdown works.'
                : 'Ambil foto makan siang, sepiring nasi warteg, atau es kopi kekinian — atau ketuk salah satu contoh di samping untuk melihat rincian gizi ala FatSecret & TKPI.'}
            </p>
          </div>
        )}

        {/* Populated AI Result Card */}
        {!isScanning && computedOutput && scanResult && (
          <div className="bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-5">
            {/* Dish Title & Confidence */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft font-medium">
                  <span className="text-lavender-ink font-semibold">
                    {scanResult.engine === 'gemini-vision'
                      ? isEn ? `Gemini AI · ${scanResult.confidence}% match` : `Gemini AI · ${scanResult.confidence}% akurat`
                      : isEn ? 'Verified FatSecret & TKPI Example' : 'Contoh Terverifikasi FatSecret & TKPI'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{computedOutput.facts.grams} g</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-ink mt-1">
                  {computedOutput.effectiveDish.emoji}{' '}
                  {isEn
                    ? computedOutput.effectiveDish.nameEn || computedOutput.effectiveDish.name
                    : computedOutput.effectiveDish.name}
                </h3>
                <p className="text-sm text-ink-soft mt-0.5">
                  {isEn
                    ? computedOutput.effectiveDish.subtitleEn || computedOutput.effectiveDish.subtitle
                    : computedOutput.effectiveDish.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <NutriGradeBadge grade={computedOutput.facts.nutriLevel.grade} />
                <button
                  type="button"
                  onClick={() => setShowPicker((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-cream border border-line text-xs font-semibold text-ink hover:bg-oat"
                >
                  {isEn ? 'Change Dish' : 'Ganti Menu'}
                </button>
              </div>
            </div>

            {/* Optional Manual Override Picker */}
            {showPicker && (
              <div className="rounded-2xl bg-cream border border-line p-3.5 space-y-2.5">
                <label className="flex items-center gap-2 px-3 min-h-[40px] rounded-xl bg-surface border border-line">
                  <Search size={14} className="text-ink-soft" aria-hidden="true" />
                  <input
                    type="search"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder={isEn ? 'Search Indonesian catalog...' : 'Cari menu dari Daftar Makanan...'}
                    className="w-full bg-transparent text-xs text-ink outline-none"
                  />
                </label>
                <div className="max-h-44 overflow-y-auto divide-y divide-line">
                  {pickerResults.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveDish(d);
                        setComponents([]);
                        setDisabledComponents({});
                        setShowPicker(false);
                      }}
                      className="w-full py-2 px-2 text-left text-xs flex items-center justify-between hover:bg-oat/60 rounded-lg"
                    >
                      <span className="font-semibold text-ink">
                        {d.emoji} {isEn ? d.nameEn || d.name : d.name}
                      </span>
                      <span className="font-mono text-ink-soft tabular-nums">{d.caloriesKcal} kkal</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Multi-Component Plate Breakdown (Users can toggle items on/off!) */}
            {components.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-ink">
                    {isEn ? 'Detected Items on Plate (tap to toggle)' : 'Komponen Terdeteksi di Piring (ketuk untuk sesuaikan)'}
                  </h4>
                  <span className="text-[11px] text-ink-soft">
                    {components.length - Object.values(disabledComponents).filter(Boolean).length}/{components.length}{' '}
                    {isEn ? 'included' : 'dipakai'}
                  </span>
                </div>
                <div className="divide-y divide-line rounded-2xl border border-line bg-cream overflow-hidden">
                  {components.map((comp, idx) => {
                    const isOff = Boolean(disabledComponents[idx]);
                    return (
                      <label
                        key={`${comp.nameId}-${idx}`}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs cursor-pointer transition-opacity ${
                          isOff ? 'opacity-45' : ''
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={!isOff}
                            onChange={() =>
                              setDisabledComponents((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="w-4 h-4 accent-matcha-accent rounded"
                          />
                          <span className="font-semibold text-ink truncate">
                            {isEn ? comp.nameEn || comp.nameId : comp.nameId}
                          </span>
                          <span className="text-ink-soft font-mono tabular-nums shrink-0">
                            ~{Math.round(comp.grams * portion)}g
                          </span>
                        </span>
                        <span className="font-mono font-bold text-ink tabular-nums shrink-0">
                          {Math.round(comp.caloriesKcal * portion)} kkal
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Portion Multiplier + FatSecret Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
              <span className="text-xs font-semibold text-ink">
                {isEn ? 'Portion Multiplier' : 'Sesuaikan Porsi'} ({computedOutput.facts.grams} g)
              </span>
              <div className="flex items-center gap-1 bg-oat p-1 rounded-xl" role="group" aria-label={isEn ? 'Portion multiplier' : 'Pengali porsi'}>
                {PORTION_STEPS.map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setPortion(step)}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                      portion === step ? 'bg-surface text-matcha-ink shadow-xs' : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    {step}×
                  </button>
                ))}
              </div>
            </div>

            {/* FatSecret Calorie & Macro Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-2xl bg-peach-bg/70 p-3">
                <span className="text-[11px] font-semibold text-peach-ink block">Energi</span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {computedOutput.facts.caloriesKcal}
                </strong>
                <span className="text-[11px] text-ink-soft block">
                  kkal ({computedOutput.facts.akgPct.calories}% AKG)
                </span>
              </div>
              <div className="rounded-2xl bg-butter-bg/75 p-3">
                <span className="text-[11px] font-semibold text-butter-ink block">
                  {isEn ? 'Carbs' : 'Karbo'} ({computedOutput.breakdown.carbsPct}%)
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {computedOutput.facts.carbsG}g
                </strong>
                <span className="text-[11px] text-ink-soft block">
                  {isEn ? 'Sugar' : 'Gula'} {computedOutput.facts.sugarG}g
                </span>
              </div>
              <div className="rounded-2xl bg-matcha-bg/75 p-3">
                <span className="text-[11px] font-semibold text-matcha-ink block">
                  Protein ({computedOutput.breakdown.proteinPct}%)
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {computedOutput.facts.proteinG}g
                </strong>
                <span className="text-[11px] text-ink-soft block">
                  {isEn ? 'Fiber' : 'Serat'} {computedOutput.facts.fiberG}g
                </span>
              </div>
              <div className="rounded-2xl bg-lavender-bg/75 p-3">
                <span className="text-[11px] font-semibold text-lavender-ink block">
                  {isEn ? 'Fat' : 'Lemak'} ({computedOutput.breakdown.fatPct}%)
                </span>
                <strong className="font-mono text-xl font-bold text-ink tabular-nums">
                  {computedOutput.facts.fatG}g
                </strong>
                <span className="text-[11px] text-ink-soft block">
                  Na {computedOutput.facts.sodiumMg}mg
                </span>
              </div>
            </div>

            {/* Friendly Eco + Nutrition Tip */}
            <div className="rounded-2xl bg-matcha-bg/55 border border-matcha-border p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-matcha-ink">
                <span className="inline-flex items-center gap-1.5">
                  <Leaf size={14} aria-hidden="true" />
                  {computedOutput.eco.friendlyBadge.label} · {computedOutput.facts.co2eKg} kg CO₂e
                </span>
                {onOpenEsgSwap && (
                  <button
                    type="button"
                    onClick={() => onOpenEsgSwap(computedOutput.effectiveDish)}
                    className="underline font-semibold"
                  >
                    {isEn ? 'See Eco Swap' : 'Coba Tukar Hijau'}
                  </button>
                )}
              </div>
              <p className="text-xs text-ink-soft leading-relaxed">
                {scanResult.suggestedSwap ||
                  (isEn
                    ? computedOutput.effectiveDish.recommendationEn
                    : computedOutput.effectiveDish.recommendation)}
              </p>
            </div>

            {/* Meal Slot + Save Action */}
            <div className="pt-2 border-t border-line space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="group" aria-label={isEn ? 'Meal time' : 'Waktu makan'}>
                {MEAL_SLOTS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setMealSlot(slot.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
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
                onClick={handleSave}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-matcha-accent hover:bg-matcha-ink text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Check size={16} aria-hidden="true" />
                <span>
                  {isEn
                    ? `Save ${computedOutput.facts.caloriesKcal} kcal to Diary`
                    : `Simpan ${computedOutput.facts.caloriesKcal} kkal ke Buku Harian`}
                </span>
              </button>

              {savedNotice && (
                <p className="text-xs font-semibold text-matcha-ink text-center" role="status">
                  {savedNotice}
                </p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
