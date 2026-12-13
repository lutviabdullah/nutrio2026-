import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Aperture,
  Barcode,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  Leaf,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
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
  QUICK_ADD_COMPONENTS,
  SCAN_CONTEXT_OPTIONS,
  aggregateActiveComponents,
  reconcileComponentNutrition,
} from '../utils/nutritionScanEngine';
import {
  SAMPLE_MEAL_PHOTOS,
  analyzeFoodPhotoWithServerAI,
  buildManualLookupResult,
  buildSamplePreviewResult,
} from '../utils/aiFoodAnalyzer';
import { NutriGradeBadge, PiriCompanion } from './NutrioMascot';

const PORTION_STEPS = [0.5, 1, 1.5, 2];

const BARCODE_PRESETS = [
  { code: '8992761134019', label: 'Gado-Gado' },
  { code: '8997009112340', label: 'Nasi Goreng' },
  { code: '8998866200315', label: 'Kopi Susu' },
];

export default function FoodPhotoScanner({
  catalog = [],
  personalAKG,
  lang = 'id',
  onSaveMeal,
  onOpenEsgSwap,
}) {
  const isEn = lang === 'en';
  const hintInputId = useId();
  const manualInputId = useId();
  const pickerInputId = useId();

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [scanMode, setScanMode] = useState('auto');
  const [cookingStyle, setCookingStyle] = useState('auto');
  const [portionSize, setPortionSize] = useState('auto');
  const [sweetness, setSweetness] = useState('auto');
  const [userHint, setUserHint] = useState('');
  const [manualQuery, setManualQuery] = useState('');

  const [liveCamOpen, setLiveCamOpen] = useState(false);
  const [camError, setCamError] = useState('');

  const [photoUrl, setPhotoUrl] = useState('');
  const [lastMimeType, setLastMimeType] = useState('image/jpeg');
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [notFoodMsg, setNotFoodMsg] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [activeDish, setActiveDish] = useState(null);
  const [components, setComponents] = useState([]);
  const [portion, setPortion] = useState(1);
  const [mealSlot, setMealSlot] = useState('makan_siang');
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [piriTipIndex, setPiriTipIndex] = useState(0);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setLiveCamOpen(false);
  };

  useEffect(() => stopCameraStream, []);

  const hydrateDraftState = (res) => {
    setScanResult(res);
    setActiveDish(res.primaryDish);
    setComponents(
      (res.components || []).map((c, idx) =>
        reconcileComponentNutrition(
          { ...c, baseGrams: c.baseGrams || c.grams, checked: c.checked !== false },
          idx
        )
      )
    );
  };

  const runServerAiScan = async (dataUrl, mimeType = 'image/jpeg', hintOverride = null) => {
    setPhotoUrl(dataUrl);
    setLastMimeType(mimeType);
    setIsScanning(true);
    setScanError('');
    setNotFoodMsg('');
    setSavedNotice('');
    setShowPicker(false);
    setPortion(1);

    try {
      const res = await analyzeFoodPhotoWithServerAI({
        imageDataUrl: dataUrl,
        mimeType,
        userHint: hintOverride ?? userHint,
        scanMode,
        cookingStyle,
        portionSize,
        sweetness,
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

      hydrateDraftState(res);
    } catch (err) {
      setScanResult(null);
      setActiveDish(null);
      setComponents([]);
      setScanError(
        err?.message ||
          (isEn
            ? 'AI photo scan failed. You can retry, test a sample, or look up a dish manually below.'
            : 'Gagal memindai foto dengan AI. Coba lagi, pilih contoh Nusantara, atau cari menu/kode batang di bawah.')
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

    const preview = buildSamplePreviewResult(sample.id, catalog, lang);
    if (preview) {
      hydrateDraftState(preview);
    }
  };

  const handleManualLookup = (e, overrideQuery = null) => {
    if (e) e.preventDefault();
    const q = (overrideQuery ?? manualQuery).trim();
    if (!q) return;
    if (overrideQuery) setManualQuery(overrideQuery);
    setPhotoUrl('');
    setScanError('');
    setNotFoodMsg('');
    setSavedNotice('');
    setShowPicker(false);
    setPortion(1);

    const res = buildManualLookupResult(q, catalog, lang);
    hydrateDraftState(res);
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
          : 'Kamera langsung tidak tersedia di peramban ini. Gunakan tombol Ambil Foto atau Pilih Galeri.'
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
    canvas.width = video.videoWidth || 1024;
    canvas.height = video.videoHeight || 768;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCameraStream();
    runServerAiScan(dataUrl, 'image/jpeg');
  };

  const handleToggleComponent = (idx) => {
    setComponents((prev) =>
      prev.map((comp, i) => (i === idx ? { ...comp, checked: comp.checked === false } : comp))
    );
  };

  const handleAdjustComponentGrams = (idx, delta) => {
    setComponents((prev) =>
      prev.map((comp, i) => {
        if (i !== idx) return comp;
        const nextGrams = Math.max(5, Math.min(1500, Math.round((comp.grams || 50) + delta)));
        return { ...comp, grams: nextGrams, checked: true };
      })
    );
  };

  const handleQuickAddComponent = (template) => {
    const normalized = reconcileComponentNutrition(
      {
        ...template,
        id: `${template.id}-${Date.now().toString(36)}`,
        checked: true,
      },
      components.length
    );
    setComponents((prev) => [...prev, normalized]);
    setSavedNotice('');
  };

  const handleSelectAlternative = (alt) => {
    if (alt.catalogId) {
      const found = catalog.find((d) => d.id === alt.catalogId);
      if (found) {
        const swapped = buildSamplePreviewResult(found.id, catalog, lang);
        hydrateDraftState(swapped);
        return;
      }
    }
    if (activeDish) {
      setActiveDish((prev) => ({
        ...prev,
        name: alt.nameId || prev.name,
        nameEn: alt.nameEn || alt.nameId || prev.nameEn,
      }));
    }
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

  const computedOutput = useMemo(() => {
    if (!activeDish) return null;

    const aggregated = aggregateActiveComponents(activeDish, components, portion);
    const facts = calculateFatSecretNutrition(aggregated.effectiveDish, {
      servings: portion,
      akgTarget: personalAKG,
      lang,
    });
    const eco = calculateFriendlyEcoImpact(aggregated.effectiveDish, { servings: portion }, lang);
    const breakdown = calculateCalorieBreakdown(facts.fatG, facts.carbsG, facts.proteinG);

    return {
      activeCount: aggregated.activeCount,
      atwaterExpectedKcal: aggregated.atwaterExpectedKcal,
      isAtwaterAligned: aggregated.isAtwaterAligned,
      effectiveDish: aggregated.effectiveDish,
      facts,
      eco,
      breakdown,
    };
  }, [activeDish, components, portion, personalAKG, lang]);

  const handleSave = () => {
    if (!computedOutput || computedOutput.activeCount === 0 || !onSaveMeal) return;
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
    window.setTimeout(() => setSavedNotice(''), 3200);
  };

  const scannerTips = useMemo(
    () =>
      isEn
        ? [
            'Tip: Pick "Cooking & Sugar" calibration before scanning fried dishes or iced drinks for sharper fat & sugar estimates.',
            'Switch to "Nutrition Label" mode to read BPOM Informasi Nilai Gizi tables per serving accurately.',
            'Missed a side like sambal, crackers, or iced tea? Tap "+ Add Item" or adjust grams with -15g / +15g.',
          ]
        : [
            'Tips: Pilih kalibrasi cara masak & tingkat gula sebelum memindai gorengan atau kopi susu agar estimasi makin tepat.',
            'Gunakan mode "Label Gizi BPOM" untuk membaca tabel Informasi Nilai Gizi kemasan per takaran saji.',
            'Ada lauk atau kuah tersembunyi? Ketuk "+ Tambah Komponen" atau ubah gram tiap item dengan -15g / +15g.',
          ],
    [isEn]
  );

  const piriMood = isScanning
    ? 'scanning'
    : computedOutput?.facts?.nutriLevel?.grade === 'D'
      ? 'nudge'
      : 'happy';

  const engineBadgeText = useMemo(() => {
    if (!scanResult) return '';
    if (scanResult.engine === 'gemini-interactions') {
      return isEn
        ? `Gemini 4 · High-Res · ${scanResult.confidence}%`
        : `Gemini 4 · High-Res · ${scanResult.confidence}%`;
    }
    if (scanResult.engine === 'barcode-tkpi') {
      return isEn ? `Barcode TKPI · ${scanResult.confidence}%` : `Kode Batang TKPI · ${scanResult.confidence}%`;
    }
    if (scanResult.engine === 'catalog-lookup') {
      return isEn ? `TKPI Catalog · ${scanResult.confidence}%` : `Katalog TKPI · ${scanResult.confidence}%`;
    }
    return isEn ? 'Verified FatSecret & TKPI Example' : 'Contoh Terverifikasi FatSecret & TKPI';
  }, [scanResult, isEn]);

  return (
    <div className="space-y-5">
      <PiriCompanion
        mood={piriMood}
        message={
          isScanning
            ? isEn
              ? 'Piri is inspecting every portion, sauce, and TKPI benchmark in high resolution...'
              : 'Piri sedang membaca setiap porsi, kuah, dan acuan TKPI beresolusi tinggi...'
            : scannerTips[piriTipIndex % scannerTips.length]
        }
        onTap={() => setPiriTipIndex((i) => i + 1)}
        tapHint={isEn ? 'Next tip' : 'Tips lain'}
        badgeLabel={isEn ? 'Piri · Precision Scanner' : 'Piri · Asisten Pindai'}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Capture, Calibration & Manual Barcode Lookup */}
        <section
          className="lg:col-span-5 bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-4"
          aria-labelledby="scanner-heading"
        >
          <div>
            <p className="text-xs font-semibold text-lavender-ink flex items-center gap-1.5">
              <Sparkles size={13} aria-hidden="true" />
              <span>
                {isEn
                  ? 'Gemini 4 Vision · High-Res TKPI Calibration'
                  : 'Gemini 4 Vision · Kalibrasi TKPI Presisi'}
              </span>
            </p>
            <h2 id="scanner-heading" className="font-display text-2xl font-bold text-ink mt-1">
              {isEn ? 'Scan Meal or Label' : 'Pindai Makanan atau Label'}
            </h2>
            <p className="text-sm text-ink-soft mt-1">
              {isEn
                ? 'Snap a plate, drink, or BPOM Nutrition Facts label. Adjust gram weights & sides after scanning.'
                : 'Foto piring, gelas minuman, atau tabel Informasi Nilai Gizi BPOM. Berat gram tiap lauk dapat langsung disempurnakan.'}
            </p>
          </div>

          {/* Scan Mode Selector Pills (Auto / Plate / BPOM Label OCR) */}
          <div role="group" aria-label={isEn ? 'Scan mode' : 'Mode pindai'} className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-oat">
            {SCAN_CONTEXT_OPTIONS.scanModes.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={scanMode === m.id}
                onClick={() => setScanMode(m.id)}
                className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  scanMode === m.id
                    ? 'bg-surface text-matcha-ink shadow-2xs border border-matcha-border'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {isEn ? m.labelEn : m.labelId}
              </button>
            ))}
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

          {/* Camera Viewfinder with Reticle OR Upload Workspace */}
          {liveCamOpen ? (
            <div className="relative rounded-2xl overflow-hidden border border-line bg-ink">
              <video ref={videoRef} playsInline muted className="w-full aspect-[4/3] object-cover" />
              <div className="absolute inset-4 bottom-16 border-2 border-dashed border-matcha-border/90 rounded-2xl pointer-events-none flex flex-col items-center justify-between p-2.5">
                <span className="px-2.5 py-1 rounded-full bg-ink/75 text-white text-[11px] font-semibold">
                  {scanMode === 'label'
                    ? isEn
                      ? 'Align nutrition facts table inside box'
                      : 'Paskan tabel Informasi Nilai Gizi di kotak'
                    : isEn
                      ? 'Frame full plate or cup cleanly'
                      : 'Paskan seluruh piring atau gelas di bingkai'}
                </span>
                <Aperture size={22} className="text-white/80" aria-hidden="true" />
              </div>
              <div className="p-3 bg-surface/95 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={stopCameraStream}
                  className="min-h-[44px] px-3.5 rounded-xl bg-blush-bg text-blush-ink text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <VideoOff size={15} aria-hidden="true" />
                  <span>{isEn ? 'Stop' : 'Tutup Kamera'}</span>
                </button>
                <button
                  type="button"
                  onClick={captureFromLiveCam}
                  className="min-h-[44px] px-4 rounded-xl bg-matcha-accent text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Camera size={15} aria-hidden="true" />
                  <span>{isEn ? 'Capture & Scan' : 'Jepret & Pindai'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-lavender-border bg-lavender-bg/40 p-4 sm:p-5 text-center space-y-3">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={isEn ? 'Uploaded meal preview' : 'Pratinjau foto makanan'}
                  className="w-40 h-40 mx-auto rounded-2xl object-cover border border-line bg-surface"
                />
              ) : (
                <div className="w-14 h-14 mx-auto rounded-2xl bg-surface border border-lavender-border text-lavender-accent flex items-center justify-center">
                  <Aperture size={26} aria-hidden="true" />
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

          {scanResult?.imageQuality?.isLowRes && (
            <p className="text-xs font-medium text-butter-ink bg-butter-bg border border-butter-border rounded-xl px-3.5 py-2.5" role="status">
              {isEn
                ? 'Photo resolution looks small — check component gram weights below for best accuracy.'
                : 'Resolusi foto cukup kecil — periksa kembali berat gram tiap komponen di hasil analisis.'}
            </p>
          )}

          {/* Optional Context Hint (>= 16px font to prevent iOS zoom) */}
          <div>
            <label htmlFor={hintInputId} className="text-xs font-semibold text-ink block mb-1.5">
              {isEn ? 'Optional context for sharper AI reading' : 'Catatan opsional biar AI makin presisi'}
            </label>
            <div className="flex items-center gap-2 px-3.5 min-h-[46px] rounded-2xl bg-cream border border-line focus-within:border-lavender-accent">
              <Utensils size={15} className="text-ink-soft shrink-0" aria-hidden="true" />
              <input
                id={hintInputId}
                type="text"
                value={userHint}
                onChange={(e) => setUserHint(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g. half rice, grilled chicken, less sugar'
                    : 'misal: nasi setengah, ayam goreng, less sugar'
                }
                className="w-full bg-transparent text-base sm:text-sm text-ink placeholder:text-ink-soft/75 outline-none"
              />
            </div>
          </div>

          {/* Progressive Disclosure Accuracy Calibration Drawer (<details>) */}
          <details className="rounded-2xl border border-line bg-cream/70 p-3.5">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal size={14} className="text-matcha-accent" aria-hidden="true" />
                {isEn
                  ? 'Accuracy Calibration (Cooking Oil, Portion, Sugar)'
                  : 'Kalibrasi Akurasi (Cara Masak, Porsi, Gula)'}
              </span>
              <ChevronDown size={15} className="text-ink-soft shrink-0" aria-hidden="true" />
            </summary>

            <div className="mt-3 pt-3 border-t border-line space-y-3">
              <div>
                <p className="text-[11px] font-bold text-ink-soft mb-1.5">
                  {isEn ? 'Cooking style / oil' : 'Cara masak / minyak'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCAN_CONTEXT_OPTIONS.cookingStyles.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={cookingStyle === opt.id}
                      onClick={() => setCookingStyle(opt.id)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors ${
                        cookingStyle === opt.id
                          ? 'bg-matcha-bg text-matcha-ink border-matcha-border'
                          : 'bg-surface text-ink-soft border-line'
                      }`}
                    >
                      {isEn ? opt.labelEn : opt.labelId}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-ink-soft mb-1.5">
                  {isEn ? 'Plate portion reference' : 'Ukuran porsi piring'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCAN_CONTEXT_OPTIONS.portionSizes.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={portionSize === opt.id}
                      onClick={() => setPortionSize(opt.id)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors ${
                        portionSize === opt.id
                          ? 'bg-matcha-bg text-matcha-ink border-matcha-border'
                          : 'bg-surface text-ink-soft border-line'
                      }`}
                    >
                      {isEn ? opt.labelEn : opt.labelId}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-ink-soft mb-1.5">
                  {isEn ? 'Drink sweetness' : 'Kemanisan minuman'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCAN_CONTEXT_OPTIONS.sweetnessLevels.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={sweetness === opt.id}
                      onClick={() => setSweetness(opt.id)}
                      className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors ${
                        sweetness === opt.id
                          ? 'bg-lavender-bg text-lavender-ink border-lavender-border'
                          : 'bg-surface text-ink-soft border-line'
                      }`}
                    >
                      {isEn ? opt.labelEn : opt.labelId}
                    </button>
                  ))}
                </div>
              </div>

              {photoUrl && scanResult?.engine === 'gemini-interactions' && (
                <button
                  type="button"
                  onClick={() => runServerAiScan(photoUrl, lastMimeType)}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-lavender-accent text-white text-xs font-bold"
                >
                  {isEn ? 'Re-scan photo with updated calibration' : 'Pindai ulang foto dengan kalibrasi baru'}
                </button>
              )}
            </div>
          </details>

          {/* Manual Dish Name or EAN-13 Barcode Lookup */}
          <form onSubmit={(e) => handleManualLookup(e)} className="pt-2 border-t border-line space-y-2">
            <label htmlFor={manualInputId} className="text-xs font-semibold text-ink flex items-center gap-1.5">
              <Barcode size={15} className="text-matcha-accent" aria-hidden="true" />
              <span>{isEn ? 'Manual Dish or Barcode Lookup' : 'Cari Menu atau Kode Batang (Barcode)'}</span>
            </label>
            <div className="flex gap-2">
              <input
                id={manualInputId}
                type="search"
                enterKeyHint="search"
                autoCorrect="off"
                spellCheck={false}
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder={isEn ? 'e.g. Papeda or 8992761134019' : 'misal: Papeda atau 8992761134019'}
                className="flex-1 min-w-0 min-h-[46px] px-3.5 rounded-2xl bg-cream border border-line text-base sm:text-sm text-ink placeholder:text-ink-soft/75 outline-none focus:border-matcha-accent"
              />
              <button
                type="submit"
                className="min-h-[46px] px-4 rounded-2xl bg-matcha-bg border border-matcha-border text-matcha-ink text-xs font-bold shrink-0 hover:bg-matcha-accent hover:text-white transition-colors"
              >
                {isEn ? 'Find' : 'Cari'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-soft">
              <span>{isEn ? 'Sample codes:' : 'Contoh kode:'}</span>
              {BARCODE_PRESETS.map((b) => (
                <button
                  key={b.code}
                  type="button"
                  onClick={() => handleManualLookup(null, b.code)}
                  className="px-2 py-0.5 rounded-lg bg-oat hover:bg-matcha-bg text-ink font-mono text-[11px]"
                >
                  {b.label} ({b.code.slice(-4)})
                </button>
              ))}
            </div>
          </form>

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

        {/* Right: AI Analysis Result, Disambiguation & Component Precision Controls */}
        <section className="lg:col-span-7 space-y-4" aria-live="polite">
          {isScanning && (
            <div className="bg-surface border border-line rounded-3xl p-8 text-center space-y-3" role="status">
              <RefreshCw size={28} className="mx-auto text-lavender-accent animate-spin" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-ink">
                {isEn
                  ? 'Reading every item on your plate in high resolution...'
                  : 'Sedang membaca komponen piring dalam resolusi tinggi...'}
              </h3>
              <p className="text-sm text-ink-soft max-w-md mx-auto">
                {isEn
                  ? 'Matching TKPI Kemenkes benchmarks, Atwater calories (4/4/9), G4 G1 L5 limits, and Eco impact.'
                  : 'Menyelaraskan acuan TKPI Kemenkes, energi Atwater (4/4/9), batas G4 G1 L5, dan skor ESG.'}
              </p>
            </div>
          )}

          {!isScanning && notFoodMsg && (
            <div className="bg-butter-bg border border-butter-border rounded-3xl p-6 space-y-3" role="status">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-butter-ink shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-bold text-butter-ink">
                    {isEn ? 'Hmm, no food or label detected yet' : 'Hmm, belum terlihat makanan atau label gizi'}
                  </h3>
                  <p className="text-sm text-butter-ink/90 mt-1">{notFoodMsg}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-surface text-xs font-semibold text-ink border border-line hover:bg-cream"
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
                  <p className="text-sm text-blush-ink/90 mt-1 break-words">{scanError}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => runServerAiScan(photoUrl, lastMimeType)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-blush-accent text-white text-xs font-semibold"
                  >
                    {isEn ? 'Retry AI Scan' : 'Coba Pindai Lagi'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-surface text-xs font-semibold text-ink border border-line"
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
                  ? 'Upload a dish photo or BPOM Nutrition Facts label, enter a barcode, or tap any sample dish on the left.'
                  : 'Unggah foto hidangan atau label gizi BPOM, cari kode batang/nama menu, atau ketuk salah satu contoh di samping.'}
              </p>
            </div>
          )}

          {/* Populated AI / Verified Scan Card */}
          {!isScanning && computedOutput && scanResult && (
            <div className="bg-surface border border-line rounded-3xl p-5 sm:p-6 space-y-5">
              {/* Dish Title, Confidence & Atwater Verified Pill */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft font-medium">
                    <span className="text-lavender-ink font-semibold">{engineBadgeText}</span>
                    {computedOutput.isAtwaterAligned && computedOutput.activeCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-matcha-bg text-matcha-ink border border-matcha-border text-[11px] font-bold">
                        <ShieldCheck size={12} aria-hidden="true" />
                        {isEn ? 'Atwater Verified' : 'Terverifikasi Atwater'}
                      </span>
                    )}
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
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-cream border border-line text-xs font-semibold text-ink hover:bg-oat"
                  >
                    {isEn ? 'Change Dish' : 'Ganti Menu'}
                  </button>
                </div>
              </div>

              {/* Optional Manual Override Picker */}
              {showPicker && (
                <div className="rounded-2xl bg-cream border border-line p-3.5 space-y-2.5">
                  <label htmlFor={pickerInputId} className="sr-only">
                    {isEn ? 'Search Indonesian catalog' : 'Cari menu dari Daftar Makanan'}
                  </label>
                  <div className="flex items-center gap-2 px-3 min-h-[44px] rounded-xl bg-surface border border-line">
                    <Search size={14} className="text-ink-soft shrink-0" aria-hidden="true" />
                    <input
                      id={pickerInputId}
                      type="search"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder={isEn ? 'Search 50 TKPI Indonesian dishes...' : 'Cari dari 50 menu TKPI Nusantara...'}
                      className="w-full bg-transparent text-base sm:text-xs text-ink outline-none"
                    />
                  </div>
                  <div className="max-h-44 overflow-y-auto divide-y divide-line">
                    {pickerResults.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          hydrateDraftState(buildSamplePreviewResult(d.id, catalog, lang));
                          setShowPicker(false);
                        }}
                        className="w-full min-h-[40px] py-2 px-2 text-left text-xs flex items-center justify-between hover:bg-oat/60 rounded-lg"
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

              {/* Accuracy Audit & Warnings Disclosure */}
              {scanResult.accuracyAudit && (
                <details className="rounded-2xl border border-line bg-cream/65 px-3.5 py-2.5">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-semibold text-ink-soft hover:text-ink">
                    <span>
                      {isEn ? 'Portion Calibration & Atwater Math Details' : 'Rincian Kalibrasi Porsi & Audit Atwater'} (
                      {scanResult.accuracyAudit.groundingSource})
                    </span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </summary>
                  <div className="mt-2.5 pt-2.5 border-t border-line space-y-2 text-xs text-ink-soft">
                    {scanResult.portionReferenceCue && (
                      <p>
                        <strong className="text-ink">{isEn ? 'Portion cue:' : 'Acuan porsi:'}</strong>{' '}
                        {scanResult.portionReferenceCue}
                      </p>
                    )}
                    {scanResult.labelInfo && (
                      <p>
                        <strong className="text-ink">{isEn ? 'BPOM Label:' : 'Label BPOM:'}</strong>{' '}
                        {scanResult.labelInfo.productName} · {scanResult.labelInfo.servingSizeG} g ({scanResult.labelInfo.servingsPerPack} sajian/kemasan)
                      </p>
                    )}
                    <p>
                      <strong className="text-ink">Atwater (4/4/9):</strong>{' '}
                      {Math.round(computedOutput.atwaterExpectedKcal * portion)} kkal{' '}
                      {isEn ? 'expected vs' : 'kalkulasi vs'}{' '}
                      {computedOutput.facts.caloriesKcal} kkal
                    </p>
                    {(isEn ? scanResult.accuracyAudit.warningsEn : scanResult.accuracyAudit.warningsId)?.map((w, i) => (
                      <p key={i} className="text-butter-ink bg-butter-bg/75 rounded-xl px-2.5 py-1.5 font-medium">
                        {w}
                      </p>
                    ))}
                  </div>
                </details>
              )}

              {/* Top-3 Alternative Dish Disambiguation Chips */}
              {scanResult.alternatives?.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-ink-soft">
                    {isEn ? 'Did you mean one of these similar dishes?' : 'Atau pilih alternatif menu mirip berikut:'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {scanResult.alternatives.map((alt, i) => (
                      <button
                        key={`${alt.catalogId || alt.nameId}-${i}`}
                        type="button"
                        onClick={() => handleSelectAlternative(alt)}
                        className="min-h-[36px] px-3 py-1 rounded-full bg-cream border border-line hover:border-matcha-border hover:bg-matcha-bg/50 text-xs font-semibold text-ink transition-colors"
                      >
                        {isEn ? alt.nameEn || alt.nameId : alt.nameId}{' '}
                        <span className="text-ink-soft font-mono text-[11px]">({alt.confidence}%)</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Per-Component Breakdown + Grams Stepper + Quick-Add Side Items */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-ink">
                    {isEn
                      ? 'Plate Components (toggle or adjust grams)'
                      : 'Komponen Piring (centang atau ubah gram)'}
                  </h4>
                  <span className="text-[11px] font-semibold text-ink-soft">
                    {computedOutput.activeCount}/{components.length} {isEn ? 'included' : 'aktif'}
                  </span>
                </div>

                {components.length > 0 && (
                  <div className="divide-y divide-line rounded-2xl border border-line bg-cream overflow-hidden">
                    {components.map((comp, idx) => {
                      const isOff = comp.checked === false;
                      const ratio = (comp.grams || 50) / Math.max(1, comp.baseGrams || comp.grams || 50);
                      const shownGrams = Math.round((comp.grams || 50) * portion);
                      const shownKcal = Math.round((comp.caloriesKcal || 0) * ratio * portion);
                      const compName = isEn ? comp.nameEn || comp.nameId : comp.nameId;

                      return (
                        <div
                          key={`${comp.id}-${idx}`}
                          className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs transition-opacity ${
                            isOff ? 'opacity-45 bg-oat/50' : ''
                          }`}
                        >
                          <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!isOff}
                              onChange={() => handleToggleComponent(idx)}
                              className="w-4 h-4 accent-matcha-accent rounded shrink-0"
                            />
                            <span className="min-w-0">
                              <span className="font-semibold text-ink block truncate">{compName}</span>
                              {comp.preparationNote && (
                                <span className="text-[10px] text-ink-soft capitalize">
                                  {comp.preparationNote} ·{' '}
                                  <span className="font-mono tabular-nums">{shownKcal} kkal</span>
                                </span>
                              )}
                            </span>
                          </label>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAdjustComponentGrams(idx, -15)}
                              aria-label={isEn ? `Decrease ${compName} by 15g` : `Kurangi 15g ${compName}`}
                              className="w-8 h-8 rounded-lg bg-surface border border-line text-ink hover:border-line-strong flex items-center justify-center"
                            >
                              <Minus size={13} aria-hidden="true" />
                            </button>
                            <span className="min-w-[46px] text-center font-mono font-bold text-ink tabular-nums">
                              {shownGrams}g
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustComponentGrams(idx, 15)}
                              aria-label={isEn ? `Increase ${compName} by 15g` : `Tambah 15g ${compName}`}
                              className="w-8 h-8 rounded-lg bg-surface border border-line text-matcha-ink hover:border-matcha-border flex items-center justify-center"
                            >
                              <Plus size={13} aria-hidden="true" />
                            </button>
                            {!comp.preparationNote && (
                              <span className="font-mono font-semibold text-ink-soft tabular-nums min-w-[54px] text-right">
                                {shownKcal} kkal
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Add Missed Indonesian Side Components */}
                <details className="rounded-2xl border border-dashed border-line-strong bg-surface p-3">
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-matcha-ink">
                    <span className="inline-flex items-center gap-1.5">
                      <Plus size={14} aria-hidden="true" />
                      {isEn ? 'Add missed side item (sambal, crackers, drink...)' : 'Tambah komponen terlewat (sambal, kerupuk, minuman...)'}
                    </span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </summary>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUICK_ADD_COMPONENTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleQuickAddComponent(item)}
                        className="min-h-[36px] px-2.5 py-1 rounded-xl bg-cream border border-line hover:border-matcha-border hover:bg-matcha-bg/50 text-[11px] font-semibold text-ink transition-colors"
                      >
                        + {isEn ? item.nameEn : item.nameId} ({item.caloriesKcal} kkal)
                      </button>
                    ))}
                  </div>
                </details>
              </div>

              {computedOutput.activeCount === 0 && (
                <p className="text-xs font-semibold text-blush-ink bg-blush-bg border border-blush-border rounded-xl px-3.5 py-2.5" role="status">
                  {isEn
                    ? 'All plate items are unchecked. Keep at least 1 component checked or add a side item to save.'
                    : 'Semua komponen sedang tidak dicentang. Aktifkan minimal 1 komponen untuk menyimpan.'}
                </p>
              )}

              {/* Portion Multiplier Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                <span className="text-xs font-semibold text-ink">
                  {isEn ? 'Overall Portion Multiplier' : 'Pengali Porsi Total'} ({computedOutput.facts.grams} g)
                </span>
                <div className="flex items-center gap-1 bg-oat p-1 rounded-xl" role="group" aria-label={isEn ? 'Portion multiplier' : 'Pengali porsi'}>
                  {PORTION_STEPS.map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setPortion(step)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                        portion === step ? 'bg-surface text-matcha-ink shadow-xs' : 'text-ink-soft hover:text-ink'
                      }`}
                    >
                      {step}×
                    </button>
                  ))}
                </div>
              </div>

              {/* FatSecret Calorie & Macro Summary Grid */}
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
                      onClick={() => onOpenEsgSwap(computedOutput.effectiveDish.id)}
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
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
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
                  disabled={computedOutput.activeCount === 0}
                  onClick={handleSave}
                  className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-matcha-accent hover:bg-matcha-ink text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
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
    </div>
  );
}
