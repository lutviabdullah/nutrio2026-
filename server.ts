import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { indonesianMenuCatalog } from './src/data/foodCatalog.js';
import {
  buildTkpiReferencePrompt,
  reconcileFullScanAnalysis,
} from './src/utils/nutritionScanEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SCAN_MODEL = (process.env.GEMINI_SCAN_MODEL || 'gemini-4-hydrogen').trim();

const VALID_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif']);

function getGeminiClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const FOOD_ANALYSIS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    isFoodDetected: {
      type: 'boolean',
      description: 'True if the image clearly contains food, snacks, beverages, or a packaged food nutrition label.',
    },
    scanType: {
      type: 'string',
      enum: ['plate_meal', 'nutrition_label', 'beverage'],
      description: 'Classify whether this is a plated meal, beverage cup/bottle, or packaged BPOM nutrition facts panel.',
    },
    notFoodReasonId: {
      type: 'string',
      description: 'Friendly Indonesian explanation if no food or nutrition label is visible.',
    },
    notFoodReasonEn: {
      type: 'string',
      description: 'Friendly English explanation if no food or nutrition label is visible.',
    },
    matchedCatalogId: {
      type: 'string',
      description: 'Closest catalog ID from the provided list if it matches a single menu accurately, otherwise "custom".',
    },
    confidence: {
      type: 'integer',
      description: 'Confidence score from 30 to 99 reflecting visual clarity and occlusion.',
    },
    dishNameId: {
      type: 'string',
      description: 'Clear Indonesian dish or product name (e.g. Nasi Putih, Ayam Goreng & Sayur Bayam).',
    },
    dishNameEn: {
      type: 'string',
      description: 'Clear English dish or product name.',
    },
    subtitleId: {
      type: 'string',
      description: 'Short Indonesian summary of visible items and cooking methods.',
    },
    subtitleEn: {
      type: 'string',
      description: 'Short English summary of visible items and cooking methods.',
    },
    servingLabelId: {
      type: 'string',
      description: 'Indonesian serving description e.g. 1 piring sedang (340 g).',
    },
    servingLabelEn: {
      type: 'string',
      description: 'English serving description e.g. 1 medium plate (340 g).',
    },
    portionReferenceCueId: {
      type: 'string',
      description: 'Visual reference used to calibrate grams (e.g. diameter piring makan 24 cm, 1,5 centong nasi).',
    },
    portionReferenceCueEn: {
      type: 'string',
      description: 'English explanation of visual reference object used to estimate grams.',
    },
    estimatedGrams: {
      type: 'number',
      description: 'Total estimated edible weight in grams or ml.',
    },
    labelInfo: {
      type: 'object',
      description: 'Only populate when scanType is nutrition_label from BPOM Informasi Nilai Gizi.',
      properties: {
        productName: { type: 'string' },
        servingsPerPack: { type: 'number' },
        servingSizeG: { type: 'number' },
      },
    },
    components: {
      type: 'array',
      description: 'Distinct edible items visible on the plate, bowl, or beverage.',
      items: {
        type: 'object',
        properties: {
          nameId: { type: 'string' },
          nameEn: { type: 'string' },
          grams: { type: 'number' },
          caloriesKcal: { type: 'number' },
          carbsG: { type: 'number' },
          proteinG: { type: 'number' },
          fatG: { type: 'number' },
          saturatedFatG: { type: 'number' },
          fiberG: { type: 'number' },
          sugarG: { type: 'number' },
          sodiumMg: { type: 'number' },
          co2eKg: { type: 'number' },
          plateGroup: {
            type: 'string',
            enum: ['pokok', 'sayur', 'lauk', 'buah', 'minuman', 'bumbu'],
          },
          preparationNote: {
            type: 'string',
            description: 'Short cooking note: goreng, kukus, bakar, rebus, santan, tumis, or gula cair.',
          },
          confidence: { type: 'integer' },
        },
        required: ['nameId', 'grams', 'caloriesKcal', 'carbsG', 'proteinG', 'fatG', 'plateGroup'],
      },
    },
    alternatives: {
      type: 'array',
      description: 'Up to 3 plausible alternative dishes or interpretations if visuals could match similar menus.',
      items: {
        type: 'object',
        properties: {
          nameId: { type: 'string' },
          nameEn: { type: 'string' },
          catalogId: { type: 'string' },
          confidence: { type: 'integer' },
          reasonId: { type: 'string' },
          reasonEn: { type: 'string' },
        },
        required: ['nameId', 'nameEn'],
      },
    },
    caloriesKcal: { type: 'number' },
    carbsG: { type: 'number' },
    proteinG: { type: 'number' },
    fatG: { type: 'number' },
    saturatedFatG: { type: 'number' },
    fiberG: { type: 'number' },
    sugarG: { type: 'number' },
    sodiumMg: { type: 'number' },
    calciumMg: { type: 'number' },
    ironMg: { type: 'number' },
    vitaminCMg: { type: 'number' },
    isiPiringku: {
      type: 'object',
      properties: {
        pokok: { type: 'number' },
        sayur: { type: 'number' },
        lauk: { type: 'number' },
        buah: { type: 'number' },
      },
      required: ['pokok', 'sayur', 'lauk', 'buah'],
    },
    co2eKg: { type: 'number' },
    waterFootprintL: { type: 'number' },
    flwRiskPct: { type: 'number' },
    plantProteinRatio: { type: 'number' },
    localFarmerPct: { type: 'number' },
    visualCuesId: {
      type: 'array',
      items: { type: 'string' },
      description: '3 to 4 concise Indonesian visual observations explaining portion & cooking style.',
    },
    visualCuesEn: {
      type: 'array',
      items: { type: 'string' },
    },
    friendlyTipId: {
      type: 'string',
      description: 'Warm, practical everyday Indonesian nutrition & earth-friendly tip.',
    },
    friendlyTipEn: {
      type: 'string',
      description: 'Warm, practical everyday English nutrition & earth-friendly tip.',
    },
    suggestedSwapId: {
      type: 'string',
      description: 'One actionable Indonesian food/drink swap to make this meal healthier or lower emission.',
    },
    suggestedSwapEn: {
      type: 'string',
    },
  },
  required: [
    'isFoodDetected',
    'scanType',
    'matchedCatalogId',
    'confidence',
    'dishNameId',
    'dishNameEn',
    'estimatedGrams',
    'caloriesKcal',
    'carbsG',
    'proteinG',
    'fatG',
    'fiberG',
    'sugarG',
    'sodiumMg',
    'components',
  ],
};

const SYSTEM_INSTRUCTION = [
  'Anda adalah ahli gizi klinis Indonesia, auditor data FatSecret Indonesia (fatsecret.co.id), dan spesialis TKPI Kemenkes RI 2026.',
  'Prinsip akurasi wajib:',
  '1. Kalibrasi ukuran porsi Indonesia dari referensi visual nyata: 1 centong nasi datar ~100g (piring penuh warteg ~180g, nasi setengah ~100g), 1 potong sedang tempe ~45g, 1 potong tahu ~50g, 1 butir telur ayam ~55g, 1 potong ayam goreng paha/dada ~85-100g, 1 sendok makan bumbu kacang/kuah/sambal ~15g, 1 gelas kopi/es teh standar Indonesia ~250-320ml.',
  '2. Wajib deteksi metode masak & kalori tersembunyi: tambahkan minyak serap untuk gorengan/crispy (sekitar +5-9g lemak per 100g), lemak jenuh santan pada rendang/gulai/lontong sayur, serta gula cair pada es teh/kopi susu/jus kemasan.',
  '3. Konsistensi Atwater ketat pada setiap komponen dan total: kalori ~= (karbohidrat x 4) + (protein x 4) + (lemak x 9), serta pastikan (karbohidrat + protein + lemak) tidak melebihi berat gram komponen.',
  '4. Jika gambar berisi tabel "Informasi Nilai Gizi" / "Nutrition Facts" BPOM, set scanType = "nutrition_label", baca teks angka per sajian (takaran saji, energi, protein, lemak total, lemak jenuh, karbohidrat, serat, gula, natrium/garam) secara presisi huruf-demi-huruf, dan isi `labelInfo`.',
  '5. Sertakan maksimal 3 kandidat alternatif di `alternatives` bila visual hidangan mirip dengan menu Nusantara lain (misal soto ayam vs soto lamongan, tahu goreng vs tahu isi).',
  '6. Gunakan bahasa yang hangat, ramah, inklusif, bebas istilah menghakimi, dan sesuai konteks harian Indonesia.',
  buildTkpiReferencePrompt(),
].join('\n\n');

function buildUserAnalysisPrompt({
  userHint = '',
  scanMode = 'auto',
  cookingStyle = 'auto',
  portionSize = 'auto',
  sweetness = 'auto',
  catalogIndex = '',
}) {
  const modeGuidance =
    scanMode === 'label'
      ? 'Fokus mode OCR: pengguna memindai Label Informasi Nilai Gizi kemasan BPOM. Ekstrak nilai gizi per 1 takaran saji dengan sangat teliti.'
      : scanMode === 'plate'
        ? 'Fokus mode Piring: pecah seluruh lauk, nasi/karbo, sayur, sambal, kuah, dan buah sebagai komponen terpisah.'
        : 'Deteksi otomatis apakah foto berisi makanan piring, minuman gelas, atau label nilai gizi kemasan.';

  const prepLines = [];
  if (cookingStyle === 'fried') prepLines.push('Pengguna menandai lauk dimasak goreng/tepung (perhitungkan penyerapan minyak goreng).');
  if (cookingStyle === 'santan') prepLines.push('Pengguna menandai adanya santan atau kuah gulai kental (perhitungkan lemak jenuh & natrium).');
  if (cookingStyle === 'steamed_grilled') prepLines.push('Pengguna menandai olahan kukus/rebus/bakar (minyak tambah minimal).');

  if (portionSize === 'small') prepLines.push('Pengguna memilih ukuran porsi kecil / nasi setengah (~0.7x porsi standar).');
  if (portionSize === 'large') prepLines.push('Pengguna memilih ukuran porsi jumbo / tambah nasi (~1.35x porsi standar).');

  if (sweetness === 'less_sugar') prepLines.push('Untuk minuman/kuah manis: pengguna memesan less sugar (gula sekitar 35-50% dari standar).');
  if (sweetness === 'no_sugar') prepLines.push('Untuk minuman: pengguna memesan tawar / 0 g gula tambahan.');

  return [
    'Analisis gambar ini sekarang dan kembalikan JSON terstruktur sesuai skema.',
    modeGuidance,
    prepLines.length ? `Kalibrasi konteks dari pengguna:\n- ${prepLines.join('\n- ')}` : '',
    userHint ? `Catatan tambahan pengguna: "${String(userHint).slice(0, 240)}"` : '',
    catalogIndex ? `Daftar ID Katalog TKPI Nutrio:\n${String(catalogIndex).slice(0, 3800)}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
      model: SCAN_MODEL,
      engine: 'gemini-interactions-v1',
    });
  });

  app.post('/api/analyze-food', async (req, res) => {
    try {
      const {
        imageBase64,
        mimeType,
        userHint = '',
        scanMode = 'auto',
        cookingStyle = 'auto',
        portionSize = 'auto',
        sweetness = 'auto',
        catalogIndex = '',
      } = req.body || {};

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({
          error: 'Foto makanan tidak ditemukan. Silakan unggah atau ambil foto terlebih dahulu.',
        });
      }

      const cleanMime = VALID_MIMES.has(mimeType) ? mimeType : 'image/jpeg';
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      if (cleanBase64.length < 100) {
        return res.status(400).json({
          error: 'Data gambar terlalu kecil atau rusak. Coba pilih foto makanan lain.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'Kunci Gemini AI di server belum tersedia. Periksa pengaturan Secrets atau gunakan pencarian manual / contoh TKPI.',
        });
      }

      const prompt = buildUserAnalysisPrompt({
        userHint,
        scanMode,
        cookingStyle,
        portionSize,
        sweetness,
        catalogIndex,
      });

      const interaction = await ai.interactions.create({
        model: SCAN_MODEL,
        store: false,
        system_instruction: SYSTEM_INSTRUCTION,
        input: [
          {
            type: 'image',
            data: cleanBase64,
            mime_type: cleanMime,
            resolution: 'high',
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        generation_config: {
          thinking_level: 'medium',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FOOD_ANALYSIS_JSON_SCHEMA,
        },
      });

      const rawText = (interaction.output_text || '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'AI tidak mengembalikan hasil analisis. Silakan coba foto dengan pencahayaan lebih jelas.',
        });
      }

      const parsed = JSON.parse(
        rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
      );

      if (parsed.isFoodDetected === false) {
        return res.status(200).json({
          isFoodDetected: false,
          notFoodReasonId:
            parsed.notFoodReasonId ||
            'Hmm, sepertinya belum terlihat makanan, minuman, atau label gizi di foto ini. Arahkan kamera lebih dekat ya!',
          notFoodReasonEn:
            parsed.notFoodReasonEn ||
            'No clear food, beverage, or nutrition label was detected. Try taking a closer shot!',
        });
      }

      const reconciled = reconcileFullScanAnalysis(parsed, indonesianMenuCatalog);
      return res.status(200).json({
        isFoodDetected: true,
        engine: 'gemini-interactions',
        model: SCAN_MODEL,
        analysis: reconciled,
      });
    } catch (err) {
      const status = Number(err?.status || 500);
      const msg = String(err?.message || 'Gagal menganalisis foto makanan.');
      console.error('[Nutrio AI Scan error]', msg);
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          status === 429
            ? 'Batas permintaan AI sementara penuh. Tunggu beberapa detik lalu coba pindai lagi.'
            : status === 401 || status === 403
              ? 'Kunci API Gemini perlu diperiksa di pengaturan Secrets.'
              : `Analisis AI gagal: ${msg.slice(0, 180)}`,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nutrio server listening on http://localhost:${PORT}`);
  });
}

startServer();
