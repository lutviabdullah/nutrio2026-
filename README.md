<div align="center">

  <h1>🥗🌱 Nutrio - Nutrition Intelligence Apps </h1>
  <p><strong>AI-Powered Nutrition Intelligence, Kemenkes <em>Isi Piringku</em> Curriculum & Planetary ESG Food Companion</strong></p>
  <p><em>A full-stack Progressive Web App (PWA) helping Southeast Asian students and young adults scan meals with AI, align portions with Indonesian Ministry of Health guidelines, and evaluate the environmental footprint of everyday food choices.</em></p>

  <p>
    <img src="https://img.shields.io/badge/React-18+-2E6F5E?style=for-the-badge&logo=react&logoColor=FAF9F6" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript_%26_JS-Full_Stack-D97742?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-PWA_Ready-182622?style=for-the-badge&logo=vite&logoColor=FAF9F6" alt="Vite" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Rules-D97742?style=for-the-badge&logo=firebase&logoColor=white" alt="Firebase" />
    <img src="https://img.shields.io/badge/Domain-Public_Health_%26_ESG-2E6F5E?style=for-the-badge&logo=leaflet&logoColor=white" alt="Public Health & ESG" />
  </p>

  <p>
    <a href="#-core-pillars">Core Pillars</a> •
    <a href="#-system--firebase-architecture">System Architecture</a> •
    <a href="#-interactive-feature-explorer">Interactive Explorer</a> •
    <a href="#-firebase-data-model--security">Firebase & Security</a> •
    <a href="#-repository-anatomy">Project Structure</a> •
    <a href="#-quickstart--testing">Quickstart & Tests</a>
  </p>

</div>

---

## 🎯 Core Pillars

**Nutrio 2026** bridges clinical nutrition science, behavioral gamification, and sustainability telemetry inside an installable mobile-first PWA (`manifest.webmanifest`) backed by a Node/TypeScript API (`server.ts`) and Cloud Firestore:

| Pillar | What It Solves | Key Modules in Codebase |
| :--- | :--- | :--- |
| **1. 📸 AI Meal Scanner & Macro Engine** | Eliminates manual calorie logging friction by analyzing meal photos, estimating portions, and surfacing macro/micronutrient breakdowns. | `FoodPhotoScanner.jsx`, `aiFoodAnalyzer.js`, `nutritionScanEngine.js`, `FatSecretNutritionCard.jsx`, `fatSecretCalc.js` |
| **2. 🍽️ Kemenkes *Isi Piringku* Curriculum** | Translates Indonesian Ministry of Health balanced-plate guidelines into visual portion modeling, interactive quizzes, and downloadable PDF guides. | `IsiPiringkuPlate.jsx`, `InteractiveCurriculum.jsx`, `kemenkesCurriculum.js`, `curriculumModules.js`, `curriculumPdf.js` |
| **3. 🌍 ESG & Planetary Food Telemetry** | Connects personal dietary choices to carbon, water, and food-waste impacts contextualized for Indonesian food systems. | `EsgGiziView.jsx`, `esgIndonesia.js`, `esgRelatable.js`, `FoodCatalogView.jsx`, `foodCatalog.js` |
| **4. 🔥 Cloud Persistence & Mascot Engagement** | Syncs scan logs, learning progress, and user profiles securely via Firestore rules while keeping daily habits approachable through `NutrioMascot`. | `firebaseClient.js`, `firebaseService.js`, `firestore.rules`, `HomeDashboard.jsx`, `NutrioMascot.jsx` |

---

## 🧭 System & Firebase Architecture

```mermaid
flowchart TD
    subgraph Client["📱 React + Vite PWA Frontend (src/)"]
        UI["🏡 HomeDashboard & NutrioMascot"]
        SCAN["📸 FoodPhotoScanner & FatSecretNutritionCard"]
        CURR["🍽️ IsiPiringkuPlate & InteractiveCurriculum"]
        ESG["🌱 EsgGiziView & FoodCatalogView"]
        I18N["🌐 Multi-Language Dictionary (data/i18n.js)"]
    end

    subgraph Engines["⚙️ Client Computation & PDF Engines (src/utils/)"]
        E1["aiFoodAnalyzer.js & nutritionScanEngine.js"]
        E2["fatSecretCalc.js"]
        E3["curriculumPdf.js"]
    end

    subgraph Backend["🖥️ API & Cloud Data Layer"]
        SRV["⚡ server.ts (TypeScript Backend Service)"]
        FB["🔥 firebaseClient.js & firebaseService.js"]
        DB[("🗄️ Cloud Firestore<br/>(FIREBASE_DATA_MODEL.md)")]
        SEC["🛡️ firestore.rules & firestore.indexes.json"]
    end

    I18N --> Client
    UI --> SCAN & CURR & ESG
    SCAN --> E1 & E2
    CURR --> E3
    E1 <--> SRV
    Client <--> FB
    FB <--> DB
    SEC -.-> DB

    style Client fill:#FAF9F6,stroke:#2E6F5E,color:#182622
    style Engines fill:#FAF9F6,stroke:#D97742

##Anatomy
nutrio2026-/
├── index.html                        # PWA shell & viewport entry
├── server.ts                         # TypeScript backend service for AI meal analysis
├── package.json                      # Dependencies & build/test scripts
├── vite.config.js                    # Vite bundler configuration
├── .env.example                      # Required environment variable template
├── FIREBASE_DATA_MODEL.md            # Firestore collection & schema specification
├── firebase.json                     # Firebase Hosting & Firestore deployment config
├── firestore.rules                   # Declarative Firestore security rules
├── firestore.indexes.json            # Composite Firestore query indexes
├── public/
│   └── manifest.webmanifest          # Progressive Web App manifest
└── src/
    ├── main.jsx                      # React root mount
    ├── App.jsx                       # Application routing & global state orchestration
    ├── styles.css                    # Custom neomorphic & botanical styling tokens
    ├── firebaseClient.js             # Firebase SDK initialization
    ├── services/
    │   └── firebaseService.js        # Firestore CRUD operations & auth sync
    ├── components/
    │   ├── HomeDashboard.jsx         # Daily nutrition & ESG summary hub
    │   ├── FoodPhotoScanner.jsx      # AI camera/upload meal scanning interface
    │   ├── FatSecretNutritionCard.jsx# Structured macro & serving breakdown card
    │   ├── FoodCatalogView.jsx       # Searchable Indonesian food database view
    │   ├── IsiPiringkuPlate.jsx      # Interactive Kemenkes balanced-plate visualizer
    │   ├── InteractiveCurriculum.jsx # Guided health & nutrition learning modules
    │   ├── EsgGiziView.jsx           # Planetary nutrition & ESG impact dashboard
    │   ├── NutrioMascot.jsx          # Custom animated SVG mascot companion
    │   └── ProfileView.jsx           # User goals, preferences & progress stats
    ├── data/
    │   ├── foodCatalog.js            # Curated food nutrition & sustainability dataset
    │   ├── kemenkesCurriculum.js     # Indonesian Ministry of Health guidelines data
    │   ├── curriculumModules.js      # Structured lesson & quiz content
    │   ├── esgIndonesia.js           # Regional food system ESG benchmarks
    │   ├── esgRelatable.js           # Everyday environmental impact conversions
    │   └── i18n.js                   # Bilingual UI & nutrition terminology dictionary
    └── utils/
        ├── aiFoodAnalyzer.js         # AI vision prompt & response parser
        ├── nutritionScanEngine.js    # Core nutrient aggregation & scoring logic
        ├── fatSecretCalc.js          # Serving & macro calculation helpers
        ├── curriculumPdf.js          # Client-side PDF summary generator
        └── *.test.ts                 # Automated unit tests for scan, calc & ESG engines

        ##QUICKSTART TESTING
# Clone the repository
git clone [https://github.com/lutviabdullah/nutrio2026-.git](https://github.com/lutviabdullah/nutrio2026-.git)
cd nutrio2026-

# Install dependencies (supports npm or bun)
npm install

# Copy environment template and add your Firebase & AI API keys
cp .env.example .env

##run locally
# Start the Vite frontend development server
npm run dev
