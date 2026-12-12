import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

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

const FOOD_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isFoodDetected: {
      type: Type.BOOLEAN,
      description: 'True if the image clearly contains food, snacks, or beverages.',
    },
    notFoodReasonId: {
      type: Type.STRING,
      description: 'Friendly Indonesian explanation if no food is visible.',
    },
    notFoodReasonEn: {
      type: Type.STRING,
      description: 'Friendly English explanation if no food is visible.',
    },
    matchedCatalogId: {
      type: Type.STRING,
      description: 'Closest catalog ID from the provided list if it matches well, otherwise "custom".',
    },
    confidence: {
      type: Type.INTEGER,
      description: 'Confidence score from 0 to 100.',
    },
    dishNameId: {
      type: Type.STRING,
      description: 'Clear Indonesian dish name (e.g. Nasi Putih, Ayam Goreng & Sayur Bayam).',
    },
    dishNameEn: {
      type: Type.STRING,
      description: 'Clear English dish name.',
    },
    subtitleId: {
      type: Type.STRING,
      description: 'Short Indonesian list of visible ingredients/cooking method.',
    },
    subtitleEn: {
      type: Type.STRING,
      description: 'Short English list of visible ingredients/cooking method.',
    },
    servingLabelId: {
      type: Type.STRING,
      description: 'Indonesian serving description e.g. 1 piring sedang (340 g).',
    },
    servingLabelEn: {
      type: Type.STRING,
      description: 'English serving description e.g. 1 medium plate (340 g).',
    },
    estimatedGrams: {
      type: Type.NUMBER,
      description: 'Estimated total edible weight in grams.',
    },
    components: {
      type: Type.ARRAY,
      description: 'Individual food items spotted on the plate or glass.',
      items: {
        type: Type.OBJECT,
        properties: {
          nameId: { type: Type.STRING },
          nameEn: { type: Type.STRING },
          grams: { type: Type.NUMBER },
          caloriesKcal: { type: Type.NUMBER },
          carbsG: { type: Type.NUMBER },
          proteinG: { type: Type.NUMBER },
          fatG: { type: Type.NUMBER },
          fiberG: { type: Type.NUMBER },
          sugarG: { type: Type.NUMBER },
          sodiumMg: { type: Type.NUMBER },
          plateGroup: {
            type: Type.STRING,
            description: 'One of: pokok, sayur, lauk, buah, minuman, bumbu',
          },
        },
        required: ['nameId', 'grams', 'caloriesKcal', 'carbsG', 'proteinG', 'fatG'],
      },
    },
    caloriesKcal: { type: Type.NUMBER },
    carbsG: { type: Type.NUMBER },
    proteinG: { type: Type.NUMBER },
    fatG: { type: Type.NUMBER },
    saturatedFatG: { type: Type.NUMBER },
    fiberG: { type: Type.NUMBER },
    sugarG: { type: Type.NUMBER },
    sodiumMg: { type: Type.NUMBER },
    calciumMg: { type: Type.NUMBER },
    ironMg: { type: Type.NUMBER },
    vitaminCMg: { type: Type.NUMBER },
    isiPiringku: {
      type: Type.OBJECT,
      properties: {
        pokok: { type: Type.NUMBER },
        sayur: { type: Type.NUMBER },
        lauk: { type: Type.NUMBER },
        buah: { type: Type.NUMBER },
      },
      required: ['pokok', 'sayur', 'lauk', 'buah'],
    },
    co2eKg: { type: Type.NUMBER },
    waterFootprintL: { type: Type.NUMBER },
    flwRiskPct: { type: Type.NUMBER },
    plantProteinRatio: { type: Type.NUMBER },
    localFarmerPct: { type: Type.NUMBER },
    visualCuesId: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 concise Indonesian visual observations explaining portion & cooking style.',
    },
    visualCuesEn: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    friendlyTipId: {
      type: Type.STRING,
      description: 'Warm, relatable everyday Indonesian nutrition & earth-friendly tip.',
    },
    friendlyTipEn: {
      type: Type.STRING,
      description: 'Warm, relatable everyday English nutrition & earth-friendly tip.',
    },
    suggestedSwapId: {
      type: Type.STRING,
      description: 'One practical Indonesian food/drink swap to make the meal healthier or greener.',
    },
    suggestedSwapEn: {
      type: Type.STRING,
    },
  },
  required: [
    'isFoodDetected',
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

function sanitizeReconciledAnalysis(raw) {
  const components = Array.isArray(raw?.components)
    ? raw.components
        .filter((c) => c && typeof c.nameId === 'string' && Number(c.grams) > 0)
        .map((c) => {
          const carbsG = Math.max(0, Number(c.carbsG || 0));
          const proteinG = Math.max(0, Number(c.proteinG || 0));
          const fatG = Math.max(0, Number(c.fatG || 0));
          const atwater = Math.round(carbsG * 4 + proteinG * 4 + fatG * 9);
          const rawKcal = Math.max(0, Math.round(Number(c.caloriesKcal || 0)));
          const caloriesKcal =
            rawKcal > 0 && Math.abs(rawKcal - atwater) <= Math.max(35, atwater * 0.25)
              ? rawKcal
              : Math.max(rawKcal, atwater);

          return {
            nameId: String(c.nameId).trim(),
            nameEn: String(c.nameEn || c.nameId).trim(),
            grams: Math.max(1, Math.round(Number(c.grams || 50))),
            caloriesKcal,
            carbsG: Number(carbsG.toFixed(1)),
            proteinG: Number(proteinG.toFixed(1)),
            fatG: Number(fatG.toFixed(1)),
            fiberG: Number(Math.max(0, Number(c.fiberG || 0)).toFixed(1)),
            sugarG: Number(Math.max(0, Number(c.sugarG || 0)).toFixed(1)),
            sodiumMg: Math.max(0, Math.round(Number(c.sodiumMg || 0))),
            plateGroup: ['pokok', 'sayur', 'lauk', 'buah', 'minuman', 'bumbu'].includes(c.plateGroup)
              ? c.plateGroup
              : 'lauk',
          };
        })
    : [];

  let carbsG = Math.max(0, Number(raw?.carbsG || 0));
  let proteinG = Math.max(0, Number(raw?.proteinG || 0));
  let fatG = Math.max(0, Number(raw?.fatG || 0));
  let fiberG = Math.max(0, Number(raw?.fiberG || 0));
  let sugarG = Math.max(0, Number(raw?.sugarG || 0));
  let sodiumMg = Math.max(0, Math.round(Number(raw?.sodiumMg || 0)));
  let estimatedGrams = Math.max(10, Math.round(Number(raw?.estimatedGrams || 0)));

  if (components.length > 0) {
    const sumGrams = components.reduce((s, c) => s + c.grams, 0);
    const sumCarbs = components.reduce((s, c) => s + c.carbsG, 0);
    const sumProtein = components.reduce((s, c) => s + c.proteinG, 0);
    const sumFat = components.reduce((s, c) => s + c.fatG, 0);
    const sumFiber = components.reduce((s, c) => s + c.fiberG, 0);
    const sumSugar = components.reduce((s, c) => s + c.sugarG, 0);
    const sumSodium = components.reduce((s, c) => s + c.sodiumMg, 0);

    if (sumGrams > 0) estimatedGrams = sumGrams;
    if (sumCarbs + sumProtein + sumFat > 0) {
      carbsG = Number(sumCarbs.toFixed(1));
      proteinG = Number(sumProtein.toFixed(1));
      fatG = Number(sumFat.toFixed(1));
      if (sumFiber > 0) fiberG = Number(sumFiber.toFixed(1));
      if (sumSugar > 0) sugarG = Number(sumSugar.toFixed(1));
      if (sumSodium > 0) sodiumMg = Math.round(sumSodium);
    }
  }

  // Enforce FatSecret / Atwater energy consistency (4 kcal/g carb, 4 kcal/g protein, 9 kcal/g fat)
  const atwaterTotal = Math.round(carbsG * 4 + proteinG * 4 + fatG * 9);
  const rawTotalKcal = Math.max(0, Math.round(Number(raw?.caloriesKcal || 0)));
  const caloriesKcal =
    atwaterTotal > 0 && Math.abs(rawTotalKcal - atwaterTotal) > Math.max(30, atwaterTotal * 0.18)
      ? atwaterTotal
      : rawTotalKcal || atwaterTotal;

  return {
    ...raw,
    components,
    estimatedGrams,
    caloriesKcal,
    carbsG: Number(carbsG.toFixed(1)),
    proteinG: Number(proteinG.toFixed(1)),
    fatG: Number(fatG.toFixed(1)),
    saturatedFatG: Number(Math.max(0, Number(raw?.saturatedFatG ?? fatG * 0.32)).toFixed(1)),
    fiberG: Number(fiberG.toFixed(1)),
    sugarG: Number(sugarG.toFixed(1)),
    sodiumMg,
    calciumMg: Math.max(0, Math.round(Number(raw?.calciumMg || 65))),
    ironMg: Number(Math.max(0, Number(raw?.ironMg || 2.1)).toFixed(1)),
    vitaminCMg: Math.max(0, Math.round(Number(raw?.vitaminCMg || 10))),
    co2eKg: Number(Math.max(0.05, Number(raw?.co2eKg || 0.65)).toFixed(2)),
    waterFootprintL: Math.max(20, Math.round(Number(raw?.waterFootprintL || 320))),
    flwRiskPct: Math.max(2, Math.min(45, Math.round(Number(raw?.flwRiskPct || 10)))),
    plantProteinRatio: Math.max(0, Math.min(100, Math.round(Number(raw?.plantProteinRatio || 50)))),
    localFarmerPct: Math.max(20, Math.min(100, Math.round(Number(raw?.localFarmerPct || 88)))),
    confidence: Math.max(30, Math.min(99, Math.round(Number(raw?.confidence || 88)))),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    });
  });

  app.post('/api/analyze-food', async (req, res) => {
    try {
      const { imageBase64, mimeType, userHint = '', catalogIndex = '' } = req.body || {};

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
            'Kunci Gemini AI di server belum tersedia. Periksa pengaturan Secrets atau gunakan pencarian manual Daftar Makanan.',
        });
      }

      const prompt = [
        'Anda adalah ahli gizi klinis Indonesia dan spesialis database FatSecret Indonesia (fatsecret.co.id) serta TKPI Kemenkes RI 2026.',
        'Tugas Anda: analisis foto makanan/minuman ini dengan sangat akurat.',
        'Aturan penting:',
        '1. Periksa dulu apakah foto benar-benar berisi makanan atau minuman (isFoodDetected). Jika bukan makanan (misal wajah, meja kosong, teks, pemandangan), set isFoodDetected = false dan beri penjelasan ramah.',
        '2. Identifikasi SETIAP komponen makanan/lauk/sayur/minuman yang terlihat di piring atau gelas secara terpisah di array `components` (misalnya: Nasi Putih 150g, Ayam Goreng 85g, Tempe Goreng 45g, Sayur Bayam 70g, Sambal 15g).',
        '3. Gunakan takaran porsi realistis Indonesia (piring warteg, mangkuk bakso, potong tahu/tempe, gelas es kopi) dan angka gizi yang akurat mengikuti standar FatSecret Indonesia & TKPI Kemenkes RI.',
        '4. Pastikan kalori konsisten dengan rumus Atwater: kalori ≈ (karbohidrat × 4) + (protein × 4) + (lemak × 9). Jangan melebih-lebihkan atau meremehkan minyak goreng, santan, kuah, dan gula pada minuman manis.',
        '5. Cocokkan dengan `matchedCatalogId` dari daftar katalog di bawah HANYA jika foto adalah 1 menu yang sangat cocok. Jika foto berupa nasi campur/warteg/kombinasi khusus atau tidak ada di daftar, isi matchedCatalogId = "custom".',
        '6. Untuk friendlyTipId dan suggestedSwapId, gunakan bahasa Indonesia sehari-hari yang hangat, ceria, praktis, dan relate untuk anak kos/keluarga Indonesia (hindari jargon regulasi yang terlalu kaku).',
        userHint ? `Petunjuk tambahan dari pengguna: "${String(userHint).slice(0, 220)}"` : '',
        catalogIndex ? `Daftar ID Katalog Nutrio:\n${String(catalogIndex).slice(0, 3500)}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMime,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: FOOD_ANALYSIS_SCHEMA,
        },
      });

      const rawText = (response.text || '').trim();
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
            'Hmm, sepertinya belum terlihat makanan atau minuman di foto ini. Coba arahkan kamera lebih dekat ke piring ya!',
          notFoodReasonEn:
            parsed.notFoodReasonEn ||
            'No clear food or beverage was detected in this photo. Try taking a closer shot of your meal!',
        });
      }

      const reconciled = sanitizeReconciledAnalysis(parsed);
      return res.status(200).json({
        isFoodDetected: true,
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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nutrio server listening on http://localhost:${PORT}`);
  });
}

startServer();
