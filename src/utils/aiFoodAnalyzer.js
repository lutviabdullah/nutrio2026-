// High-Precision AI Food & BPOM Label Analyzer (Gemini Interactions Vision via /api/analyze-food)
// Zero client-side API keys. Supports multi-component plate decomposition, per-component calibration,
// Top-3 disambiguation, and Indonesian barcode / TKPI lookup.

import {
  lookupFoodByQueryOrBarcode,
  reconcileFullScanAnalysis,
} from './nutritionScanEngine.js';

function svgToDataUrl(svgString) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString.trim())}`;
}

export const SAMPLE_MEAL_PHOTOS = [
  {
    id: 'gado-gado',
    labelId: 'Gado-Gado',
    labelEn: 'Gado-Gado',
    hint: 'Gado-gado lengkap dengan lontong, tahu, tempe, telur rebus, sayuran rebus, bumbu kacang',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect width="240" height="240" fill="#FDFCF8"/>
        <circle cx="120" cy="120" r="98" fill="#FFFFFF" stroke="#E6DFD2" stroke-width="5"/>
        <circle cx="120" cy="120" r="84" fill="#E6F6ED"/>
        <ellipse cx="95" cy="95" rx="42" ry="30" fill="#4BAE6E"/>
        <ellipse cx="148" cy="94" rx="34" ry="26" fill="#68C384"/>
        <ellipse cx="88" cy="142" rx="34" ry="26" fill="#328F55"/>
        <circle cx="122" cy="122" r="32" fill="#C4864D"/>
        <rect x="132" y="128" width="28" height="22" rx="6" fill="#FFF7E2" stroke="#E5CF9F" stroke-width="2"/>
        <rect x="108" y="148" width="26" height="18" rx="5" fill="#DDA463"/>
        <circle cx="155" cy="112" r="14" fill="#FFE07D"/>
        <circle cx="80" cy="118" r="10" fill="#EE6C6C"/>
        <circle cx="144" cy="78" r="9" fill="#F49352"/>
      </svg>
    `),
  },
  {
    id: 'ikan-bakar',
    labelId: 'Ikan Kembung Bakar',
    labelEn: 'Grilled Mackerel',
    hint: 'Ikan kembung bakar kecap dengan nasi putih, lalapan timun kemangi, sambal tomat',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect width="240" height="240" fill="#FDFCF8"/>
        <circle cx="120" cy="120" r="96" fill="#FFFFFF" stroke="#E6DFD2" stroke-width="5"/>
        <ellipse cx="116" cy="116" rx="64" ry="26" transform="rotate(-14 116 116)" fill="#C67E42" stroke="#854B1F" stroke-width="3"/>
        <path d="M172 104 L198 86 L192 120 Z" fill="#A05E29"/>
        <ellipse cx="78" cy="160" rx="24" ry="16" fill="#52B06B"/>
        <ellipse cx="118" cy="166" rx="24" ry="15" fill="#FBF9F4" stroke="#E7E2D8" stroke-width="2"/>
        <circle cx="156" cy="156" r="14" fill="#E45A5A"/>
        <circle cx="72" cy="82" r="11" fill="#8CD04E"/>
      </svg>
    `),
  },
  {
    id: 'tempe-bowl',
    labelId: 'Nasi Merah & Tempe',
    labelEn: 'Red Rice & Tempe Bowl',
    hint: 'Nasi merah, tempe panggang rempah, lalapan hijau, sambal ijo',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect width="240" height="240" fill="#FDFCF8"/>
        <circle cx="120" cy="120" r="96" fill="#FFFFFF" stroke="#E6DFD2" stroke-width="5"/>
        <circle cx="120" cy="120" r="82" fill="#FFF0E7"/>
        <ellipse cx="96" cy="130" rx="44" ry="34" fill="#D4958A"/>
        <rect x="124" y="84" width="38" height="24" rx="6" fill="#C98A4B" stroke="#9B6229" stroke-width="2"/>
        <rect x="132" y="114" width="36" height="22" rx="6" fill="#D99B58" stroke="#9B6229" stroke-width="2"/>
        <ellipse cx="102" cy="86" rx="34" ry="22" fill="#52B06B"/>
        <circle cx="146" cy="154" r="13" fill="#4A9B5B"/>
      </svg>
    `),
  },
  {
    id: 'rendang',
    labelId: 'Rendang Daging',
    labelEn: 'Beef Rendang',
    hint: 'Rendang daging sapi bumbu padang dengan nasi putih dan sambal',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect width="240" height="240" fill="#FDFCF8"/>
        <circle cx="120" cy="120" r="96" fill="#FFFFFF" stroke="#E6DFD2" stroke-width="5"/>
        <circle cx="120" cy="120" r="82" fill="#A05F37"/>
        <rect x="66" y="74" width="48" height="36" rx="12" fill="#6F391B"/>
        <rect x="122" y="82" width="46" height="38" rx="12" fill="#7D4120"/>
        <rect x="78" y="120" width="52" height="38" rx="12" fill="#5D2E15"/>
        <rect x="134" y="126" width="38" height="32" rx="10" fill="#824624"/>
        <ellipse cx="96" cy="162" rx="24" ry="12" fill="#E45A5A"/>
      </svg>
    `),
  },
  {
    id: 'kopi-susu-aren',
    labelId: 'Es Kopi Susu Aren',
    labelEn: 'Palm Sugar Latte',
    hint: 'Es kopi susu gula aren 1 gelas ukuran reguler',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect width="240" height="240" fill="#FDFCF8"/>
        <path d="M74 52 L166 52 L154 202 L86 202 Z" fill="#F8EBDC" stroke="#D1BEA6" stroke-width="4"/>
        <path d="M80 120 L160 120 L154 202 L86 202 Z" fill="#B57B4C"/>
        <path d="M84 166 L156 166 L154 202 L86 202 Z" fill="#6E3F20"/>
        <rect x="92" y="64" width="22" height="20" rx="5" fill="#FFFFFF" opacity="0.88"/>
        <rect x="124" y="72" width="22" height="20" rx="5" fill="#FFFFFF" opacity="0.88"/>
        <rect x="122" y="24" width="8" height="110" rx="4" transform="rotate(10 122 24)" fill="#374151"/>
      </svg>
    `),
  },
];

const SAMPLE_COMPONENTS_MAP = {
  'gado-gado': [
    { nameId: 'Sayuran rebus (kangkung, tauge, kol)', nameEn: 'Steamed greens', grams: 120, caloriesKcal: 42, carbsG: 7.2, proteinG: 2.8, fatG: 0.4, fiberG: 3.8, sugarG: 1.5, sodiumMg: 45, plateGroup: 'sayur', preparationNote: 'rebus' },
    { nameId: 'Lontong / ketupat', nameEn: 'Rice cake', grams: 80, caloriesKcal: 112, carbsG: 24.5, proteinG: 2.2, fatG: 0.3, fiberG: 0.5, sugarG: 0.1, sodiumMg: 12, plateGroup: 'pokok', preparationNote: 'rebus' },
    { nameId: 'Tahu & tempe goreng', nameEn: 'Tofu & tempe', grams: 65, caloriesKcal: 118, carbsG: 5.8, proteinG: 8.5, fatG: 6.2, fiberG: 2.2, sugarG: 0.4, sodiumMg: 145, plateGroup: 'lauk', preparationNote: 'goreng' },
    { nameId: 'Bumbu kacang gurih', nameEn: 'Peanut sauce', grams: 55, caloriesKcal: 118, carbsG: 8.5, proteinG: 3.0, fatG: 5.6, fiberG: 1.4, sugarG: 3.5, sodiumMg: 258, plateGroup: 'bumbu', preparationNote: 'uleg' },
  ],
  'ikan-bakar': [
    { nameId: 'Ikan kembung bakar kecap', nameEn: 'Grilled mackerel', grams: 120, caloriesKcal: 215, carbsG: 3.5, proteinG: 25.5, fatG: 10.6, fiberG: 0, sugarG: 2.0, sodiumMg: 280, plateGroup: 'lauk', preparationNote: 'bakar' },
    { nameId: 'Nasi putih pulen', nameEn: 'Steamed rice', grams: 140, caloriesKcal: 182, carbsG: 40.0, proteinG: 3.8, fatG: 0.4, fiberG: 0.6, sugarG: 0.1, sodiumMg: 4, plateGroup: 'pokok', preparationNote: 'kukus' },
    { nameId: 'Lalapan timun, kemangi & sambal', nameEn: 'Fresh greens & chili', grams: 50, caloriesKcal: 68, carbsG: 4.5, proteinG: 1.2, fatG: 0.8, fiberG: 2.4, sugarG: 1.1, sodiumMg: 236, plateGroup: 'sayur', preparationNote: 'segar' },
  ],
  'tempe-bowl': [
    { nameId: 'Nasi merah pulen', nameEn: 'Red rice', grams: 150, caloriesKcal: 175, carbsG: 37.0, proteinG: 3.8, fatG: 1.4, fiberG: 3.3, sugarG: 0.3, sodiumMg: 4, plateGroup: 'pokok', preparationNote: 'kukus' },
    { nameId: 'Tempe panggang rempah', nameEn: 'Roasted tempe', grams: 90, caloriesKcal: 185, carbsG: 10.2, proteinG: 13.0, fatG: 8.1, fiberG: 3.6, sugarG: 2.0, sodiumMg: 210, plateGroup: 'lauk', preparationNote: 'panggang' },
    { nameId: 'Lalapan & sambal hijau', nameEn: 'Greens & green chili', grams: 60, caloriesKcal: 70, carbsG: 6.8, proteinG: 2.2, fatG: 2.0, fiberG: 1.8, sugarG: 1.5, sodiumMg: 276, plateGroup: 'sayur', preparationNote: 'segar' },
  ],
  rendang: [
    { nameId: 'Daging sapi rendang bumbu padang', nameEn: 'Beef rendang', grams: 110, caloriesKcal: 365, carbsG: 7.0, proteinG: 25.0, fatG: 26.8, saturatedFatG: 11.2, fiberG: 0.8, sugarG: 2.6, sodiumMg: 460, plateGroup: 'lauk', preparationNote: 'santan' },
    { nameId: 'Nasi putih pulen', nameEn: 'Steamed rice', grams: 130, caloriesKcal: 169, carbsG: 29.0, proteinG: 3.5, fatG: 0.4, fiberG: 0.5, sugarG: 0.1, sodiumMg: 4, plateGroup: 'pokok', preparationNote: 'kukus' },
    { nameId: 'Kuah bumbu santan & sambal', nameEn: 'Coconut spice gravy', grams: 30, caloriesKcal: 51, carbsG: 2.0, proteinG: 0.5, fatG: 4.8, saturatedFatG: 3.3, fiberG: 0.5, sugarG: 1.8, sodiumMg: 376, plateGroup: 'bumbu', preparationNote: 'santan' },
  ],
  'kopi-susu-aren': [
    { nameId: 'Espresso kopi lokal', nameEn: 'Local espresso', grams: 60, caloriesKcal: 5, carbsG: 0.5, proteinG: 0.2, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 4, plateGroup: 'minuman', preparationNote: 'seduh' },
    { nameId: 'Susu UHT full cream', nameEn: 'Full-cream milk', grams: 180, caloriesKcal: 135, carbsG: 9.5, proteinG: 5.3, fatG: 8.5, saturatedFatG: 5.4, fiberG: 0, sugarG: 9.0, sodiumMg: 88, plateGroup: 'minuman', preparationNote: 'dingin' },
    { nameId: 'Sirup gula aren (20 g gula)', nameEn: 'Palm sugar syrup', grams: 80, caloriesKcal: 105, carbsG: 26.0, proteinG: 0, fatG: 0, fiberG: 0, sugarG: 20.0, sodiumMg: 3, plateGroup: 'minuman', preparationNote: 'gula cair' },
  ],
};

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Resizes and compresses any uploaded photo or SVG sample into a crisp high-res JPEG payload
 * (max 1280px edge @ 0.90 quality) so Gemini Interactions sees fine textures & BPOM label numerals.
 */
export async function prepareImageForAI(imageDataUrl, mimeType = 'image/jpeg') {
  if (typeof document === 'undefined') {
    const base64Data = imageDataUrl.includes(',') ? imageDataUrl.split(',')[1] : imageDataUrl;
    return {
      base64Data,
      mimeType: mimeType || 'image/jpeg',
      width: 640,
      height: 640,
      isLowRes: false,
    };
  }

  const isSvg = String(imageDataUrl).startsWith('data:image/svg+xml');
  const img = await loadImageElement(imageDataUrl);
  const origW = img.naturalWidth || img.width || 512;
  const origH = img.naturalHeight || img.height || 512;

  const maxDim = 1280;
  let w = origW;
  let h = origH;

  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FDFCF8';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const jpegUrl = canvas.toDataURL('image/jpeg', 0.9);
  return {
    base64Data: jpegUrl.split(',')[1] || '',
    mimeType: 'image/jpeg',
    width: w,
    height: h,
    isLowRes: !isSvg && Math.min(origW, origH) < 280,
  };
}

function hydrateDishFromAnalysis(parsed, catalog = [], lang = 'id') {
  const isEn = lang === 'en';
  const catalogMatch =
    parsed.matchedCatalogId && parsed.matchedCatalogId !== 'custom'
      ? catalog.find((item) => item.id === parsed.matchedCatalogId)
      : null;

  const estimatedGrams = Math.round(parsed.estimatedGrams || catalogMatch?.servingGrams || 300);

  const primaryDish = {
    ...(catalogMatch || {}),
    id: catalogMatch ? catalogMatch.id : `ai-scan-${Date.now()}`,
    tkpiCode: catalogMatch?.tkpiCode || (parsed.scanType === 'nutrition_label' ? 'BPOM-ING' : 'AI-TKPI'),
    tkpiGroup: catalogMatch?.tkpiGroup || 'A',
    region: catalogMatch?.region || 'Indonesia',
    name: parsed.dishNameId || catalogMatch?.name || 'Hidangan Terdeteksi AI',
    nameEn: parsed.dishNameEn || catalogMatch?.nameEn || parsed.dishNameId || 'AI Detected Meal',
    subtitle: parsed.subtitleId || catalogMatch?.subtitle || 'Analisis presisi komponen oleh Nutrio AI',
    subtitleEn: parsed.subtitleEn || catalogMatch?.subtitleEn || 'Multi-item AI plate breakdown',
    emoji: catalogMatch?.emoji || (parsed.scanType === 'nutrition_label' ? '🏷️' : '🍽️'),
    category: catalogMatch?.category || (parsed.scanType === 'nutrition_label' ? 'Kemasan BPOM' : 'AI Scan'),
    basePrice: catalogMatch?.basePrice ?? 16000,
    basePriceMinor: catalogMatch?.basePriceMinor ?? catalogMatch?.basePrice ?? 16000,
    currencyCode: 'IDR',
    servingGrams: estimatedGrams,
    servingLabel: parsed.servingLabelId || `1 porsi (${estimatedGrams} g)`,
    servingLabelEn: parsed.servingLabelEn || `1 serving (${estimatedGrams} g)`,
    caloriesKcal: Math.round(parsed.caloriesKcal),
    carbsG: Number(parsed.carbsG),
    proteinG: Number(parsed.proteinG),
    fatG: Number(parsed.fatG),
    saturatedFatG: Number(parsed.saturatedFatG),
    fiberG: Number(parsed.fiberG),
    sugarG: Number(parsed.sugarG),
    sodiumMg: Math.round(parsed.sodiumMg),
    calciumMg: Math.round(parsed.calciumMg),
    ironMg: Number(parsed.ironMg),
    vitaminCMg: Math.round(parsed.vitaminCMg),
    isiPiringku: parsed.isiPiringku || catalogMatch?.isiPiringku || { pokok: 34, sayur: 30, lauk: 26, buah: 10 },
    co2eKg: Number(parsed.co2eKg),
    waterFootprintL: Math.round(parsed.waterFootprintL),
    flwRiskPct: Math.round(parsed.flwRiskPct),
    plantProteinRatio: Math.round(parsed.plantProteinRatio),
    localFarmerPct: Math.round(parsed.localFarmerPct),
    circularPackagingScore: catalogMatch?.circularPackagingScore ?? 78,
    traceabilityScore: catalogMatch?.traceabilityScore ?? 85,
    recommendation:
      parsed.friendlyTipId ||
      catalogMatch?.recommendation ||
      'Lengkapi dengan sayur hijau dan air putih agar makin seimbang!',
    recommendationEn:
      parsed.friendlyTipEn ||
      catalogMatch?.recommendationEn ||
      'Pair with fresh greens and plain water for a balanced plate!',
    suggestedSwapId: parsed.suggestedSwapId || '',
    suggestedSwapEn: parsed.suggestedSwapEn || '',
  };

  return {
    isFoodDetected: true,
    confidence: parsed.confidence || 90,
    scanType: parsed.scanType || 'plate_meal',
    labelInfo: parsed.labelInfo || null,
    portionReferenceCue: isEn ? parsed.portionReferenceCueEn : parsed.portionReferenceCueId,
    detectedCues: isEn ? parsed.visualCuesEn || [] : parsed.visualCuesId || [],
    components: parsed.components || [],
    alternatives: parsed.alternatives || [],
    accuracyAudit: parsed.accuracyAudit,
    primaryDish,
    estimatedGrams,
    suggestedSwap: isEn ? parsed.suggestedSwapEn : parsed.suggestedSwapId,
  };
}

/**
 * Calls server-side Gemini Interactions API (/api/analyze-food) for high-resolution Indonesian food & BPOM label recognition.
 */
export async function analyzeFoodPhotoWithServerAI({
  imageDataUrl,
  mimeType = 'image/jpeg',
  userHint = '',
  scanMode = 'auto',
  cookingStyle = 'auto',
  portionSize = 'auto',
  sweetness = 'auto',
  catalog = [],
  lang = 'id',
}) {
  const isEn = lang === 'en';
  const prepared = await prepareImageForAI(imageDataUrl, mimeType);
  const catalogIndex = catalog.map((d) => `${d.id}: ${d.name} (${d.tkpiCode})`).join('\n');

  const response = await fetch('/api/analyze-food', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: prepared.base64Data,
      mimeType: prepared.mimeType,
      userHint,
      scanMode,
      cookingStyle,
      portionSize,
      sweetness,
      lang,
      catalogIndex,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      payload?.error ||
        (isEn
          ? 'Could not reach the AI vision service right now. Please retry or pick from the Food List.'
          : 'Layanan AI Vision sedang tidak dapat dijangkau. Coba lagi sebentar atau pilih dari Daftar Makanan.')
    );
  }

  if (payload.isFoodDetected === false) {
    return {
      isFoodDetected: false,
      notFoodReason: isEn ? payload.notFoodReasonEn : payload.notFoodReasonId,
    };
  }

  const reconciled = reconcileFullScanAnalysis(payload.analysis, catalog);
  const hydrated = hydrateDishFromAnalysis(reconciled, catalog, lang);

  return {
    ...hydrated,
    engine: payload.engine || 'gemini-interactions',
    model: payload.model || 'gemini-4-hydrogen',
    imageQuality: {
      width: prepared.width,
      height: prepared.height,
      isLowRes: prepared.isLowRes,
    },
  };
}

/**
 * Instant verified FatSecret/TKPI catalog preview for built-in sample cards.
 */
export function buildSamplePreviewResult(sampleId, catalog = [], lang = 'id') {
  const isEn = lang === 'en';
  const dish = catalog.find((d) => d.id === sampleId) || catalog[0];
  if (!dish) return null;

  const altIdsMap = {
    'gado-gado': ['pecel', 'urap-sayur', 'sayur-asem'],
    'ikan-bakar': ['pepes-ikan-mas', 'cakalang-woku', 'ayam-betutu'],
    'tempe-bowl': ['nasi-merah-komplit', 'tumis-kangkung', 'gado-gado'],
    rendang: ['nasi-padang', 'rawon', 'soto-betawi'],
    'kopi-susu-aren': ['es-teh', 'teh-tawar', 'air-kelapa-muda'],
  };

  const alternatives = (altIdsMap[dish.id] || [])
    .map((id) => catalog.find((c) => c.id === id))
    .filter(Boolean)
    .map((c, idx) => ({
      nameId: c.name,
      nameEn: c.nameEn || c.name,
      catalogId: c.id,
      confidence: 86 - idx * 6,
      reasonId: c.subtitle,
      reasonEn: c.subtitleEn || c.subtitle,
    }));

  const rawComponents = SAMPLE_COMPONENTS_MAP[dish.id] || [
    {
      nameId: dish.name,
      nameEn: dish.nameEn || dish.name,
      grams: dish.servingGrams || 250,
      caloriesKcal: dish.caloriesKcal,
      carbsG: dish.carbsG,
      proteinG: dish.proteinG,
      fatG: dish.fatG,
      saturatedFatG: dish.saturatedFatG,
      fiberG: dish.fiberG,
      sugarG: dish.sugarG,
      sodiumMg: dish.sodiumMg,
      co2eKg: dish.co2eKg,
      plateGroup: dish.tkpiGroup === 'K' ? 'minuman' : 'lauk',
      preparationNote: 'standar',
    },
  ];

  const reconciled = reconcileFullScanAnalysis(
    {
      scanType: dish.tkpiGroup === 'K' ? 'beverage' : 'plate_meal',
      matchedCatalogId: dish.id,
      confidence: 97,
      dishNameId: dish.name,
      dishNameEn: dish.nameEn || dish.name,
      subtitleId: dish.subtitle,
      subtitleEn: dish.subtitleEn || dish.subtitle,
      servingLabelId: dish.servingLabel,
      servingLabelEn: dish.servingLabelEn || dish.servingLabel,
      portionReferenceCueId: isEn ? 'Verified 1 standard serving TKPI' : 'Acuan 1 porsi standar TKPI Kemenkes RI',
      portionReferenceCueEn: 'Calibrated to 1 standard Indonesian TKPI serving',
      estimatedGrams: dish.servingGrams || 300,
      components: rawComponents,
      alternatives,
      caloriesKcal: dish.caloriesKcal,
      carbsG: dish.carbsG,
      proteinG: dish.proteinG,
      fatG: dish.fatG,
      saturatedFatG: dish.saturatedFatG,
      fiberG: dish.fiberG,
      sugarG: dish.sugarG,
      sodiumMg: dish.sodiumMg,
      calciumMg: dish.calciumMg,
      ironMg: dish.ironMg,
      vitaminCMg: dish.vitaminCMg,
      co2eKg: dish.co2eKg,
      waterFootprintL: dish.waterFootprintL,
      flwRiskPct: dish.flwRiskPct,
      plantProteinRatio: dish.plantProteinRatio,
      localFarmerPct: dish.localFarmerPct,
      friendlyTipId: dish.recommendation,
      friendlyTipEn: dish.recommendationEn || dish.recommendation,
    },
    catalog
  );

  const hydrated = hydrateDishFromAnalysis(reconciled, catalog, lang);
  return {
    ...hydrated,
    engine: 'sample-verified',
    model: 'TKPI-2026',
    detectedCues: isEn
      ? ['Verified FatSecret & TKPI breakdown', 'Tap -15g/+15g or add side items below']
      : ['Rincian terverifikasi FatSecret & TKPI', 'Ubah gram (-15g/+15g) atau tambah lauk di bawah'],
  };
}

/**
 * Builds an editable scan result from a manual Indonesian dish query or EAN-13 barcode lookup.
 */
export function buildManualLookupResult(rawQuery, catalog = [], lang = 'id') {
  const isEn = lang === 'en';
  const lookup = lookupFoodByQueryOrBarcode(rawQuery, catalog);

  if (lookup.match) {
    const sampleStyle = buildSamplePreviewResult(lookup.match.id, catalog, lang);
    return {
      ...sampleStyle,
      engine: lookup.matchType === 'barcode' ? 'barcode-tkpi' : 'catalog-lookup',
      alternatives: (lookup.alternatives || []).slice(0, 3).map((alt, i) => ({
        nameId: alt.name,
        nameEn: alt.nameEn || alt.name,
        catalogId: alt.id,
        confidence: 82 - i * 6,
        reasonId: alt.subtitle,
        reasonEn: alt.subtitleEn || alt.subtitle,
      })),
      detectedCues: isEn
        ? [
            lookup.matchType === 'barcode'
              ? `Matched EAN-13 barcode ${lookup.barcode}`
              : `Matched TKPI ${lookup.match.tkpiCode}`,
            'Adjust component grams or toggle items below',
          ]
        : [
            lookup.matchType === 'barcode'
              ? `Cocok kode batang EAN-13 ${lookup.barcode}`
              : `Cocok kode ${lookup.match.tkpiCode}`,
            'Ubah gram tiap komponen atau tambah lauk pendamping',
          ],
    };
  }

  const label = String(rawQuery || '').trim();
  const reconciled = reconcileFullScanAnalysis(
    {
      scanType: 'plate_meal',
      matchedCatalogId: 'custom',
      confidence: 82,
      dishNameId: label,
      dishNameEn: label,
      subtitleId: 'Estimasi porsi standar Nusantara (sesuaikan komponen di bawah)',
      subtitleEn: 'Standard Indonesian serving template (adjust items below)',
      servingLabelId: '1 porsi (280 g)',
      servingLabelEn: '1 serving (280 g)',
      portionReferenceCueId: 'Estimasi manual awal 280 g (silakan ubah gram atau tambah nasi/lauk).',
      portionReferenceCueEn: 'Manual baseline 280 g (edit grams or add rice/sides below).',
      estimatedGrams: 280,
      components: [
        {
          nameId: `${label} (Porsi Utama)`,
          nameEn: `${label} (Main Portion)`,
          grams: 180,
          caloriesKcal: 265,
          carbsG: 28,
          proteinG: 14,
          fatG: 10.5,
          fiberG: 3.5,
          sugarG: 3.5,
          sodiumMg: 460,
          plateGroup: 'lauk',
          preparationNote: 'standar',
        },
        {
          nameId: 'Nasi putih (pelengkap opsional)',
          nameEn: 'Steamed white rice (optional)',
          grams: 100,
          caloriesKcal: 130,
          carbsG: 28.6,
          proteinG: 2.7,
          fatG: 0.3,
          fiberG: 0.4,
          sugarG: 0.1,
          sodiumMg: 2,
          plateGroup: 'pokok',
          preparationNote: 'kukus',
        },
      ],
      alternatives: (lookup.alternatives || []).slice(0, 3).map((alt, i) => ({
        nameId: alt.name,
        nameEn: alt.nameEn || alt.name,
        catalogId: alt.id,
        confidence: 78 - i * 6,
        reasonId: alt.subtitle,
        reasonEn: alt.subtitleEn || alt.subtitle,
      })),
      friendlyTipId: 'Gunakan tombol -15g/+15g atau "+ Tambah Komponen" untuk menyesuaikan isi piringmu.',
      friendlyTipEn: 'Use -15g/+15g or "+ Add Item" below to tailor this meal to your exact plate.',
    },
    catalog
  );

  return {
    ...hydrateDishFromAnalysis(reconciled, catalog, lang),
    engine: 'manual-custom',
    model: 'TKPI-2026',
  };
}
