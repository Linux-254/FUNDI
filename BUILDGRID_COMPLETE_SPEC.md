# BuildGrid — Complete System, Design, Appflow, Payflow, Security & Database Technical Specification (Replication Blueprint)

> **Purpose:** This specification documents every verified detail of the **BuildGrid** platform as implemented in the repository (`server.ts`, `src/`, and `packages/escrow-core/`), alongside the normalized production PostgreSQL Database Technical Requirements Document (TRD). A software engineer can use this single document to build an exact functional, visual, financial, and architectural replica.

---

## Table of Contents

1. [Product Vision, Market Positioning & Non-Liability Rules](#1-product-vision-market-positioning--non-liability-rules)
2. [Tech Stack, Dependencies, Scripts & Environment Config](#2-tech-stack-dependencies-scripts--environment-config)
3. [Visual Design System, Palette, Typography, Textures & Motion](#3-visual-design-system-palette-typography-textures--motion)
4. [UI/UX Architecture, Grid Discipline & Navigation Topology](#4-uiux-architecture-grid-discipline--navigation-topology)
5. [Complete Route Map & File-by-File Inventory](#5-complete-route-map--file-by-file-inventory)
6. [End-to-End Application Flows (`Appflow`)](#6-end-to-end-application-flows-appflow)
7. [Payment Flow (`Payflow`), Hamilton Waterfall Engine & Engineering Formulas](#7-payment-flow-payflow-hamilton-waterfall-engine--engineering-formulas)
8. [Roles, RBAC Governance & Contact Privacy Masking](#8-roles-rbac-governance--contact-privacy-masking)
9. [Backend REST API Contract, AI Schemas, Rate Limiting & Security](#9-backend-rest-api-contract-ai-schemas-rate-limiting--security)
10. [Database Technical Requirements Document (TRD) & Production SQL Schema](#10-database-technical-requirements-document-trd--production-sql-schema)
11. [Replication & Verification Runbook](#11-replication--verification-runbook)

---

## 1. Product Vision, Market Positioning & Non-Liability Rules

### 1.1 Platform Identity & Expansion Strategy
- **Brand Name:** `BuildGrid` (`BUILDGRID.` / `BUILDGRID PLAN` / `BUILDGRID PAY` / `BUILDGRID MARKET` / `BUILDGRID SITE` / `BUILDGRID HOMES` / `BUILDGRID SAFE` / `BUILDGRID PRO` / `BUILDGRID ADMIN`).
- **Geographic Model:** Launches in **Kenya** (default currency `KES`, county/ward selectors, BORAQS/EBK/NCA/NEMA regulatory rules) with multi-currency (`KES`, `USD`, `NGN`, `GHS`, `ZAR` supported in Paystack checkout; `1 USD = 130 KES` display conversion) designed for global expansion without rebranding.
- **Four Core Pillars:**
  1. **Plan & Estimate (`SmartBriefWizardPage`, `InstantEstimator`):** Layman-friendly construction scope builder supporting unlimited floors, per-floor unit mixes, interior room sizes, and AI budget + timeline estimation.
  2. **Hire & Source (`MarketplacePage`):** Three-tab marketplace uniting **Verified Pros & Freelancers** (architects, structural engineers, QS, vetted fundis), **Machinery Hire** (excavators, cranes, mixers), and **Building Materials Store** (cement, rebar, finishes) with a multi-item Paystack cart.
  3. **Track Execution (`ProjectDashboardPage`, `ProjectWorkspacePage`):** Project tracking by start date, duration (weeks), target completion date, completion %, estimated vs. verified spend, stage-gated **Paystack** disbursements (replacing custom escrow fund custody), daily site logs, crew attendance, procurement RFQs, and interactive team messaging.
  4. **Homes Marketplace (`FundiHomesPage`):** Jiji-inspired clarity upgraded with 2026 editorial Bento UX for **Buy**, **Rent**, and **Short Let** across apartments, houses/villas, studios/bedsitters, townhouses, commercial spaces, and land plots—featuring AI home preference matching and Paystack holding/viewing reservations.

### 1.2 Architectural Safeguards & Deliberate Scope Boundaries
- **No Platform Custody / Escrow Holding:** BuildGrid does **not** hold user deposits in a custom platform custody bank account in production checkout. Stage payments, supply carts, and home holding deposits execute directly through **Paystack** (`M-Pesa / Mobile Money / Card / Bank Transfer`) with deterministic split calculations (`packages/escrow-core`).
- **Non-Liability on Estimates & Site Photos:**
  - Every AI or algorithmic budget estimate displays a non-liability disclaimer confirming figures are planning guides requiring verification by a qualified Quantity Surveyor (QS) or engineer against approved site drawings.
  - Site progress photography is documented strictly as visual project tracking (`SiteLogEntry` / `ProjectDashboard`) without platform liability guarantees on physical structural execution.
- **Privacy Masking (`contactMasked`):** Verified professionals, freelancers, and property sellers display masked registration badges (`api.maskLicenseBadge`: truncates last 3 characters with `***` when `length > 8`) and masked phone numbers (`mpesaPhoneMasked`) publicly until booking/payment confirmation or explicit CTO Admin override (`canViewPrivateContacts: true`).
- **Deferred Features:** Heavy 2D/3D CAD blueprint editing (`/blueprint`, `/design`, `/design-studio`) redirects cleanly to `/app/projects/new`. Live hardware IoT sensor streaming (`src/components/iot/IoTHealth.tsx`) is excluded from the active 11-section workspace (`TOCNavigation`).

---

## 2. Tech Stack, Dependencies, Scripts & Environment Config

### 2.1 Runtime & Dependencies (`package.json`)
| Layer | Package | Exact Version | Purpose |
| :--- | :--- | :--- | :--- |
| Frontend Framework | `react`, `react-dom` | `^19.0.1` | React 19 SPA |
| Routing | `react-router-dom` | `^7.18.4` | Client-side routing (`BrowserRouter`) |
| Animation | `motion` | `^12.23.24` | Framer Motion (`MotionConfig`, `AnimatePresence`, scroll transforms) |
| Styling | `tailwindcss`, `@tailwindcss/vite` | `^4.3.3` | Tailwind CSS v4 (`@import "tailwindcss";`) |
| Charts | `recharts` | `^3.10.1` | Analytics charts (`ProjectHealthChart`, `ProjectGanttChart`) |
| Icons | `lucide-react` | `^0.546.0` | Uniform 2px architectural stroke icons |
| Feedback Effects | `canvas-confetti` | `^1.9.4` | Milestone/scope launch confirmation burst |
| Backend Server | `express` | `^4.21.2` | API routes, security headers, rate limiter, Vite SSR/dev host |
| AI SDK | `@google/genai` | `^3.6.1` | Server-side Gemini structured JSON generation (`gemini-4-hydrogen`) |
| Env Loading | `dotenv` | `^17.2.3` | Loads `.env` variables in `server.ts` |
| Build & Dev Tooling | `vite` (`^8.3.0`), `@vitejs/plugin-react` (`^6.1.1`), `tsx` (`^4.21.0`), `typescript` (`^7.0.2`), `autoprefixer` (`^10.4.21`), `esbuild` (`^0.25.0`) | — | TypeScript compilation, Vite bundling, TS server execution |

### 2.2 NPM Scripts (`package.json`)
```json
{
  "dev": "tsx server.ts",
  "start": "NODE_ENV=production tsx server.ts",
  "build": "vite build",
  "preview": "vite preview",
  "clean": "rm -rf dist server.js",
  "lint": "tsc --noEmit"
}
```

### 2.3 Server & Build Configuration
- **`vite.config.ts`:**
  - Plugins: `react()`, `tailwindcss()`
  - Alias: `'@': path.resolve(__dirname, '.')`
  - Server binds `host: '0.0.0.0'`, `port: 3000`.
  - Respects `DISABLE_HMR === 'true'` (`hmr: false`, `watch: null`).
- **`server.ts` Boot Lifecycle:**
  - Listens on `PORT = Number(process.env.PORT || 3000)` bound to `'0.0.0.0'`.
  - In dev (`NODE_ENV !== 'production'`): creates Vite middleware (`createViteServer({ server: { middlewareMode: true }, appType: 'spa' })`) and attaches `app.use(vite.middlewares)`.
  - In prod (`NODE_ENV === 'production'`): serves `express.static(path.resolve(__dirname, 'dist'))` with wildcard fallback `dist/index.html`.
- **Environment Variables (`.env.example`):**
  ```env
  GEMINI_API_KEY="MY_GEMINI_API_KEY"
  PAYSTACK_SECRET_KEY="MY_PAYSTACK_SECRET_KEY"
  ADMIN_PASSCODE=
  APP_URL="MY_APP_URL"
  ```
- **HTML Head & SEO (`index.html`):**
  - Title: `BuildGrid — Construction Planning, Verified Pros, Supply & Homes`
  - Favicon: `/favicon.svg` + `apple-touch-icon`
  - Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:image: /assets/images/hero_construction_cranes_1795369695631.jpg`, `1200x630`), Twitter (`summary_large_image`), and `Schema.org` `WebApplication` JSON-LD block.

---

## 3. Visual Design System, Palette, Typography, Textures & Motion

### 3.1 120° Triadic Color Architecture (`src/index.css` `@theme`)
BuildGrid balances one dark neutral base, one warm limestone neutral canvas, one soft mineral-colored surface (~142° hue), and a primary accent exactly ~120° around the color wheel (~20° copper terracotta hue):

| Token (`@theme`) | Hex / Value | Role & Usage |
| :--- | :--- | :--- |
| `--color-obsidian` | `#171A1F` | Tad-dark Basalt Slate neutral (floating nav, dark hero slabs, dark cards) |
| `--color-charcoal` | `#22262E` | Secondary dark elevation |
| `--color-chalk` | `#F4F2ED` | Limestone neutral background canvas |
| `--color-sage-mist` | `#E5EFE8` | Light colored neutral (~142° hue) for alternating architectural panels & filter wells |
| `--color-ink` | `#16181D` | Primary high-contrast body & heading ink |
| `--color-slate-ink` | `#4A505C` | Muted secondary copy ink |
| `--color-safety-orange` | `#DF551E` | Primary accent (~20° hue, 120° triadic turn from `#E5EFE8`) |
| `--color-safety-orange-hover` | `#C24515` | Primary accent hover state |
| `--color-verified-green` | `#16A34A` | Verified license, passed inspection, budget savings |
| `--color-hairline` | `rgba(22, 24, 29, 0.08)` | Subtle `1px` architectural hairlines (eliminates heavy box borders) |

> **Implementation Parity Note:** Older internal views (`App.tsx` 404 shell, `BrandLogo`, `TOCNavigation`, `EscrowVault`, `ProjectWorkspacePage`, `SmartBriefWizardPage`) also reference transitional tokens `#121417`, `#F7F7F5`, `#111827`, and `#EA580C` (hover `#C2410C`). When replicating, use the canonical `@theme` palette on top-level architectural surfaces (`LandingPage`, `MarketplacePage`, `FundiHomesPage`, `AdminConsolePage`, `KnowledgeBasePage`, `CostAnalyticsPanel`, `Navbar`, `Footer`) while matching sub-component tokens accurately.

### 3.2 Typography Hierarchy
- **Primary Loaded Stacks (`src/index.css`):**
  - `--font-display`: `"Outfit", "Manrope", -apple-system, sans-serif` — applied automatically to `h1`–`h6` with `text-wrap: balance`.
  - `--font-sans`: `"Manrope", -apple-system, BlinkMacSystemFont, sans-serif` — applied to `html` / `body`.
  - `--font-mono`: `"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace` — used strictly for financial codes, registration tags, dimensions, and tabular readouts (`tabular-nums` utility: `font-variant-numeric: tabular-nums`).
- *(Legacy Google Fonts preconnect in `index.html` also loads `Plus Jakarta Sans` and `Sora`.)*

### 3.3 Procedural Architectural Material Textures (`src/index.css`)
Instead of flat solid `background-color` panels, BuildGrid uses layered CSS gradients + inline SVG `<feTurbulence type="fractalNoise">` grain overlays:

1. **`.surface-cement` (Honed Micro-Cement — Light Canvas):**
   - Base: `#F4F2ED`
   - Layers: `radial-gradient(at 12% 10%, rgba(255,255,255,0.78) 0%, transparent 48%)`, `radial-gradient(at 88% 82%, rgba(229,239,232,0.55) 0%, transparent 52%)`, `linear-gradient(165deg, rgba(244,242,237,0.92) 0%, rgba(238,235,228,0.96) 100%)`, SVG `fractalNoise` (`baseFrequency='0.85'`, `numOctaves='3'`, `opacity='0.036'`).
2. **`.surface-travertine` (Warm Banded Travertine):**
   - Base: `#EFECE5`
   - Layers: `linear-gradient(132deg, rgba(255,253,249,0.72) 0%, rgba(238,233,224,0.84) 48%, rgba(229,239,232,0.42) 100%)`, `repeating-linear-gradient(2deg, rgba(22,24,29,0.012) 0px 1px, transparent 1px 14px)`, SVG `fractalNoise` (`baseFrequency='0.04 0.35'`, `numOctaves='3'`, `opacity='0.045'`).
3. **`.surface-marble` (Veined Carrara Marble):**
   - Base: `#F8F7F3`
   - Layers: `linear-gradient(124deg, rgba(229,239,232,0.48) 0%, rgba(252,251,248,0.94) 42%, rgba(229,239,232,0.34) 72%, rgba(244,242,237,0.96) 100%)`, SVG `fractalNoise` (`baseFrequency='0.022'`, `numOctaves='4'`, `opacity='0.042'`).
4. **`.surface-card-stone` (Stone Cards):**
   - Base: `#FBF9F5`, `border: 1px solid rgba(22,24,29,0.065)`, `box-shadow: 0 4px 20px rgba(22,24,29,0.035)`, gradient + `fractalNoise` (`baseFrequency='0.9'`, `numOctaves='2'`, `opacity='0.025'`).
5. **`.surface-sage-mineral` (Mineral Sage Mist Panels):**
   - Base: `#E5EFE8`, `border: 1px solid rgba(22,24,29,0.06)`, gradient (`142deg`) + `fractalNoise` (`baseFrequency='0.75'`, `numOctaves='3'`, `opacity='0.03'`).
6. **`.surface-cement-dark` & `.surface-basalt-gradient` (Dark Brushed Basalt / Obsidian):**
   - Base: `#171A1F` / `#16191E`, dual radial accents (`rgba(223,85,30,0.16–0.18)` top-right, `rgba(229,239,232,0.07–0.08)` bottom-left) + diagonal dark slate gradient + `fractalNoise` (`opacity='0.045–0.048'`).
7. **Architectural Glass & Grid Utilities:**
   - `.glass-nav-obsidian`: `rgba(23,26,31,0.82)`, `blur(22px) saturate(160%)`, `1px solid rgba(255,255,255,0.11)`, shadow `0 10px 30px rgba(0,0,0,0.2)`.
   - `.glass-nav-obsidian-scrolled`: `rgba(23,26,31,0.93)`, `blur(26px) saturate(175%)`, `1px solid rgba(255,255,255,0.14)`.
   - `.glass-panel-dark`: `rgba(23,26,31,0.72)`, `blur(20px) saturate(155%)`.
   - `.glass-panel-light`: `rgba(251,249,245,0.88)`, `blur(18px) saturate(140%)`.
   - `.bg-arch-grid`: `56px × 56px` hairline grid (`rgba(255,255,255,0.025)`).

### 3.4 Brand Mark (`BrandLogo.tsx`)
- Supports 5 `variant` modes (`'full' | 'mark' | 'stamp' | 'compact' | 'homes'`) and 8 `product` suffixes (`build -> PLAN`, `pay -> PAY`, `market -> MARKET`, `site -> SITE`, `homes -> HOMES`, `safe -> SAFE`, `pro -> PRO`, `admin -> ADMIN`).
- **Grid Mark SVG (`40×40` viewBox):** Outer rounded square `rx=9` (`#EA580C` on dark, `#121417` on light) containing a `2×2` grid of `9.5×9.5` rounded squares (`rx=2`) at `(9,9)`, `(21.5,9)`, `(9,21.5)`, `(21.5,21.5)` where top-right square is inverted accent (`#121417` on dark, `#EA580C` on light).
- **Homes Mark SVG (`40×40` viewBox):** Gable roof `<path d="M10 20L20 11L30 20"/>` + house body `<path d="M14 20V29H26V20"/>`.

### 3.5 Interactive Ratio Wheel (`RatioWheel.tsx`)
- Replaces linear progress bars in `InstantEstimator` and `CostAnalyticsPanel` with a radial SVG donut wheel (`strokeWidth = 22`, `radius = (size - 22) / 2`, `gapPx = 3.5` when `segments.length > 1`, rotated `-90deg`).
- Supports `theme="dark" | "light"`, default `size = 196` (`182` in `CostAnalyticsPanel`).
- Hovering or clicking any SVG `<circle>` slice or corresponding legend row highlights that slice (`strokeWidth + 4`, dims inactive slices to `opacity={0.38}`) and updates the center symmetric readout (`label`, `pct%`, `valueLabel`).

### 3.6 Scroll Motion Primitives (`ScrollPrimitives.tsx`)
- Wrapped globally at `<MotionConfig reducedMotion="user">` in `App.tsx`. All primitives short-circuit cleanly via `useReducedMotion()`.
- Canonical curve: `ARCH_EASE = [0.16, 1, 0.3, 1]`.
- Primitives exported:
  - `TiltCard`: `perspective: 1000`, `tiltMaxAngle = 4`, `scaleHover = 1.015`, spring `{ stiffness: 300, damping: 24 }`.
  - `ScrollProgressRule`: `2px` `#DF551E` progress bar embedded directly beneath the floating header (`useScroll` + `useSpring`).
  - `RevealSection`: Vertical GPU reveal (`yOffset = 18`, `duration: 0.48`).
  - `DepthReveal`: Scale-settle reveal (`scale: 0.97 -> 1`, `y: 14 -> 0`, `duration: 0.54`).
  - `HorizontalDrift`: Lateral slide reveal (`x: ±20 -> 0`, `duration: 0.5`).
  - `ParallaxMediaFrame`: Scroll-scrubbed image transform (`y: '-6%' -> '6%'`, `scale: 1.08`).
  - `StaggerGrid` / `StaggerItem`: Sequential child reveal (`staggerDelay = 0.05`).
  - `AtmosphericSubHero`: Unified obsidian sub-page header framing hero photography with dual dark gradient scrims and optional 2-metric summary pill grid.

---

## 4. UI/UX Architecture, Grid Discipline & Navigation Topology

### 4.1 UX Laws & 2026 Bento Standard
- **Strict Responsive Bento Grid (`4 / 3 / 2` Columns):** Catalogs (`MarketplacePage`, `FundiHomesPage`, `LandingPage` featured grids, `AdminConsolePage` listings) enforce `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` (4 columns Laptop, 3 Tablet, 2 Mobile) paired with `Pagination` (`PAGE_SIZE = 8` on Marketplace/Homes/Admin; `4` on Landing showcase; `6` on Knowledge Base).
- **Max 3 Data Points Per Card:** Marketplace, Home, and Project cards display strictly:
  1. Visual Thumbnail / Aspect-4:3 Photo (plus subtle verified indicator),
  2. Title + Short Location/Category Subtitle,
  3. Primary Rate/Price + Single Action Affordance.
  Secondary metrics (unit mix, engineering checklists, full specs, Paystack deposit forms) live inside **right-hand Slide-Over Drawers** (`AnimatePresence` `x: '100%' -> 0`).
- **Apple Docs Pattern (`KnowledgeBasePage`):** Horizontal category pills (`Overview`, `Permits`, `Building Types`, `Cost Index`, `Materials & Plant`, `Site Safety`) + sticky left table of contents (`lg:col-span-3`) + scannable Bento summary cards (`lg:col-span-9`) opening full breakdowns in a right slide-over drawer.
- **Zero Mobile Clutter / Touch Targets:** Interactive controls enforce `min-h-[40px]` to `min-h-[44px]`. Horizontal overflow prevented globally (`max-width: 100%; overflow-x: clip;`).

### 4.2 Navigation Topology (`Navbar.tsx`, `CommandPalette.tsx`, `Footer.tsx`)
1. **Desktop Floating Obsidian Top Bar (`fixed top-2 sm:top-3`, `glass-nav-obsidian`):**
   - **Left:** `BrandLogo` (`theme="dark"`, `subtext=""`).
   - **Center (`lg:flex`):** 5 concise links (`Projects`, `Estimate`, `Marketplace`, `Homes`, `Docs`—translated to Swahili when `language === 'sw'`: `Miradi`, `Kadiria`, `Soko`, `Nyumba`, `Mwongozo`) + **`Platform ▾`** button opening a **3-Column Desktop Mega-Menu** (`Build & Track`, `Marketplace & Homes`, `Docs, Payflow & CTO`).
   - **Right:** `Search` button (triggers `CommandPalette` / `Ctrl+K`), `Currency` toggle (`KES` / `USD`), `Start Project` primary terracotta CTA, and—on mobile/tablet (`lg:hidden`)—a contextual **`Explore ▾`** button (replacing any generic hamburger icon).
   - Embedded bottom strip: `ScrollProgressRule`.
2. **Mobile & Tablet Contextual `Explore` Directory Sheet:**
   - Uses an Apple-style 3-segment control (`Build` | `Market` | `Docs & CTO`) switching between clean action cards plus footer shortcuts to `/admin` and `/app/projects/new`.
3. **Mobile Bottom Tab Bar (`md:hidden fixed bottom-0`):**
   - Strictly `h-[52px]` (`44px+` touch targets) implementing Apple HIG 5-tab navigation: **Home** (`/`), **Projects** (`/dashboard`), **Estimate** (`/app/projects/new`), **Market** (`/marketplace`), **Homes** (`/homes`).
4. **Global Command Palette (`CommandPalette.tsx`):**
   - Keyboard-accessible (`Cmd/Ctrl + K`, `Esc`) modal providing instant search across 10 primary routes + 5 workspace view role switchers (`owner`, `contractor`, `quantity_surveyor`, `structural_engineer`, `safety_officer`).
5. **Compact Basalt Footer (`Footer.tsx`):**
   - Symmetric top CTA bar + Rule-of-Thirds 3-column link grid (`Build & Track`, `Market & Homes`, `Docs & Governance`) + single hairline legal bar.

---

## 5. Complete Route Map & File-by-File Inventory

### 5.1 Route Table (`src/App.tsx`)
| Path | Target Component / Redirect | Notes |
| :--- | :--- | :--- |
| `/` | `LandingPage` | Hero, Instant AI Estimator + RatioWheel, Bento Showcase, Workflow Steps |
| `/dashboard`, `/projects` | `ProjectDashboardPage` | Portfolio tracker (Start Date, Duration, Completion %, Budget) + Persona Switcher |
| `/app` | `Navigate -> /app/projects/proj-karen-villa` | Redirects to flagship demo workspace |
| `/app/projects/:id` | `ProjectWorkspacePage` | 11-section interactive project execution workspace |
| `/app/site` | `ProjectWorkspacePage` | Alias to active project workspace |
| `/app/projects/new`, `/build/start` | `SmartBriefWizardPage` | 4-step unlimited-storey scope, room-size & Paystack planner |
| `/blueprint`, `/design`, `/design-studio` | `Navigate -> /app/projects/new` | Legacy CAD routes redirected cleanly |
| `/marketplace`, `/market` | `MarketplacePage` | 3-tab Bento (Pros/Freelancers, Machinery, Materials) + Cart + AI Match |
| `/homes` | `FundiHomesPage` | Homes to Buy, Rent & Short Let + AI Preference Match + Paystack Holding |
| `/knowledge-base`, `/learn/guides` | `KnowledgeBasePage` | Apple-style docs, permits, NCA/steel calculators, drawer inspection |
| `/skills` | `SkillsPage` | Trade benchmarks, NCA contractor tiers, day-rate guide |
| `/trust` | `TrustEscrowPage` | Direct Paystack stage checkout architecture explainer |
| `/vault` | `Navigate -> /trust` | Legacy escrow vault alias |
| `/safe` | `SafetyCenterPage` | PPE matrices, NCA/DOSH site protocols, bilingual site safety signage |
| `/instagram`, `/feed` | `SiteShowcasePage` | Visual site inspection photo feed linked to milestones |
| `/pricing` | `PricingPage` | Transparent fee & Paystack split breakdown |
| `/investors` | `InvestorDemoPage` | Pitch-ready product & market architecture narrative |
| `/legal/*` | `LegalPage` | Terms of Service, Privacy Policy, Non-Liability Disclosures |
| `/admin` | `AdminConsolePage` | Auth-gated CTO Console (RBAC, Live CRUD, Payflow, Rate Limits) |
| `*` (Catch-all) | Branded 404 View | Obsidian grid card linking back to `/` and `/app/projects/proj-karen-villa` |

### 5.2 Complete Verified Source Tree (`packages/` & `src/`)
- **Core Package (`packages/escrow-core/`):**
  - `src/index.ts`, `src/types.ts`, `src/waterfall.ts`, `src/milestoneMachine.ts`, `src/ledger.ts`, `test/waterfall.test.ts`
- **Root App & Libs (`src/`):**
  - `main.tsx`, `App.tsx`, `index.css`
  - `types/index.ts` (623 lines of domain TypeScript contracts)
  - `lib/api.ts` (`BuildGridApiAdapter` client state, `localStorage` persistence, engineering calculators, privacy masking)
  - `lib/ai.ts` (`aiClient` typed HTTP client for `/api/ai/*`, `/api/paystack/*`, `/api/admin/*`, `/api/system/architecture`)
  - `lib/images.ts` (`APP_IMAGES` importing 14 bundled local architectural/site JPGs from `src/assets/images/`)
  - `data/seedData.ts`, `data/knowledgeBaseData.ts`
- **Pages (`src/pages/`):**
  - `LandingPage.tsx`, `ProjectDashboardPage.tsx`, `ProjectWorkspacePage.tsx`, `SmartBriefWizardPage.tsx`, `MarketplacePage.tsx`, `FundiHomesPage.tsx`, `KnowledgeBasePage.tsx`, `AdminConsolePage.tsx`, `TrustEscrowPage.tsx`, `SkillsPage.tsx`, `SiteShowcasePage.tsx`, `SafetyCenterPage.tsx`, `PricingPage.tsx`, `InvestorDemoPage.tsx`, `LegalPage.tsx`, `BlueprintPage.tsx` (legacy wrapper)
- **Components (`src/components/`):**
  - `layout/`: `Navbar.tsx`, `Footer.tsx`
  - `brand/`: `BrandLogo.tsx`
  - `common/`: `CommandPalette.tsx`, `Pagination.tsx`, `RatioWheel.tsx`, `TOCNavigation.tsx`, `IndicativeBadge.tsx`
  - `motion/`: `ScrollPrimitives.tsx`
  - `estimator/`: `InstantEstimator.tsx`
  - `dashboard/`: `ProjectDashboard.tsx`, `CostAnalyticsPanel.tsx`, `ProjectGanttChart.tsx`, `ProjectHealthChart.tsx`, `ProjectStats.tsx`
  - `escrow/`: `EscrowVault.tsx`, `VaultFlowSankey.tsx`
  - `budget/`: `BudgetGuard.tsx`, `BudgetGuardAlert.tsx`
  - `compliance/`: `ComplianceChecklist.tsx`, `ComplianceEngine.tsx`
  - `site/`: `SiteLogAttendance.tsx`
  - `building/`: `BuildingTypeGallery.tsx`, `ScrollBuiltBuilding.tsx`
  - `blueprint/`, `iot/`: `ProjectBlueprint.tsx`, `RealisticArchitecturalViewer.tsx`, `IoTHealth.tsx` (retained legacy modules, unlinked from main flows)

---

## 6. End-to-End Application Flows (`Appflow`)

1. **Landing & Instant AI Estimator (`LandingPage.tsx` + `InstantEstimator.tsx`):**
   - Owner arrives at `/` -> compact obsidian architectural hero with immediate above-the-fold CTA (`Start Project` / `Explore Market`) -> scrolls into `InstantEstimator` where entering a plain-language goal, building typology, county/region, floors, area, and finish tier calls `POST /api/ai/estimate-budget` and renders results visually inside an interactive `RatioWheel` + non-liability note -> `Use in Full Scope Builder` carries state into `/app/projects/new`.
2. **4-Step Unlimited-Storey Scope Wizard (`SmartBriefWizardPage.tsx`):**
   - **Step 1 (Typology & Spatial Mix):** Select `Residential Bespoke`, `Residential Apartments`, or `Commercial Office`; configure **unlimited floor levels** (no cap) + optional basement; assign floor-range unit mixes (`bedsitters`, `1BR`, `2BR`, `3BR`, `penthouses`, `retailOrOfficeSqm`) or interior `RoomSizeSpec` counts/sizes (`sqmEach`); pick county/ward/plot size.
   - **Step 2 (Drawings, Finish Tier & MEP Specs):** Choose `has_drawings` vs `needs_architect`; select finish tier (`basic`, `standard`, `premium`, `luxury`); select fixtures (shower, parking, lighting, doors, gate) and utility add-ons (Solar PV, Borehole, Rainwater Tank, Backup Generator).
   - **Step 3 (Schedule & Notes):** Target timeline in months and practical engineering/site notes.
   - **Step 4 (Paystack Payment Schedule & Launch):** Choose `direct_milestone`, `pay_on_delivery`, or `escrow_consideration`; tune `mobilizationPct` and `retentionPct`; inspect generated stage tranches -> Launch creates a persisted `Project` via `api.createProject()`, triggers `canvas-confetti`, and navigates directly to `/app/projects/:id`.
3. **Portfolio Dashboard (`ProjectDashboardPage.tsx` + `ProjectDashboard.tsx`):**
   - Displays all active projects with **Start Date**, **Duration (Weeks)**, **Target Completion Date**, **Overall Progress %**, **Estimated Baseline**, and **Spend Ratio Analytics** (`CostAnalyticsPanel` + `RatioWheel`). Includes non-liable site progress photo gallery and a 4-persona Role Switcher (`owner`, `contractor`, `verifier`, `admin`).
4. **11-Section Active Project Workspace (`ProjectWorkspacePage.tsx` + `TOCNavigation.tsx`):**
   - Sticky left TOC on desktop (`lg:block`) and horizontal pill bar on mobile (`lg:hidden`) switching between 11 interactive sections:
     1. `overview`: Project vitals, start/completion dates, Paystack summary, active milestone progress.
     2. `brief`: Full spatial brief, room specs, utility specs, quick link to AI estimator.
     3. `team`: Lead architect, contractor, QS, and masked contact protections.
     4. `compliance` (`4.1 Statutory Approvals`, `4.2 Safety & Insurance`): Interactive statutory checklist toggling `Pending` <-> `Verified` and recalculating `complianceScorePct`.
     5. `procurement`: Create live RFQs (`materials | machinery | subcontract`) and award supplier bids.
     6. `schedule`: Gantt timeline (`ProjectGanttChart`) and stage durations.
     7. `budget-escrow` (`7.1 Budget Health`, `7.2 Paystack Stage Payments`): `BudgetGuard` variance warnings + `EscrowVault` executing Paystack stage funding, evidence submission, expert SHA256 audit sign-off, stage payout release, Variation Order (`VO`) logging, and dispute freezing.
     8. `site-log`: Daily weather/headcount logs + non-liable site photo uploads + crew check-in attendance with M-Pesa wage disbursement toggles (`SiteLogAttendance`).
     9. `documents`: Project document vault and permit attachments.
     10. `messages`: Interactive multi-channel (`general`, `payments`, `permits`) project chat with tags (`Update`, `Question`, `Instruction`, `Sign-off`) persisted via `api.sendProjectMessage`.
     11. `disputes`: Active Stop-Work Orders (`S1`–`S4` hazard severity) + dispute resolution controls (`issueStopWorkOrder` / `liftStopWorkOrder`).
5. **Marketplace 3-Tab Flow (`MarketplacePage.tsx`):**
   - Switch tabs (`Pros & Freelancers` | `Machinery Rental` | `Building Materials`) -> single-line search + county filter -> optional **AI Job Match Drawer** (`POST /api/ai/match-pros`) -> 4/3/2 Bento cards (max 3 data points, masked registration badges) -> click card to open slide-over detail drawer -> book pro or add equipment/materials to **Supply Cart** -> complete payment via `POST /api/paystack/initialize` + `POST /api/paystack/verify`. Includes "Apply as Pro / Supplier" onboarding drawer.
6. **BuildGrid Homes (`FundiHomesPage.tsx`):**
   - Switch intent (`All` | `Buy` | `Rent` | `Short Let`) + category/bedroom/search filters -> optional **AI Home Finder** (`POST /api/ai/match-homes`) -> 4/3/2 Bento property cards -> slide-over drawer displaying full amenities, pre-inspection checklist, gallery, and **Paystack Viewing / Holding Deposit Reservation** (`api.preBookHome` + Paystack API).
7. **CTO Admin Console (`AdminConsolePage.tsx`):**
   - Gated by server-side `scrypt` authentication (`/api/admin/auth/status` -> first-run `claim` or `login`) -> stores 8-hour Bearer token strictly in React memory -> 4 tabs:
     - **Overview & Architecture:** Live Paystack/Gemini flags, Appflow steps, rate-limit statuses (`X-RateLimit-*` headers).
     - **Roles & Access Control:** Live-edit the 5 server RBAC profiles (`PATCH /api/admin/roles/:roleId`).
     - **Live Platform CRUD:** Search, filter (`pro | supply | home | project`), paginate (`8/page`), create (`POST`), update (`PATCH`), and delete (`DELETE`) `/api/admin/records` via slide-over drawer.
     - **Payflow & Security Ledger:** Inspect `GET /api/admin/payflow` real-time transactions and rate-limiter safeguards.

---

## 7. Payment Flow (`Payflow`), Hamilton Waterfall Engine & Engineering Formulas

### 7.1 Direct Paystack Payflow Sequence
1. **Initialize Payment (`POST /api/paystack/initialize`):**
   - Client sends `{ email, amountMinor, currency, channel: 'mpesa' | 'mpesa_or_card', purpose, metadata }`.
   - Validates RFC email, positive integer `amountMinor`, and currency whitelist (`KES | USD | NGN | GHS | ZAR`).
   - Generates unique reference `BG-{timestamp}-{5_char_random}`.
   - If `PAYSTACK_SECRET_KEY` is configured: calls `https://api.paystack.co/transaction/initialize` with channels `['mobile_money']` (for M-Pesa) or `['card', 'mobile_money', 'bank']`, returning `{ mode: 'live', reference, authorizationUrl, accessCode }`.
   - Otherwise: records event in `payflowLedger` and returns `{ mode: 'sandbox_preview', reference, accessCode: 'SANDBOX_' + reference }` so flows remain testable offline.
2. **Verify Payment (`POST /api/paystack/verify`):**
   - Client submits `{ reference }`.
   - In live mode (and non-`BG-` external references): calls `GET https://api.paystack.co/transaction/verify/:reference`, marks matching `payflowLedger` row `Verified` on `status === 'success'`, and returns `{ verified: true }`.
   - In sandbox mode: marks `payflowLedger` entry `Verified` and updates local milestone/cart/home reservation state.

### 7.2 Hamilton Largest Remainder Waterfall (`packages/escrow-core/src/waterfall.ts`)
All monetary math executes strictly in **integer minor units** (cents: `KES * 100` or `USD * 100`) where **`10,000` basis points = `100.00%`**:
- **Algorithm (`computeWaterfall(grossMinorUnits, rules)`):**
  1. Validates `grossMinorUnits >= 0` and `sum(rules.basisPoints) === 10000`.
  2. Computes `rawUnits = (grossMinorUnits * r.basisPoints) / 10000`, `floored = Math.floor(rawUnits)`, `remainder = rawUnits - floored`.
  3. Calculates `remainingUnits = grossMinorUnits - sum(floored)`.
  4. Sorts slices descending by `remainder` (tie-break: ascending `priority`, then descending `basisPoints`).
  5. Distributes `+1` minor unit sequentially to top-ranked slices until `remainingUnits === 0`, guaranteeing `sum(adjustedShareMinorUnits) === grossMinorUnits` with **zero cent leakage**.
- **Default Template (`DEFAULT_KENYA_WATERFALL_RULES`):**
  - `contractor_main`: `8000` bps (`80.00%`, Priority 1)
  - `verifier_fee`: `1000` bps (`10.00%`, Priority 2)
  - `material_reserve`: `500` bps (`5.00%`, Priority 3)
  - `platform_fee`: `300` bps (`3.00%`, Priority 4)
  - `statutory_retention`: `200` bps (`2.00%`, Priority 5)
  - *(Note: `EscrowVault.tsx` and `api.approveAndReleaseMilestone` present an 85% Contractor / 10% Verifier-Labour / 5% Retention summary view in the simplified UI.)*

### 7.3 11-State Milestone FSM (`packages/escrow-core/src/milestoneMachine.ts`)
Valid state transitions enforced by `transitionMilestone(currentState, event)`:
- **States (11):** `DRAFT`, `DEPOSITED`, `LOCKED`, `SUBMITTED`, `IN_INSPECTION`, `APPROVED`, `RELEASED` *(Terminal)*, `DISPUTED`, `FROZEN`, `REFUNDED` *(Terminal)*, `CANCELLED` *(Terminal)*.
- **Transitions:**
  - `DRAFT` -> `DEPOSITED` (`DEPOSIT`) | `CANCELLED` (`CANCEL`)
  - `DEPOSITED` -> `LOCKED` (`LOCK`) | `REFUNDED` (`REFUND`) | `CANCELLED` (`CANCEL`)
  - `LOCKED` -> `SUBMITTED` (`SUBMIT_WORK`) | `DISPUTED` (`RAISE_DISPUTE`) | `FROZEN` (`EMERGENCY_FREEZE`)
  - `SUBMITTED` -> `IN_INSPECTION` (`START_INSPECTION`) | `DISPUTED` (`RAISE_DISPUTE`) | `FROZEN` (`EMERGENCY_FREEZE`)
  - `IN_INSPECTION` -> `APPROVED` (`APPROVE`) | `SUBMITTED` (`SUBMIT_WORK` rework) | `DISPUTED` (`RAISE_DISPUTE`) | `FROZEN` (`EMERGENCY_FREEZE`)
  - `APPROVED` -> `RELEASED` (`RELEASE`) | `FROZEN` (`EMERGENCY_FREEZE`)
  - `DISPUTED` -> `IN_INSPECTION` (`START_INSPECTION`) | `APPROVED` (`APPROVE` / `RESOLVE_DISPUTE`) | `REFUNDED` (`RESOLVE_DISPUTE` / `REFUND`) | `FROZEN`
  - `FROZEN` -> `IN_INSPECTION` (`UNFREEZE`) | `REFUNDED` (`REFUND`) | `LOCKED` / `SUBMITTED` / `DISPUTED`

### 7.4 Double-Entry Ledger Engine (`packages/escrow-core/src/ledger.ts`)
- `createDoubleEntryBatch(batchId, referenceId, currency, transfers)` enforces `totalDebitMinorUnits === totalCreditMinorUnits` across 8 account classifications (`ESCROW_CUSTODY_CBK`, `OWNER_CLEARING`, `CONTRACTOR_PAYABLE`, `VERIFIER_PAYABLE`, `SAFETY_POOL`, `MATERIAL_RESERVE`, `PLATFORM_REVENUE`, `WITHHOLDING_TAX_KRA`).

### 7.5 Engineering, Statutory & Scope Formulas
1. **Currency Display Normalization (`api.formatMoney`):** `1 USD = 130 KES` (`usdValue = (amountMinor / 100) / 130`).
2. **Reinforcement Steel Unit Weight (`BS 4449` in `api.calculateSteelWeight`):**
   - `kgPerMetre = Number(((diameterMm * diameterMm) / 162).toFixed(3))`
   - `totalWeightKg = Number((kgPerMetre * lengthM).toFixed(2))` (default `lengthM = 12`).
3. **Kenya NCA Statutory Levy (`NCA Act Cap 449A` in `api.calculateNcaLevy`):**
   - Threshold: `KES 5,000,000`. If `projectValueKes <= 5,000,000` -> `levyKes = 0`.
   - Above `KES 5,000,000` -> `levyKes = Math.round(projectValueKes * 0.005)` (`0.5%`).
4. **SmartBrief Built-Up Area & Cost Estimator (`SmartBriefWizardPage.tsx`):**
   - Circulation factor: `floorLevels > 4 ? 1.18 : floorLevels > 1 ? 1.12 : 1.05` (bespoke residential uses `1.15` for multi-storey else `1.08`; commercial desk capacity uses `1.2` gross multiplier on `8`, `12`, or `14` sqm/desk).
   - Finish base rates (`KES / m²`): `basic = 44,000`, `standard = 56,000`, `premium = 74,000`, `luxury = 95,000`.
   - Height multiplier: `floorLevels >= 12 ? 1.18 : floorLevels >= 5 ? 1.09 : 1.0`.
   - Fixed infrastructure allowances (`KES`): Passenger lift & fire escape (`floors >= 5`: `+4,500,000`), Solar PV (`+1,250,000`), Borehole (`+1,850,000`), Rainwater Tank (`+420,000`), Backup Generator (`+950,000`).
   - Tranche split defaults: `mobilizationPct = 10%`, `retentionPct = 5%`, remainder (`85%`) split across Substructure (`24%`), Superstructure (`36%`), Roofing & MEP (`22%`), and Finishes (`18%`).

---

## 8. Roles, RBAC Governance & Contact Privacy Masking

### 8.1 Domain Role Taxonomy (`src/types/index.ts` — 29 `UserRole` Literals)
`owner`, `contractor`, `expert`, `labour`, `supplier`, `verifier`, `admin`, `project_manager`, `architect`, `quantity_surveyor`, `structural_engineer`, `mep_engineer`, `clerk_of_works`, `safety_officer`, `storekeeper`, `foreman`, `electrician`, `plumber`, `mason`, `carpenter`, `welder`, `painter`, `tile_artisan`, `machinery_operator`, `landscape_architect`, `pool_specialist`, `inspector`, `escrow_arbiter`, `compliance_auditor`.

### 8.2 Server-Enforced Platform Governance Profiles (`server.ts` `platformRoles`)
Editable live by authenticated CTO Admin via `PATCH /api/admin/roles/:roleId`:

| Role ID | Display Name | Create Projects | Approve Stages | Manage Listings | View Private Contacts | Default Approval Cap (KES) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `owner` | Project Owner / Buyer | `true` | `true` | `false` | `false` | `50,000,000` |
| `pro` | Verified Pro / Freelancer | `false` | `false` | `true` | `false` | `0` |
| `verifier` | Site Inspector / Clerk of Works | `false` | `true` | `false` | `false` | `15,000,000` |
| `supplier` | Supplier & Machinery Fleet | `false` | `false` | `true` | `false` | `0` |
| `admin` | CTO / Platform Admin | `true` | `true` | `true` | `true` | `500,000,000` |

### 8.3 Privacy Masking Rule
- Both `platformRecords` (`contactMasked: boolean`) and `MarketplaceEntity` (`contactMasked: boolean`) default to `true`.
- Frontend calls `api.maskLicenseBadge(badge, entity.contactMasked)`: masks the trailing 3 characters (`***`) when length exceeds 8 characters. Personal phone numbers (`mpesaPhoneMasked`) and direct street addresses are never returned by AI matching endpoints (`/api/ai/match-pros`, `/api/ai/match-homes`) and are only revealed post-booking or to authorized `admin` sessions.

---

## 9. Backend REST API Contract, AI Schemas, Rate Limiting & Security

### 9.1 Security Headers & Rate Limiter (`server.ts`)
- **HTTP Headers (applied globally; omits `X-Frame-Options` for iFrame preview compatibility):**
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Sliding-Window IP Rate Limiters (60,000 ms window, emitting `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`):**
  1. `rl-ai` (`/api/ai/*`): **20 req/min**
  2. `rl-paystack` (`/api/paystack/*`): **15 req/min**
  3. `rl-admin` (`/api/admin/*`): **60 req/min**
  Exceeding returns `429 Too Many Requests` with `{ error, retryAfterSeconds: 60 }`.
- **CTO Admin Authentication (`scryptSync` + `timingSafeEqual` + 8h Bearer):**
  - Checks `process.env.ADMIN_PASSCODE` first; if unset, supports one-time setup via `POST /api/admin/auth/claim` (passcode `>= 6` chars hashed with 16-byte random salt using `crypto.scryptSync(passcode, salt, 64)`).
  - Passcode comparison uses constant-time `crypto.timingSafeEqual`.
  - Successful claim/login issues a 32-byte hex Bearer token stored **only in `adminAuth.sessions` (server RAM) and React component state (never `localStorage`)** with an **8-hour TTL (`28,800,000` ms)**.

### 9.2 Complete REST API Endpoints

| Method & Path | Auth / Limiter | Request Payload / Query | Response Payload |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | Public | — | `{ status: 'ok', service: 'buildgrid-api', geminiConfigured, paystackLiveConfigured, timestamp }` |
| `GET /api/system/architecture` | Public | — | `{ paystackLiveConfigured, geminiConfigured, privacyPolicy, rateLimits[], appflowSteps[], securitySafeguards[] }` |
| `POST /api/ai/estimate-budget` | `rl-ai` (20/m) | `{ description?, buildingType?, country='Kenya', region='Nairobi', currency='KES', floors=1, areaSqm=180, finishLevel='standard' }` | Gemini JSON (`gemini-4-hydrogen`): `{ summary, currency, estimatedLow, estimatedTarget, estimatedHigh, estimatedDurationWeeks, recommendedScopeNote, phaseBreakdown[], keyRequirements[], disclaimer }` |
| `POST /api/ai/match-pros` | `rl-ai` (20/m) | `{ needDescription, county='Nairobi', candidates[] (max 20) }` | `{ summary, recommendedPackage, topMatches: [{ entityId, matchScore, reason }] }` |
| `POST /api/ai/match-homes` | `rl-ai` (20/m) | `{ preferenceQuery, listings[] (max 24) }` | `{ summary, matches: [{ listingId, fitLabel, matchReason }] }` |
| `POST /api/paystack/initialize` | `rl-paystack` (15/m) | `{ email, amountMinor (>0 int), currency='KES', channel='mpesa_or_card', purpose, metadata }` | `{ mode: 'live'\|'sandbox_preview', reference, authorizationUrl, accessCode, currency, amountMinor, note? }` |
| `POST /api/paystack/verify` | `rl-paystack` (15/m) | `{ reference }` | `{ mode, verified, status, reference, amountMinor?, currency? }` |
| `GET /api/admin/auth/status` | `rl-admin` (60/m) | Optional `Authorization: Bearer` | `{ isAuthenticated, needsSetup, authSource: 'env'\|'claimed'\|'unclaimed' }` |
| `POST /api/admin/auth/claim` | `rl-admin` (60/m) | `{ passcode }` (min 6 chars) | `{ token, message }` (`409` if already configured) |
| `POST /api/admin/auth/login` | `rl-admin` (60/m) | `{ passcode }` | `{ token }` (`401` on mismatch) |
| `POST /api/admin/auth/logout` | `rl-admin` (60/m) | `Authorization: Bearer` | `{ ok: true }` |
| `GET /api/admin/roles` | `rl-admin` + `requireCtoAdmin` | — | `{ roles: PlatformRoleRule[] }` |
| `PATCH /api/admin/roles/:roleId` | `rl-admin` + `requireCtoAdmin` | Partial `{ canCreateProjects, canApproveStages, canManageListings, canViewPrivateContacts, approvalCapKes }` | `{ role: PlatformRoleRule }` |
| `GET /api/admin/records` | `rl-admin` + `requireCtoAdmin` | `?resource=all\|pro\|supply\|home\|project&search=...` | `{ records: PlatformCrudRecord[] }` |
| `POST /api/admin/records` | `rl-admin` + `requireCtoAdmin` | `{ resource, title, category, location, priceDisplay, status?, contactMasked? }` | `201` `{ record: PlatformCrudRecord }` |
| `PATCH /api/admin/records/:id` | `rl-admin` + `requireCtoAdmin` | Partial record fields | `{ record: PlatformCrudRecord }` |
| `DELETE /api/admin/records/:id` | `rl-admin` + `requireCtoAdmin` | — | `{ deletedId }` |
| `GET /api/admin/payflow` | `rl-admin` + `requireCtoAdmin` | — | `{ paystackLiveConfigured, events: PayflowLedgerEvent[] }` (max 25) |

---

## 10. Database Technical Requirements Document (TRD) & Production SQL Schema

### 10.1 Part A — Current Runtime Persistence Stores
In the current standalone web runtime, state is split between **11 browser `localStorage` stores** (`src/lib/api.ts`) and **4 server in-memory stores** (`server.ts`):
- **Client `localStorage` Keys:**
  - `buildgrid_projects_v2` (`Project[]` including nested `zones`, `milestones`, `floorLayouts`, `roomSpecs`, `budgetCategories`, `variations`, `complianceItems`)
  - `buildgrid_txns_v2` (`EscrowTransaction[]`)
  - `buildgrid_site_logs_v2` (`SiteLogEntry[]`)
  - `buildgrid_attendance_v2` (`AttendanceRecord[]`)
  - `buildgrid_kb_v2` (`KnowledgeBaseData`)
  - `buildgrid_homes_v2` (`FundiHomeUnit[]`)
  - `buildgrid_stop_work_v2` (`StopWorkOrder[]`)
  - `buildgrid_procurement_v2` (`ProcurementRfq[]`)
  - `buildgrid_messages_v2` (`ProjectMessage[]`)
  - `buildgrid_active_role_v2` (`UserRole`)
  - `buildgrid_active_currency_v2` (`'KES' | 'USD'`)
- **Server RAM Stores (`server.ts`):**
  - `platformRoles` (5 seeded RBAC rules)
  - `platformRecords` (7 seeded cross-platform CRUD records)
  - `payflowLedger` (2 seeded Paystack ledger events + runtime transactions)
  - `adminAuth` (`claimedHash`, `claimedSalt`, `sessions` Map) + `rateBuckets` Map.

### 10.2 Part B — Production Normalized PostgreSQL Relational Schema (TRD)
When deploying BuildGrid with persistent hosted SQL (PostgreSQL 15+ / Cloud SQL), implement the following **22-table normalized relational schema** using `BIGINT` minor integer units for all monetary columns, `TIMESTAMPTZ` for UTC-normalized timestamps, and strict foreign-key integrity:

```sql
-- ============================================================================
-- BUILDGRID PRODUCTION DATABASE TRD (PostgreSQL 15+)
-- Convention: All monetary amounts stored as BIGINT integer minor units (cents).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. RBAC & IDENTITY
CREATE TABLE platform_roles (
  id                       TEXT PRIMARY KEY, -- 'owner','pro','verifier','supplier','admin', plus 29 extended roles
  name                     TEXT NOT NULL,
  category                 TEXT NOT NULL CHECK (category IN ('developer','management','design','trades','inspection','operations')),
  plain_description        TEXT NOT NULL,
  can_create_projects      BOOLEAN NOT NULL DEFAULT FALSE,
  can_approve_stages       BOOLEAN NOT NULL DEFAULT FALSE,
  can_manage_listings      BOOLEAN NOT NULL DEFAULT FALSE,
  can_view_private_contacts BOOLEAN NOT NULL DEFAULT FALSE,
  can_sign_variations      BOOLEAN NOT NULL DEFAULT FALSE,
  can_issue_stop_work      BOOLEAN NOT NULL DEFAULT FALSE,
  approval_cap_minor_kes   BIGINT NOT NULL DEFAULT 0 CHECK (approval_cap_minor_kes >= 0),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                    TEXT UNIQUE NOT NULL,
  full_name                TEXT NOT NULL,
  phone_e164               TEXT,
  primary_role_id          TEXT NOT NULL REFERENCES platform_roles(id),
  preferred_currency       TEXT NOT NULL DEFAULT 'KES' CHECK (preferred_currency IN ('KES','USD','NGN','GHS','ZAR')),
  preferred_language       TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','sw')),
  kyc_verified             BOOLEAN NOT NULL DEFAULT FALSE,
  professional_reg_number  TEXT, -- e.g. BORAQS / EBK / NCA
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_auth_credentials (
  id                       SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  passcode_scrypt_hash     TEXT NOT NULL,
  passcode_salt_hex        TEXT NOT NULL,
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_sessions (
  token_hash               TEXT PRIMARY KEY, -- SHA-256 of 32-byte Bearer token
  user_id                  UUID REFERENCES users(id) ON DELETE CASCADE,
  expires_at               TIMESTAMPTZ NOT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROJECTS, FLOORS & SPATIAL SPECS
CREATE TABLE projects (
  id                       TEXT PRIMARY KEY,
  owner_id                 UUID NOT NULL REFERENCES users(id),
  title                    TEXT NOT NULL,
  building_type            TEXT NOT NULL,
  works_type               TEXT NOT NULL,
  country                  TEXT NOT NULL DEFAULT 'Kenya',
  county                   TEXT NOT NULL,
  ward                     TEXT NOT NULL,
  plot_size                TEXT NOT NULL,
  size_sqm                 INTEGER NOT NULL CHECK (size_sqm > 0),
  floors                   INTEGER NOT NULL CHECK (floors >= 1),
  include_basement         BOOLEAN NOT NULL DEFAULT FALSE,
  finish_level             TEXT NOT NULL CHECK (finish_level IN ('basic','standard','premium','luxury')),
  architectural_status     TEXT NOT NULL DEFAULT 'needs_architect' CHECK (architectural_status IN ('has_drawings','needs_architect')),
  payment_mode             TEXT NOT NULL DEFAULT 'direct_milestone' CHECK (payment_mode IN ('direct_milestone','pay_on_delivery','escrow_consideration')),
  budget_baseline_minor    BIGINT NOT NULL CHECK (budget_baseline_minor >= 0),
  contingency_minor        BIGINT NOT NULL DEFAULT 0,
  currency                 TEXT NOT NULL DEFAULT 'KES',
  stage_label              TEXT NOT NULL,
  start_date               DATE,
  duration_weeks           INTEGER CHECK (duration_weeks > 0),
  target_completion_date   DATE,
  overall_progress_pct     SMALLINT NOT NULL DEFAULT 0 CHECK (overall_progress_pct BETWEEN 0 AND 100),
  compliance_score_pct     SMALLINT NOT NULL DEFAULT 0 CHECK (compliance_score_pct BETWEEN 0 AND 100),
  active_contractor_name   TEXT,
  lead_architect_name      TEXT,
  quantity_surveyor_name   TEXT,
  image_thumbnail_url      TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE project_floor_layouts (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label                    TEXT NOT NULL,
  from_floor               INTEGER NOT NULL CHECK (from_floor >= 1),
  to_floor                 INTEGER NOT NULL CHECK (to_floor >= from_floor),
  bedsitters               INTEGER NOT NULL DEFAULT 0,
  one_bed                  INTEGER NOT NULL DEFAULT 0,
  two_bed                  INTEGER NOT NULL DEFAULT 0,
  three_bed                INTEGER NOT NULL DEFAULT 0,
  penthouses               INTEGER NOT NULL DEFAULT 0,
  retail_or_office_sqm     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE project_room_specs (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  room_type                TEXT NOT NULL,
  label                    TEXT NOT NULL,
  unit_count               INTEGER NOT NULL CHECK (unit_count >= 0),
  sqm_each                 NUMERIC(6,2) NOT NULL CHECK (sqm_each >= 0)
);

CREATE TABLE site_zones (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name                     TEXT NOT NULL,
  zone_type                TEXT NOT NULL,
  area_sqm                 INTEGER NOT NULL DEFAULT 0,
  progress_pct             SMALLINT NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  budget_minor             BIGINT NOT NULL DEFAULT 0,
  spent_minor              BIGINT NOT NULL DEFAULT 0,
  status                   TEXT NOT NULL CHECK (status IN ('planning','in_progress','inspection','completed','paused')),
  specialty_pack_json      JSONB
);

-- 3. MILESTONES, EVIDENCE, VARIATIONS & COMPLIANCE
CREATE TABLE milestones (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  zone_id                  TEXT REFERENCES site_zones(id) ON DELETE SET NULL,
  title                    TEXT NOT NULL,
  description              TEXT NOT NULL,
  phase_order              INTEGER NOT NULL,
  criteria                 TEXT[] NOT NULL DEFAULT '{}',
  evidence_required        TEXT[] NOT NULL DEFAULT '{}',
  amount_minor             BIGINT NOT NULL CHECK (amount_minor >= 0),
  retention_pct            NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  state                    TEXT NOT NULL CHECK (state IN (
    'DRAFT','DEPOSITED','LOCKED','SUBMITTED','IN_INSPECTION',
    'APPROVED','RELEASED','DISPUTED','FROZEN','REFUNDED','CANCELLED'
  )),
  due_date                 DATE,
  verifier_required        BOOLEAN NOT NULL DEFAULT TRUE,
  verifier_user_id         UUID REFERENCES users(id),
  verification_checksum    TEXT,
  inspection_report        TEXT,
  verified_at              TIMESTAMPTZ
);

CREATE TABLE milestone_evidence (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id             TEXT NOT NULL REFERENCES milestones(id) ON DELETE CASCADE,
  photo_url                TEXT NOT NULL,
  description              TEXT NOT NULL,
  geo_coordinates          TEXT,
  submitted_by             TEXT NOT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE variation_orders (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  order_number             TEXT NOT NULL,
  title                    TEXT NOT NULL,
  reason                   TEXT NOT NULL,
  cost_delta_minor         BIGINT NOT NULL,
  time_delta_days          INTEGER NOT NULL DEFAULT 0,
  requested_by             TEXT NOT NULL,
  state                    TEXT NOT NULL CHECK (state IN ('Draft','Submitted','OwnerApproved','EscrowFunded','Rejected')),
  scope_impact             TEXT,
  submitted_at             DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE compliance_items (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title                    TEXT NOT NULL,
  category                 TEXT NOT NULL,
  authority                TEXT NOT NULL,
  statutory_reference      TEXT NOT NULL,
  status                   TEXT NOT NULL CHECK (status IN ('Pending','Uploaded','Verified','Exempt')),
  is_blocking              BOOLEAN NOT NULL DEFAULT FALSE,
  evidence_doc_name        TEXT,
  verified_by              TEXT,
  verified_at              DATE,
  notes                    TEXT
);

-- 4. PAYSTACK PAYFLOW & DOUBLE-ENTRY FINANCIAL LEDGER
CREATE TABLE payflow_events (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference                TEXT UNIQUE NOT NULL,
  idempotency_key          TEXT UNIQUE NOT NULL,
  project_id               TEXT REFERENCES projects(id) ON DELETE SET NULL,
  milestone_id             TEXT REFERENCES milestones(id) ON DELETE SET NULL,
  payer_email              TEXT NOT NULL,
  purpose                  TEXT NOT NULL,
  amount_minor             BIGINT NOT NULL CHECK (amount_minor > 0),
  currency                 TEXT NOT NULL,
  channel                  TEXT NOT NULL,
  mode                     TEXT NOT NULL CHECK (mode IN ('live','sandbox_preview')),
  status                   TEXT NOT NULL CHECK (status IN ('Initialized','Verified','Failed')),
  paystack_access_code     TEXT,
  waterfall_snapshot       JSONB, -- stores Hamilton computeWaterfall slices
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at              TIMESTAMPTZ
);

CREATE TABLE double_entry_ledger (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id                 TEXT NOT NULL,
  payflow_reference        TEXT REFERENCES payflow_events(reference),
  debit_account            TEXT NOT NULL,
  credit_account           TEXT NOT NULL,
  amount_minor             BIGINT NOT NULL CHECK (amount_minor > 0),
  currency                 TEXT NOT NULL,
  memo                     TEXT NOT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. MARKETPLACE (PROS, MACHINERY, MATERIALS), PROCUREMENT & HOMES
CREATE TABLE marketplace_entities (
  id                       TEXT PRIMARY KEY,
  owner_user_id            UUID REFERENCES users(id),
  category                 TEXT NOT NULL CHECK (category IN ('expert','contractor','labour','material','machinery')),
  title                    TEXT NOT NULL,
  subtitle                 TEXT NOT NULL,
  registration_badge       TEXT NOT NULL,
  county                   TEXT NOT NULL,
  rating                   NUMERIC(3,2) NOT NULL DEFAULT 5.00,
  completed_projects_count INTEGER NOT NULL DEFAULT 0,
  rate_display             TEXT NOT NULL,
  unit_price_minor         BIGINT DEFAULT 0,
  verification_tier        TEXT NOT NULL CHECK (verification_tier IN ('Verified','Trusted','Basic')),
  photo_url                TEXT NOT NULL,
  skills                   TEXT[] NOT NULL DEFAULT '{}',
  insurance_on_board       BOOLEAN NOT NULL DEFAULT FALSE,
  contact_masked           BOOLEAN NOT NULL DEFAULT TRUE,
  status                   TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Pending Review','Paused')),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE procurement_rfqs (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  item_title               TEXT NOT NULL,
  category                 TEXT NOT NULL CHECK (category IN ('materials','machinery','subcontract')),
  quantity_label           TEXT NOT NULL,
  target_budget_minor      BIGINT NOT NULL,
  status                   TEXT NOT NULL CHECK (status IN ('Open','Awarded','Delivered')),
  due_by                   DATE NOT NULL
);

CREATE TABLE procurement_bids (
  id                       TEXT PRIMARY KEY,
  rfq_id                   TEXT NOT NULL REFERENCES procurement_rfqs(id) ON DELETE CASCADE,
  supplier_entity_id       TEXT REFERENCES marketplace_entities(id),
  supplier_name            TEXT NOT NULL,
  verified_tier            TEXT NOT NULL CHECK (verified_tier IN ('Verified','Trusted')),
  quoted_amount_minor      BIGINT NOT NULL,
  delivery_days            INTEGER NOT NULL,
  note                     TEXT,
  selected                 BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE homes_listings (
  id                       TEXT PRIMARY KEY,
  seller_user_id           UUID REFERENCES users(id),
  property_name            TEXT NOT NULL,
  unit_number              TEXT NOT NULL,
  intent                   TEXT NOT NULL CHECK (intent IN ('buy','rent','short_let')),
  property_category        TEXT NOT NULL,
  unit_type                TEXT NOT NULL,
  county                   TEXT NOT NULL,
  area_neighborhood        TEXT NOT NULL,
  monthly_rent_minor       BIGINT NOT NULL DEFAULT 0,
  sale_price_minor         BIGINT DEFAULT 0,
  nightly_rate_minor       BIGINT DEFAULT 0,
  security_deposit_minor   BIGINT NOT NULL DEFAULT 0,
  holding_deposit_minor    BIGINT NOT NULL DEFAULT 0,
  bedrooms                 SMALLINT DEFAULT 1,
  bathrooms                SMALLINT DEFAULT 1,
  verified_seller          BOOLEAN NOT NULL DEFAULT TRUE,
  seller_display_name      TEXT NOT NULL,
  contact_masked           BOOLEAN NOT NULL DEFAULT TRUE,
  status                   TEXT NOT NULL CHECK (status IN ('OCCUPIED','VACANT','UPCOMING_VACANCY')),
  available_date           DATE NOT NULL,
  floor_plan_sqm           INTEGER NOT NULL,
  aesthetic_style          TEXT NOT NULL,
  amenities_json           JSONB NOT NULL DEFAULT '{}'::jsonb,
  inspection_checklist     JSONB NOT NULL DEFAULT '[]'::jsonb,
  photos                   TEXT[] NOT NULL DEFAULT '{}',
  pre_booked_by            TEXT,
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. FIELD OPERATIONS, COMMUNICATION, SAFETY & AUDIT
CREATE TABLE site_logs (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  log_date                 DATE NOT NULL,
  weather                  TEXT NOT NULL,
  notes                    TEXT NOT NULL,
  author_name              TEXT NOT NULL,
  author_role              TEXT NOT NULL,
  workers_present_count    INTEGER NOT NULL DEFAULT 0,
  photos_json              JSONB NOT NULL DEFAULT '[]'::jsonb, -- non-liability field tracking photos
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE attendance_records (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  worker_id                TEXT NOT NULL,
  worker_name              TEXT NOT NULL,
  trade                    TEXT NOT NULL,
  crew_name                TEXT NOT NULL,
  daily_rate_minor         BIGINT NOT NULL,
  checked_in_at            TIMESTAMPTZ NOT NULL,
  geo_verified             BOOLEAN NOT NULL DEFAULT FALSE,
  status                   TEXT NOT NULL CHECK (status IN ('Present','Half-day','Absent')),
  payout_status            TEXT NOT NULL CHECK (payout_status IN ('Pending','Paid_MPesa')),
  mpesa_phone_masked       TEXT NOT NULL
);

CREATE TABLE project_messages (
  id                       TEXT PRIMARY KEY,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  channel                  TEXT NOT NULL CHECK (channel IN ('general','payments','permits')),
  tag                      TEXT NOT NULL CHECK (tag IN ('Update','Question','Instruction','Sign-off')),
  sender_name              TEXT NOT NULL,
  sender_role              TEXT NOT NULL,
  body                     TEXT NOT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stop_work_orders (
  id                       TEXT PRIMARY KEY,
  order_number             TEXT UNIQUE NOT NULL,
  project_id               TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  zone_id                  TEXT REFERENCES site_zones(id),
  issued_by                TEXT NOT NULL,
  issued_by_role           TEXT NOT NULL REFERENCES platform_roles(id),
  severity                 TEXT NOT NULL CHECK (severity IN ('S1','S2','S3','S4')),
  hazard_description       TEXT NOT NULL,
  corrective_actions       TEXT[] NOT NULL DEFAULT '{}',
  status                   TEXT NOT NULL CHECK (status IN ('ACTIVE_STOP','UNDER_REVIEW','LIFTED')),
  issued_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lifted_at                TIMESTAMPTZ,
  lifted_by                TEXT
);

-- INDEXES FOR HIGH-FREQUENCY QUERIES
CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_milestones_project_state ON milestones(project_id, state);
CREATE INDEX idx_payflow_ref_status ON payflow_events(reference, status);
CREATE INDEX idx_marketplace_cat_county ON marketplace_entities(category, county, status);
CREATE INDEX idx_homes_intent_cat_county ON homes_listings(intent, property_category, county, status);
CREATE INDEX idx_messages_project_channel ON project_messages(project_id, channel, created_at DESC);
```

### 10.3 Mandatory Production Authorization & Security Controls
1. **Row-Level / Endpoint Authorization:** Never rely solely on frontend role switcher state. Enforce `users.primary_role_id` + `platform_roles` checks inside API middleware (e.g., `can_approve_stages` + `amount_minor <= approval_cap_minor_kes` before calling Paystack stage payout release).
2. **Webhook Verification:** In production Paystack webhooks (`charge.success`, `transfer.success`), validate HMAC-SHA512 `x-paystack-signature` against `PAYSTACK_SECRET_KEY` and enforce idempotency on `payflow_events.reference`.
3. **Private Contact Unmasking View:** Only expose `users.phone_e164` or raw `registration_badge` when `requester.role.can_view_private_contacts === TRUE` OR an active verified `payflow_events` booking links the requester to that entity/listing.

---

## 11. Replication & Verification Runbook

1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Configure Environment (`.env`):**
   - Set `GEMINI_API_KEY` for live `gemini-4-hydrogen` AI budget/pro/home estimation.
   - Set `PAYSTACK_SECRET_KEY` for live Paystack checkouts (leave blank to run deterministic `sandbox_preview` mode).
   - Optionally set `ADMIN_PASSCODE` (if omitted, claim a passphrase in `/admin` UI on first boot).
3. **Run Local Full-Stack Server (Port 3000):**
   ```bash
   npm run dev
   ```
   Opens unified Express API + Vite React SPA at `http://localhost:3000`.
4. **Type-Check & Production Build Verification:**
   ```bash
   npm run lint
   npm run build
   npm start
   ```
5. **Escrow Core Unit Verification:**
   Inspect `packages/escrow-core/test/waterfall.test.ts` to verify Hamilton Largest Remainder exact cent-balance invariants (`sum(slices) === grossMinorUnits`) across arbitrary KES/USD amounts.
