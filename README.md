<div align="center">

# 🌱 Nutrio Use Curriculum Kemenkes & ESG Indonesia 🥗

### *Eat balanced, love the planet — made visual, friendly, and practical for everyday Indonesia* 🇮🇩✨

[![Bilingual](https://img.shields.io/badge/Language-ID%20%7C%20EN-A8D5BA?style=for-the-badge&logoColor=2D4A3E)](https://github.com/lutviabdullah/nutrio2026-)
[![React 18](https://img.shields.io/badge/React-18-B8E0D2?style=for-the-badge&logo=react&logoColor=2D4A3E)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5-D6EADF?style=for-the-badge&logo=vite&logoColor=2D4A3E)](https://vitejs.dev/)
[![Firebase v13](https://img.shields.io/badge/Firebase-v13.5-FDE2B8?style=for-the-badge&logo=firebase&logoColor=6B4226)](https://firebase.google.com/)
[![Kemenkes 2026](https://img.shields.io/badge/Kemenkes%20RI-2026-F9C6C9?style=for-the-badge&logoColor=6B2D38)](#kemenkes-ri-2026-nutrition-curriculum)
[![OJK TKBI v3](https://img.shields.io/badge/OJK%20TKBI-v3%20(2026)-C7E8CA?style=for-the-badge&logoColor=245536)](#indonesia-eco-nutri-esg-parameters)

<p>
  <a href="#-core-features">✨ Features</a> •
  <a href="#-how-nutrio-works">🗺️ Flow</a> •
  <a href="#-firebase-architecture">🔥 Firebase</a> •
  <a href="#-tech-stack">🎨 Tech Stack</a> •
  <a href="#-local-development">🚀 Quick Start</a> •
  <a href="#-configuration">⚙️ Config</a>
</p>

</div>

---

> [!TIP]
> **Hi, I'm Piri! 🌿** Nutrio is a mobile-first bilingual web app (**Bahasa Indonesia / English**) built with React and Vite to turn **Kemenkes RI 2026 balanced nutrition standards** and **Indonesia ESG food sustainability frameworks** into joyful, everyday habits.

---

## ✨ Core Features

<details open>
<summary><b>🥗 1. Kemenkes RI 2026 Nutrition Curriculum</b></summary>

<br>

- **Nutri Level A to D** grading (`KMK No. HK.01.07/MENKES/301/2026`)
- **Daily G4 G1 L5 Monitor**:
  | Nutrient | Daily Limit | Friendly Reminder |
  | :--- | :---: | :--- |
  | 🍬 **Gula (Sugar)** | `≤ 50 g` | Max 4 tbsp / day |
  | 🧂 **Garam (Salt)** | `≤ 5 g` (`2,000 mg` sodium) | Max 1 tsp / day |
  | 🧈 **Lemak (Fat)** | `≤ 67 g` | Max 5 tbsp / day |
- **Interactive *Isi Piringku* Plate Builder**:
  `1/3` local staples · `1/3` vegetables · `1/6` protein · `1/6` fruit · `8 cups` water 💧
- **Inclusive AKG / RDA Targets** (`Permenkes No. 28/2019`) & Kemenkes BMI (**IMT**) check

</details>

<details>
<summary><b>🌍 2. 9 Indonesia Eco-Nutri ESG Parameters (E 50% · S 30% · G 20%)</b></summary>

<br>

- Aligned with **OJK TKBI Version 3 (2026)**, **POJK No. 51/POJK.03/2017**, **PSPK 1–2**, **Permen LH/BPLH 7 & 11/2026**, and the **Bappenas FLW 2045 Roadmap**:
  - 🟢 **`Hijau / Sandi 3`** — Low-footprint, local, sustainable choice
  - 🟡 **`Transisi / Sandi 2`** — Moderate impact with room for easy swaps
  - 🔴 **`Perlu Perbaikan / Sandi 1`** — High footprint or ultra-processed
- **Interactive ESG Modifier Switches**: toggle `Reusable container`, `Zero leftovers`, `Add local veggies`, `Steamed/grilled`, and `Local farmer/SME` to see your score update live, plus dish-vs-dish comparison!

</details>

<details>
<summary><b>🍛 3. 43-Item TKPI Indonesia Catalog</b></summary>

<br>

- Regional Indonesian meals & drinks across **9 TKPI food groups** from Sumatra to Papua 🏝️
- Includes energy (`kkal`), macros, micronutrients (`Ca`, `Fe`, `Vitamin C`), and per-serving **carbon & water footprints**

</details>

<details>
<summary><b>📸 4. AI Food Picture Scanner</b></summary>

<br>

- Supports **camera upload**, **gallery upload**, **live camera (`getUserMedia`)**, **6 Indonesian sample SVG photos**, and **serving size adjustment (`0.5x` to `2x`)** with one-tap logging into Today's Meal Log.
- **3 Recognition Engines** (with automatic on-device fallback):
  | Engine | How It Works |
  | :--- | :--- |
  | ⚡ **`Lokal`** | Instant on-device visual + TKPI matching (works offline!) |
  | 🔥 **`Firebase AI`** | Firebase AI Logic (`firebase/ai`) with structured JSON schema |
  | ✨ **`Gemini`** | Optional personal API key via `@google/genai` |

</details>

<details>
<summary><b>📚 5. Interactive PDF Curriculum & Applied Challenges</b></summary>

<br>

- **5 structured learning modules** with **Myth vs Fact** cards and quick comprehension micro-checks
- **Client-side A4 PDF workbook & single-module worksheet exports** (`Unduh PDF` / `PDF Modul`)
- **Apply challenges directly from PDF**: re-upload any downloaded Nutrio PDF into `Impor PDF` or enter a worksheet code to sync live with Today's Meal Log, *Isi Piringku*, ESG Audit simulations, and Daily Habits:

| Code | Challenge Focus |
| :---: | :--- |
| `CH-GGL` | Sugar, Salt & Fat (G4 G1 L5) balance |
| `CH-PIRING` | *Isi Piringku* balanced plate |
| `CH-LOKAL` | Local Indonesian ingredients & TKPI diversity |
| `CH-TKBI` | OJK TKBI v3 green food choices |
| `CH-FLW` | Zero Food Loss & Waste (Bappenas 2045) |
| `CH-ALL` | Complete 5-module challenge pack 🎉 |

</details>

<details>
<summary><b>☁️ 6. Optional Firebase Cloud Sync (Web SDK v13)</b></summary>

<br>

- Works **100% offline** in `localStorage` out of the box.
- Signing in (**Email/Password** or **Google**) unlocks cloud sync for your profile, today's meal logs, catalog, and published education content.
- Cloud meal logs are **read-only** in the app (marked with a `Cloud` badge) because `firestore.rules` enforces append-only integrity.

</details>

---

## 🗺️ How Nutrio Works

```mermaid
flowchart LR
  A["📸 Snap Meal or Pick TKPI Dish"] --> B["🤖 AI & TKPI Engine"]
  B --> C["🥗 Kemenkes 2026\nNutri Level + G4 G1 L5"]
  B --> D["🌍 Indonesia ESG\nOJK TKBI v3 Score"]
  C --> E["📔 Daily Diary & Habits"]
  D --> E
  E --> F["📚 PDF Challenges & Cloud Sync"]
```

---

## 🔥 Firebase Architecture

<details>
<summary><b>Click to inspect SDK, Firestore Enterprise & Pipeline details</b></summary>

<br>

- **SDK**: `firebase@^13.5.0`
- **`src/firebaseClient.js`**:
  - Single app instance with env overrides (`VITE_FIREBASE_*`)
  - HMR-safe `initializeFirestore` with persistent multi-tab IndexedDB cache on database `nutrio`
  - Optional Emulator Suite connection, lazy **App Check** (reCAPTCHA Enterprise), and lazy **Firebase AI Logic** (`getAI` + `GoogleAIBackend`, default model `gemini-4-hydrogen`)
- **`src/services/firebaseService.js`**:
  - Auth helpers (Email, Google popup, sign out, localized error messages)
  - Rules-compliant profile writes (exact 4 keys)
  - `meal_logs` transactions copying values directly from `food_catalog` to match `firestore.rules`
- **Firestore Enterprise Edition** (`nutrio`, `asia-southeast1`):
  - One-shot reads use **Pipelines** (`firebase/firestore/pipelines`) for `food_catalog` and published `education`
  - Real-time `onSnapshot` listeners stay active for catalog, profile, and today's meal logs for live multi-tab updates and offline cache reads
  - `firestore.indexes.json` uses `SPARSE_ANY` density

</details>

---

## 🎨 Tech Stack

| Layer | Tools |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Lucide Icons, Botanical Pastel mobile-first UI (`430px` max shell) |
| **AI & PDF** | Firebase AI Logic (`firebase/ai`), optional `@google/genai`, pure client-side PDF 1.4 engine (`src/utils/curriculumPdf.js`) |
| **Backend (Optional)** | Firebase Auth & Cloud Firestore Enterprise (`.firebaserc`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`) |

---

## 🚀 Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Build for production and preview locally:

```bash
npm run build
npm run preview
```

---

## ⚙️ Configuration

Copy `.env.example` to `.env.local` to connect your own Firebase project (empty values fall back to the bundled `nutrioproject` config):

<details>
<summary><b>View Environment Variables & Emulator Suite Ports</b></summary>

<br>

| Variable | Purpose |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Firebase web app config |
| `VITE_FIREBASE_DATABASE_ID` | Firestore database ID (default `nutrio`) |
| `VITE_FIREBASE_AI_MODEL` | Firebase AI Logic model (default `gemini-4-hydrogen`) |
| `VITE_FIREBASE_APPCHECK_SITE_KEY` | Optional reCAPTCHA Enterprise site key for App Check |
| `VITE_FIREBASE_USE_EMULATORS` | Set `true` to use the local Emulator Suite |

**Firebase Emulator Suite Ports (`firebase.json`)**: Auth `9099` · Firestore `8080` · Hosting `5000`

```bash
npx -y firebase-tools@latest emulators:start
```

> [!NOTE]
> Enable **Google Sign-In** and **Firebase AI Logic** in your Firebase Console before testing live cloud features.

</details>

---

## 🌿 Mini Daily Nutrio Check-In

Try checking off today's eco-nutrition habits right here:

- [ ] 💧 Drank 8 glasses of plain water today
- [ ] 🥗 Built a balanced *Isi Piringku* meal
- [ ] 🍬 Stayed under **G4 G1 L5** sugar, salt, and fat limits
- [ ] ♻️ Zero leftovers & reusable container for lunch

<div align="center">
  <sub>Made with 💚 for healthier plates and a greener Indonesia.</sub>
</div>
