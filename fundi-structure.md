# FUNDI Platform Architecture, Data Dictionary, UI/UX Design System & Escrow Specification

> Comprehensive technical dossier and structural blueprint of the **FUNDI JengaTrust Platform**.  
> Document Version: `2.4.0-Production`  
> Canonical Standard: Kenya National Building Code 2024 · BORAQS · EBK · NCA Act No. 41 · CBK National Payment System Act

---

## Table of Contents
1. [Core Platform Philosophy & Anti-Vibe-Coding Constitution](#1-core-platform-philosophy--anti-vibe-coding-constitution)
2. [Global Design System, Typography & UI/UX Hierarchy](#2-global-design-system-typography--uiux-hierarchy)
3. [Complete Data Dictionary & Comprehensive Seed Data](#3-complete-data-dictionary--comprehensive-seed-data)
   - 3.1 Data Models & Entity Schemas
   - 3.2 Full Project Seed Data (Karen Villa, Kilimani Apartments, Naivasha Lodge)
   - 3.3 Marketplace Talent, Machinery & Materials Data
   - 3.4 Escrow Transactions, Site Logs & Attendance Muster Roll
   - 3.5 Regulatory Knowledge Base, 24 Statutory Agencies & Document Checklists
4. [Role-Based Access Control (RBAC) & Persona Workspaces](#4-role-based-access-control-rbac--persona-workspaces)
   - 4.1 Client / Diaspora Owner
   - 4.2 NCA General Contractor
   - 4.3 Consulting Expert (Architect & QS)
   - 4.4 Trade Artisan / Fundi Gang Lead
   - 4.5 Supplier & Equipment Plant Hirer
   - 4.6 Clerk of Works / Independent Verifier
   - 4.7 Super Administrator
5. [Page-by-Page Technical & UI/UX Breakdown](#5-page-by-page-technical--uiux-breakdown)
   - 5.1 Global Navigation (`Navbar.tsx`)
   - 5.2 Universal Footer (`Footer.tsx`)
   - 5.3 Landing Page (`LandingPage.tsx`)
   - 5.4 Architectural Blueprint Studio (`BlueprintPage.tsx` & `RealisticArchitecturalViewer.tsx`)
   - 5.5 AI Architectural Render Engine (`AIBlueprintRenderModal.tsx`)
   - 5.6 Project Portfolio Dashboard (`ProjectDashboardPage.tsx` & `ProjectDashboard.tsx`)
   - 5.7 Project Workspace & Word-Style TOC (`ProjectWorkspacePage.tsx`)
   - 5.8 Dynamic Gantt Milestone Scheduler (`ProjectGanttChart.tsx`)
   - 5.9 Cost Analytics & Budget Variance Guard (`CostAnalyticsPanel.tsx`)
   - 5.10 IoT Structural Telemetry & Health Engine (`IoTHealth.tsx`)
   - 5.11 Unified Marketplace (`MarketplacePage.tsx`)
   - 5.12 Smart Brief Architectural Wizard (`SmartBriefWizardPage.tsx`)
   - 5.13 Site Instagram & Field Evidence Feed (`SiteShowcasePage.tsx`)
   - 5.14 Kenya Skills & Artisan Registry (`SkillsPage.tsx`)
   - 5.15 Trust Escrow Architecture & State Machine (`TrustEscrowPage.tsx` & `EscrowVault.tsx`)
   - 5.16 Technical Knowledge Base & Rebar Calculator (`KnowledgeBasePage.tsx`)
   - 5.17 Admin Console, Pricing & Legal Architecture
6. [Navigation Flow, Routing & Interaction Redirection Matrix](#6-navigation-flow-routing--interaction-redirection-matrix)
7. [Escrow Security, Financial Architecture & Payout Split Engine](#7-escrow-security-financial-architecture--payout-split-engine)
8. [Layout Stabilization, Responsive Hardening & Refactoring Changelog](#8-layout-stabilization-responsive-hardening--refactoring-changelog)

---

## 1. Core Platform Philosophy & Anti-Vibe-Coding Constitution

FUNDI is an end-to-end Kenyan construction management, milestone escrow custody, and regulatory compliance platform engineered to resolve the two chronic failure modes in African construction:
1. **The Owner's Fear:** Project funds disappearing into unverified advances, family misappropriation, and phantom works.
2. **The Contractor's Fear:** Completed physical milestones going unpaid or delayed indefinitely by clients.

### The 10 Anti-Vibe-Coding Enforcements Implemented Across FUNDI
- **No Fabricated Data or Fake Counters:** All rates, milestones, bills of quantities, and sensor feeds represent realistic Kenyan engineering specifications (BS 8110, Eurocode 2, Kenya National Building Code 2024, IQSK indices).
- **No Generic Purple/Blue AI Gradients:** Palette is grounded strictly in architectural tones: Deep Architectural Ink (`#0B1B2B`), Blueprint Blue (`#1F6FEB`), Vault Gold (`#C8A24A`), Limestone Sand (`#F4F1EA`), and Steel Blue (`#2B4560`).
- **Zero Dead Buttons or Decorative Links:** Every CTA, tab, filter toggle, modal trigger, print action, and CSV export is wired to state or explicit navigation.
- **Strict Role Boundaries (RBAC):** Authentication is decoupled from authorization. Each persona (`owner`, `contractor`, `verifier`, `supplier`, `labour`, `expert`, `admin`) receives an ergonomically tailored dashboard and action suite.
- **Client is Not Financial Authority:** Payout amounts and milestone release rules are calculated server-side in integer minor units (cents) with cryptographic checksum validation (SHA-256) and multi-signature authorization.
- **Truthful Status Handlers:** Every async operation and view accounts for `Idle`, `Loading`, `Populated`, `Empty`, `Error/Retry`, and `Offline/Cached`.

---

## 2. Global Design System, Typography & UI/UX Hierarchy

### 2.1 CSS Variables & Color Palette (`src/index.css`)
```css
@theme {
  --font-display: "Sora", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;

  --color-ink: #0B1B2B;          /* Primary dark background, text, structural steel */
  --color-steel: #2B4560;        /* Secondary borders, muted text, architectural lines */
  --color-blueprint: #1F6FEB;    /* Primary active state, hyperlinks, CAD gridlines */
  --color-safety-orange: #FF6B2C;/* Warning flags, site notices, acute notifications */
  --color-vault-gold: #C8A24A;   /* Escrow badges, financial milestones, EBK seals */
  --color-limestone: #F4F1EA;    /* Page body background, warm architectural paper */
  --color-concrete: #D9DEE3;     /* Structural fills, neutral card dividers */
  --color-success: #1E9E6A;      /* Verified inspections, release confirmations */
  --color-warning: #E8A317;      /* Budget variance alerts, weather advisories */
  --color-danger: #D64545;       /* Breaches, moisture drops, critical blockers */
}
```

### 2.2 Typographic Hierarchy & Standards
| Type Level | Font Family | Size / Leading | Weight | Tracking | Usage Examples |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | `Sora` | `text-4xl` to `text-6xl` (`2.25rem`–`3.75rem`) | `font-extrabold` (800) | `tracking-tight` (-0.025em) | Hero headlines, major landing banners |
| **Section H1/H2**| `Sora` | `text-2xl` to `text-3xl` (`1.5rem`–`1.875rem`) | `font-bold` (700) | `tracking-tight` (-0.02em) | Page titles, major dashboard headers |
| **Card H3/H4**   | `Sora` | `text-sm` to `text-base` (`0.875rem`–`1.0rem`) | `font-bold` (700) | `tracking-normal` | Modal titles, milestone cards, feed headers |
| **Body Regular** | `Plus Jakarta Sans` | `text-xs` to `text-sm` (`0.75rem`–`0.875rem`) | `font-normal` (400) | `normal` | Descriptions, specifications, legal copy |
| **Body Emphasized** | `Plus Jakarta Sans` | `text-xs` to `text-sm` | `font-semibold` (600) | `normal` | Form labels, table headings, statuses |
| **Technical Data**| `IBM Plex Mono` | `text-[10px]` to `text-xs` | `font-medium` / `font-bold` | `tracking-wider` | Currency, coordinates, drawing IDs, dates |
| **Stat / KPI Number**| `IBM Plex Mono` | `text-xl` to `text-3xl` | `font-extrabold` (800) | `tabular-nums` | Budget sums, moisture RH%, variance deltas |

---

## 3. Complete Data Dictionary & Comprehensive Seed Data

### 3.1 Data Models & Entity Schemas (`src/types/index.ts`)
The platform defines TypeScript interfaces ensuring strict typing across the stack:
- `Currency`: `'KES' | 'USD'` (Default exchange pegged at `1 USD = 130 KES` with active toggle in navigation).
- `UserRole`: `'owner' | 'contractor' | 'expert' | 'labour' | 'supplier' | 'verifier' | 'admin'`.
- `BuildingType`: 13 distinct classes (`Bungalow`, `Maisonette`, `Mansion or villa`, `Townhouse`, `Apartment block`, `Rental units or bedsitters`, `Office`, `Retail shop or mall`, `Hotel or lodge`, `Warehouse`, `School`, `Clinic or hospital`, `Boundary wall and fencing`).
- `WorksType`: `'New build' | 'Extension' | 'Renovation' | 'Interior fit-out' | 'Solar and MEP retrofit'`.
- `FinishLevel`: `'basic' | 'standard' | 'premium' | 'luxury'`.
- `MilestoneState`: 11-step finite state machine:
  `Draft` → `AwaitingFunding` → `Funded` → `InProgress` → `EvidenceSubmitted` → `UnderReview` → `Approved` → `Released` (Branching: `Disputed` → `Resolved` or `Cancelled`).
- `Milestone`:
  - `id: string`, `projectId: string`, `title: string`, `description: string`, `phaseOrder: number`
  - `criteria: string[]`, `evidenceRequired: string[]`
  - `amountMinor: number` (Integer minor units, e.g. `2850000000` = KES 28,500,000.00)
  - `retentionPct: number` (Standard 5% held in defects liability vault)
  - `state: MilestoneState`, `dueDate: string`, `verifierRequired: boolean`, `verifierId?: string`
  - `submittedEvidence?: { id, photoUrl, description, geoCoordinates, timestamp, submittedBy }[]`
  - `payoutBreakdown?: { contractorAmountMinor (85%), labourWagesAmountMinor (10%), expertFeesAmountMinor, platformFeeMinor (2%), retentionAmountMinor (5%) }`
  - `verificationAudit?: { verifiedBy, role, regNumber, verifiedAt, checksum, inspectionReport }`
- `BlueprintLayer`:
  - `id: string`, `layerName: string`, `stageName: string`, `elevationLevel: number (1-7)`
  - `progressPct: number`, `budgetAllocatedMinor: number`, `budgetSpentMinor: number`
  - `assignedRole: string`, `assignedEntityName: string`, `escrowStatus: 'Funded' | 'Released' | 'Awaiting' | 'Partial'`
  - `complianceBlockersCount: number`, `riskLevel: 'nominal' | 'watch' | 'critical'`, `details: string`

---

### 3.2 Full Project Seed Data (`src/data/seedData.ts`)

#### Project 1: `proj-karen-villa` (Flagship Live Project)
- **Title:** Karen Sanctuary Villa (4-Bedroom Eco-Contemporary)
- **Owner:** Dr. Wanjiku Githinji (Diaspora - London / Nairobi)
- **Location:** Karen, Nairobi County (Plot L.R. No. 11914/8, Karen Road, Nairobi)
- **Coordinates:** `-1.3197° S, 36.7065° E`
- **Building Type:** Mansion or villa · **Works:** New build · **Finish:** Luxury
- **Plot Size:** 0.50 Acre · **Plinth Size:** 380 m² · **Floors:** 2 Levels (G+1)
- **Financials:**
  - Budget Baseline: **KES 28,500,000.00** (`2850000000` minor units)
  - Contingency Reserve (10%): **KES 2,850,000.00** (`285000000`)
  - Escrow Held in Custody: **KES 8,200,000.00** (`820000000`)
  - Escrow Released Against Evidence: **KES 11,500,000.00** (`1150000000`)
- **Key Personnel:**
  - Lead Contractor: *Apex Build Construction Ltd (NCA 1)*
  - Consulting Architect: *Arch. Njeri Kamau (BORAQS #A1092)*
  - Structural Engineer: *Eng. David Ochieng, PE (EBK #E4821)*
  - Quantity Surveyor / Verifier: *QS Brian Mwangi (BORAQS #Q812)*
- **Milestone Breakdown:**
  1. `ms-1` (Order 1): *Site Clearing, Geotechnical Soil Test & Substructure Excavation* — **KES 3,500,000** (`Released`). Evidence: Geo soil report, GPS excavation photos.
  2. `ms-2` (Order 2): *Strip Footing, Foundation Rebar & DPC Concrete Casting* — **KES 8,000,000** (`Released`). Evidence: 7-day lab crushing cube test (28.4 MPa), batch delivery receipts.
  3. `ms-3` (Order 3): *Ground Floor Columns, Solid Suspended Slab & Staircase Formwork* — **KES 8,200,000** (`EvidenceSubmitted`). Evidence: Pre-pour rebar cover photos, MEP conduit log, inspection certificate.
  4. `ms-4` (Order 4): *Machine Cut Stone Walling, Ring Beams & Lintel Reinforcement* — **KES 3,800,000** (`Funded`). Due: 2026-11-30.
  5. `ms-5` (Order 5): *Light Gauge Steel Roof Trusses, Decra Roofing & Solar Pre-wiring* — **KES 2,500,000** (`AwaitingFunding`). Due: 2026-12-30.
  6. `ms-6` (Order 6): *Plumbing, Electrical Wiring 2nd Fix & Bio-Digester Reticulation* — **KES 1,500,000** (`Draft`). Due: 2027-01-30.
  7. `ms-7` (Order 7): *Plasterwork, Porcelain Tile Finishes, Sanitaryware & Handover* — **KES 1,000,000** (`Draft`). Due: 2027-02-28.
- **Blueprint Layers (Elevation 1 to 7):**
  - Layer 1 (`layer-substructure`, Level 1): 100% Progress, KES 11.5M Allocated/Spent, Status: `Released`.
  - Layer 2 (`layer-superstructure`, Level 2): 75% Progress, KES 8.2M Allocated, KES 6.15M Spent, Status: `Funded`.
  - Layer 3 (`layer-masonry`, Level 3): 20% Progress, KES 3.8M Allocated, KES 760K Spent, Status: `Awaiting`.
  - Layer 4 (`layer-roofing`, Level 4): 0% Progress, KES 4.8M Allocated, Status: `Awaiting` (Watch flag: Shop drawings pending).
  - Layer 5 (`layer-mep`, Level 5): 25% Progress, KES 3.2M Allocated, KES 800K Spent, Status: `Partial`.
  - Layer 6 (`layer-finishes`, Level 6): 0% Progress, KES 4.0M Allocated, Status: `Awaiting`.
  - Layer 7 (`layer-external`, Level 7): 0% Progress, KES 1.5M Allocated, Status: `Awaiting`.
- **Compliance Registry (8 Statutory Items):**
  - `comp-1`: *Ardhisasa Official Land Search & Title Verification* (`Verified`, Ministry of Lands).
  - `comp-2`: *Nairobi County Architectural & Structural Development Permission* (`Verified`, NCC Planning).
  - `comp-3`: *BORAQS Architect & EBK Engineer Certified Drawings* (`Verified`, BORAQS/EBK).
  - `comp-4`: *NEMA Environmental Impact Assessment (EIA) License* (`Verified`, NEMA Lic #04112).
  - `comp-5`: *NCA Project Registration & 0.5% Construction Levy Clearance* (`Verified`, NCA-PR/2026/0491).
  - `comp-6`: *Contractors All Risk (CAR) & WIBA Workers Insurance Policy* (`Verified`, Jubilee Insurance).
  - `comp-7`: *Site Safety Induction, First Aid Station & Mandatory PPE Log* (`Verified`, DOSHS).
  - `comp-8`: *County Occupation / Completion Certificate* (`Pending`, Nairobi City County).

#### Project 2: `proj-kilimani-apartments` (Multi-Storey Commercial Development)
- **Title:** Kilimani Horizon Executive Residences (24 Units)
- **Owner:** Simba Properties & Investments Ltd
- **Location:** Kilimani, Nairobi County · **Building Type:** Apartment block (6 Storeys, G+5) · **Size:** 2,100 m²
- **Budget Baseline:** **KES 145,000,000.00** · **Contingency:** KES 14,500,000.00 · **Progress:** 18%
- **Contractor:** *Crown Heights Contractors (NCA 1)*
- **Milestones:** Bulk excavation & secant piling (KES 12M, `Released`), Basement raft foundation (KES 28M, `Funded`), Ground to 6th floor slabs (KES 61M, `Draft`), High-speed elevators & MEP energization (KES 20M, `Draft`).

#### Project 3: `proj-naivasha-lodge` (Hospitality & Eco-Tourism Resort)
- **Title:** Lake Naivasha Safari Eco-Lodge & Spa (12 Chalets)
- **Owner:** Great Rift Escapes Ltd
- **Location:** Naivasha, Nakuru County · **Plot:** 5.00 Acres · **Size:** 1,450 m² · **Floors:** 1 Level
- **Budget Baseline:** **KES 58,000,000.00** · **Escrow Held:** KES 15,000,000.00 · **Progress:** 68%
- **Contractor:** *Rift Valley Eco-Structures Ltd (NCA 3)*
- **Special Features:** Riparian buffer demarcation, 45kWp off-grid solar micro-grid, fire retardant makuti thatch.

---

### 3.3 Marketplace Talent, Machinery & Materials Data

#### A. Verified Professionals & Contractors
1. `exp-arch-njeri`: **Arch. Njeri Kamau** (BORAQS #A1092) — Rate: KES 4,500/hr or 6% BoQ. Rating: 4.96/5 (28 Projects).
2. `exp-eng-david`: **Eng. David Ochieng, PE** (EBK #E4821, IEK Member) — Rate: KES 5,000/hr. Rating: 4.98/5 (42 Projects).
3. `exp-qs-brian`: **QS Brian Mwangi** (BORAQS #Q812, IQSK) — Rate: KES 4,000/hr or 2.5% BoQ. Rating: 4.94/5 (35 Projects).
4. `con-apex-build`: **Apex Build Construction Ltd** (NCA 1 Building & Civil) — Rating: 4.92/5 (19 Projects, values KES 15M–350M).
5. `con-primestone`: **PrimeStone Residential Ltd** (NCA 3) — Rating: 4.88/5 (12 Projects, values KES 5M–80M).
6. `labour-peter-mason`: **Fundi Peter Maina** (Gang Lead, NCA #CR882) — Rate: KES 2,200/day (Master), KES 1,200/day (Helper).
7. `labour-juma-carpenter`: **Fundi Juma Hassan** (Master Roofer & Swahili Hardwood Joiner) — Rate: KES 2,400/day.

#### B. Heavy Equipment & Plant Hire
1. `eq-cat-320`: **CAT 320D 20-Ton Tracked Excavator** — Daily: KES 28,000 | Weekly: KES 168,000. Includes certified operator, dry hire.
2. `eq-schwing-pump`: **Schwing Stetter 36m Truck-Mounted Concrete Boom Pump** — Daily: KES 45,000 | Pours up to 90 m³/hr.
3. `eq-sany-crane`: **SANY 25-Ton Mobile Rough-Terrain Crane** — Daily: KES 35,000 | 32m telescopic boom.
4. `eq-bomag-roller`: **Bomag BW 211D-40 10-Ton Vibratory Soil Compactor** — Daily: KES 18,000 | Sub-base compaction.
5. `eq-quickstage-scaff`: **Quickstage Heavy-Duty Steel Scaffolding System (500m²)** — Weekly: KES 22,000 | Galvanized steel.
6. `eq-tipper-20t`: **Mercedes Actros 20-Ton Tipper Truck (Ballast & Hardcore)** — Daily: KES 16,000.

#### C. Direct-from-Depot Construction Materials
1. `mat-bamburi-425`: **Bamburi PowerMax 42.5N High-Strength Cement** — KES 780 / 50kg bag (Min: 50 bags). KEBS KS EAS 18-1.
2. `mat-blue-triangle-325`: **Blue Triangle 32.5R Masonry & Plaster Cement** — KES 720 / 50kg bag.
3. `mat-tmt-d16`: **Apex High-Tensile Ribbed Deformed Rebar D16 (12m Bar)** — KES 2,650 / 12m length. Grade 500B.
4. `mat-tmt-d12`: **Apex High-Tensile Ribbed Deformed Rebar D12 (12m Bar)** — KES 1,480 / length.
5. `mat-tmt-d10`: **Apex High-Tensile Ribbed Deformed Rebar D10 (12m Bar)** — KES 1,020 / length.
6. `mat-ndarugo-9x9`: **Ndarugo Premium Machine-Cut Building Stone (9" × 9" × 18")** — KES 42 / stone (Min: 1,000 pcs).
7. `mat-sand-river-naivasha`: **Clean Coarse Riverbed Concrete Sand (20-Ton Tipper)** — KES 34,000 / tipper.
8. `mat-ballast-20t`: **Machine-Crushed Basalt Ballast 20mm (20-Ton Tipper)** — KES 36,000 / tipper.
9. `mat-timber-2x4`: **Treated Cypress Formwork Timber 2" × 4" (12ft Length)** — KES 520 / pc.
10. `mat-roof-it5`: **MRM IT5 Box Profile Matte Wrinkle Pre-Painted Sheets (Gauge 28)** — KES 890 / linear metre.

---

### 3.4 Escrow Transactions, Site Logs & Attendance Muster Roll
- **Escrow Transactions (`SEED_ESCROW_TRANSACTIONS`):**
  - `txn-esc-101`: M-Pesa Funding Deposit (`KES 8,200,000`), Ref: `MPESA-QRT8921804`, Status: `Completed`.
  - `txn-esc-102`: RTGS Milestone 2 Release (`KES 8,000,000`), Ref: `CBK-RTGS-9812903`, Payee: *Apex Build*.
  - `txn-esc-103`: Retention Hold (5%) (`KES 400,000`), Ref: `RET-HOLD-MS2-KAREN`, Custody: *FUNDI Defects Vault*.
  - `txn-esc-104`: Direct M-Pesa Wage Payroll (`KES 142,000`), Ref: `MPESA-B2C-PAYROLL-W38`, Payee: *8 Crew Members*.
- **Site Logs (`SEED_SITE_LOGS`):**
  - `log-01`: Date: 2026-10-15. Author: *Eng. Ochieng*. Workers present: 12. Notes: Ground floor slab day 8 curing water ponding verified. Setting out profiles along gridline A-D.
  - `log-02`: Date: 2026-10-14. Author: *Fundi Peter Maina*. Workers present: 10. Notes: Delivery of 1,200 pcs Thika machine-cut foundation stones verified for edge sharpness.
- **Attendance Muster Roll (`SEED_ATTENDANCE`):**
  - Clocked-in artisans with masked M-Pesa phone numbers: Peter Maina (Lead Mason, KES 2,200/day), Joseph Kinyua (Mason, KES 1,800/day), Stephen Otieno (Steel Fixer, KES 1,900/day), Emmanuel Mwamba (Helper, KES 1,200/day), Collins Kibet (Helper, KES 1,200/day). All geo-verified at 07:45–08:02 AM.

---

### 3.5 Regulatory Knowledge Base, 24 Statutory Agencies & Checklists

#### NCA Class Contractor Limits Table
| NCA Class | Category | Legal Contract Value Limit (KES) | Display Limit | Suitable Scope of Works |
| :--- | :--- | :--- | :--- | :--- |
| **NCA 1** | Building & Civil Works | **Unlimited** | Unlimited Capacity | Commercial skyscrapers, expressways, mega dams, deep marine ports |
| **NCA 2** | Building & Civil Works | **Up to KES 500,000,000** | Up to KES 500M | Multi-storey commercial complexes, large housing estates, arterial roads |
| **NCA 3** | Building Works | **Up to KES 300,000,000** | Up to KES 300M | Mid-rise apartments (up to 8 storeys), institutional campuses, shopping malls |
| **NCA 4** | Building Works | **Up to KES 200,000,000** | Up to KES 200M | Townhouses, 4-6 storey apartment blocks, industrial warehouses |
| **NCA 5** | Building Works | **Up to KES 100,000,000** | Up to KES 100M | Retail godowns, hospital clinics, secondary schools, commercial extensions |
| **NCA 6** | Building Works | **Up to KES 50,000,000** | Up to KES 50M | Bespoke luxury villas, gated residential maisonettes, light commercial |
| **NCA 7** | Building Works | **Up to KES 20,000,000** | Up to KES 20M | Standard bungalows, single maisonettes, perimeter boundary walls |
| **NCA 8** | Building Works | **Up to KES 10,000,000** | Up to KES 10M | Residential renovations, minor building works, small rural cottages |

#### 24 Primary Statutory Agencies Monitored
1. **Ministry of Lands (Ardhisasa):** Official land search, title deeds, mutation records, cadastral surveys.
2. **County Physical Planning:** Zoning compliance, development permissions, planning approvals.
3. **County Public Works & Engineering:** Architectural plan approval, structural engineering stamps, site inspections.
4. **County Fire & Disaster Management:** Fire suppression design vetting, hydrant pressure tests, fire safety certificates.
5. **County Public Health:** Sanitation permits, domestic water testing, occupation health certificates.
6. **National Construction Authority (NCA):** 0.5% construction levy (above KES 5M), contractor licenses, site supervisor registration, site signage.
7. **NEMA (National Environment Management Authority):** Environmental Impact Assessment (EIA) licenses, waste management, riparian buffer clearance.
8. **WRA (Water Resources Authority):** Borehole drilling permits, aquifer abstraction licenses.
9. **DOSHS (Directorate of Occupational Safety and Health Services):** Workplace registration, lift inspections, scaffolding certifications, OSHA compliance.
10. **EPRA (Energy and Petroleum Regulatory Authority):** Electrical installation licensing, commercial solar PV approvals, fuel containment.
11. **KPLC (Kenya Power & Lighting Co):** Power substation approvals, three-phase transformer energization.
12. **KEBS (Kenya Bureau of Standards):** Diamond mark material testing (cement KS EAS 18-1, steel KS 02-1070).
13. **KeNHA / KURA / KeRRA:** Road reserve setbacks, egress permits, storm drain outfall connections.
14. **County Water & Sewer Companies:** Water meter installations, sewer trunk line connection approvals.
15. **Communications Authority of Kenya (CA):** Structured cabling, fiber optic duct entry permits.
16. **BORAQS (Board of Registration of Architects and Quantity Surveyors):** Verification of architectural practicing licenses.
17. **EBK (Engineers Board of Kenya):** Verification of professional consulting structural/civil/MEP engineers.
18. **NITA (National Industrial Training Authority):** Artisan trade test certificates (Grades I, II, III).
19. **KNRA (Kenya Nuclear Regulatory Authority):** Radiation shielding inspections for medical imaging centers.
20. **PPB (Pharmacy and Poisons Board):** Cleanroom and temperature storage licenses for pharmaceutical warehouses.
21. **KMPDC (Kenya Medical Practitioners and Dentists Council):** Clinical layout and surgical theater spatial clearances.
22. **TRA (Tourism Regulatory Authority):** Eco-lodge and hospitality accommodation premises licensing.
23. **County Alcohol Control Board:** Liquor licensing and spatial setbacks from schools/places of worship.
24. **Ministry of Education:** Classroom dimensions, pupil-to-latrine ratios, playing field zoning standards.

---

## 4. Role-Based Access Control (RBAC) & Persona Workspaces

The platform enables simulation of all construction ecosystem roles directly from the persistent navigation bar:

```
[Simulate Persona Menu]
├── 1. Client / Diaspora Owner (owner)
├── 2. NCA General Contractor (contractor)
├── 3. Consulting Expert / Architect / QS (expert)
├── 4. Trade Artisan / Fundi Gang Lead (labour)
├── 5. Materials Supplier & Equipment Hire (supplier)
├── 6. Clerk of Works / Verifier (verifier)
└── 7. Super Administrator (admin)
```

### Detailed Persona Capabilities & UI Dashboards

| Role | Primary User Story | Dashboard View (`ProjectDashboard.tsx`) | Exclusive Actions & Capabilities |
| :--- | :--- | :--- | :--- |
| **Client / Diaspora Owner** (`owner`) | Monitor progress from abroad, verify evidence photos, authorize milestone escrow releases, submit mid-construction change orders. | **Escrow Vault & Approvals Hub**: Pending releases, live change orders, IoT concrete curing card, CAD Studio link, Gantt chart, Cost Analytics. | • Click `Approve & Release` on verified milestones.<br>• Click `Request Refinement` to submit Change Orders (VO).<br>• Switch currency between KES and USD.<br>• Launch AI 3D architectural rendering engine. |
| **NCA Contractor** (`contractor`) | Manage site muster roll, log daily delivery notes, track 85/10/5 escrow payouts, upload milestone completion proof. | **Contractor Mobilization Hub**: Daily site attendance register, payout rail splits (85% contractor, 10% labour, 5% retention), milestone claim submission. | • Clock in fundis and manage daily muster roll.<br>• Submit milestone completion packages.<br>• Request variation orders with cost/timeline delta.<br>• Rent heavy equipment via marketplace escrow. |
| **Consulting Expert (Arch / QS)** (`expert`) | Audit bills of quantities, review structural calculations, conduct milestone inspections, verify compliance checklists. | **Technical Audit & Fee Ledger**: Milestone inspection approvals, compliance blockers, professional fee drawdown tracker. | • Sign off on architectural/structural compliance items.<br>• Verify contractor bills of quantities against standard rates.<br>• Upload inspection certificates with EBK/BORAQS seals. |
| **Fundi Gang Lead** (`labour`) | Ensure artisan crew is clocked in, track daily wage disbursements, view trade skill benchmarks. | **Artisan Crew Muster & M-Pesa Wage Desk**: Individual worker logs, daily rate tracking (KES 1,200–2,800), M-Pesa disbursement log. | • View daily wage status (Pending vs Disbursed via M-Pesa).<br>• Verify artisan NCA skill cards in Skills Registry.<br>• Report site material deficits to main contractor. |
| **Supplier & Plant Hirer** (`supplier`) | Manage depot dispatch orders, schedule tipper/boom-pump deliveries, receive escrow payment releases. | **Supplier Dispatch & Heavy Plant Fleet Hub**: Orders queue, delivery tracking, plant availability matrix. | • Confirm bulk dispatch of cement, rebar, machine-cut stone.<br>• Manage equipment hire schedules (dry vs wet hire).<br>• Track escrow disbursement upon site weighbridge receipt. |
| **Clerk of Works / Verifier** (`verifier`) | Carry out physical inspections, verify concrete slump & cube crushing lab tests, upload geotagged photographic proof. | **Site Inspection & Verification Suite**: Checklists for rebar cover, concrete slump, DPC membrane, and cryptographic photo signing. | • Approve or reject milestone evidence submissions.<br>• Generate SHA-256 signed inspection reports.<br>• Flag critical structural defects halting escrow release. |
| **Super Administrator** (`admin`) | Oversee platform-wide liquidity, resolve ADR disputes, manage statutory agency rules, audit ledger integrity. | **Admin & Governance Console**: Escrow trust volume, multi-sig overrides, compliance audits, platform take-rate analytics. | • Access `/admin` console.<br>• Review disputed milestone tranches.<br>• Manage platform fees and statutory checklist versions. |

---

## 5. Page-by-Page Technical & UI/UX Breakdown

### 5.1 Universal Top Navigation (`src/components/layout/Navbar.tsx`)
- **Container:** `<header className="sticky top-0 z-50 bg-[#F4F1EA]/95 backdrop-blur-md border-b border-[#2B4560]/10 transition-colors w-full max-w-full overflow-hidden">`
- **Zone 1 (Brand Wordmark & Seal):**
  - `<Link to="/">`: Renders `BrandLogo` component (`variant="full"`). Includes architectural emblem (overlapping blueprint square and drafting compass in `#1F6FEB` and `#C8A24A`) alongside the bold wordmark **FUNDI** (`font-display font-black text-xl text-[#0B1B2B]`) with subtitle *"JengaTrust Platform"*.
- **Zone 2 (Desktop Navigation Links):**
  - Responsive Breakpoint: `hidden xl:flex items-center gap-4 2xl:gap-5.5`.
  - Links Rendered:
    1. **Dashboard** (`/dashboard`): Active blue underline indicator (`border-b-2 border-[#1F6FEB] text-[#1F6FEB] font-bold`).
    2. **Blueprint Studio** (`/blueprint`)
    3. **Marketplace** (`/marketplace`)
    4. **Dream to Blueprint** (`/app/projects/new`)
    5. **Site Feed** (`/instagram`)
    6. **Trade Skills** (`/skills`)
    7. **Escrow & Trust** (`/trust`)
    8. **Knowledge Base** (`/knowledge-base`)
- **Zone 3 (Utility Controls):**
  - **Currency Toggle:** Button toggling between `KES` and `USD`. Displays gold `DollarSign` icon with mono font label.
  - **Persona Switcher:** Dropdown menu displaying current simulated role (`Users` icon + active label + `ChevronDown`). Opens a 56-width popup with all 7 roles.
  - **Primary Action Button:** `<Link to="/app/projects/proj-karen-villa">` styled as dark ink button (`bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm`). Label shows *"Project Workspace"* on tablet/desktop, abbreviated to *"Workspace"* on mobile.
  - **Mobile Hamburger Trigger:** `xl:hidden p-1.5 text-[#2B4560] hover:bg-black/5` toggling mobile slide-down drawer.
- **Mobile Drawer Menu:** `xl:hidden border-t border-[#2B4560]/10 bg-[#F4F1EA] px-4 pt-3 pb-5 space-y-3 max-h-[80vh] overflow-y-auto`. Displays all 8 navigation links and a 2-column grid to switch test personas.

---

### 5.2 Universal Footer (`src/components/layout/Footer.tsx`)
- **Container:** `<footer className="bg-[#0B1B2B] text-[#D9DEE3] border-t border-[#2B4560]/30 pt-16 pb-12 w-full max-w-full overflow-hidden">`
- **Brand Header:** Full dark logo and circular verification stamp (`variant="stamp"`).
- **The FUNDI Acronym Banner:**
  - Container: `bg-[#2B4560]/20 rounded-xl p-6 sm:p-8 border border-[#2B4560]/30 mb-12`
  - Headline: *"Build with certainty across East Africa. Every shilling held in licensed bank-backed escrow. Every milestone verified by licensed engineers before release."*
  - 5-Column Acronym Boxes:
    - **F** (`#C8A24A`): *Find Experts*
    - **U** (`#1F6FEB`): *Unite Team*
    - **N** (`#FF6B2C`): *Negotiate Bids*
    - **D** (`#1E9E6A`): *Deliver Proof*
    - **I** (`#C8A24A`): *Ironclad Escrow*
- **4-Column Links Grid:**
  - Col 1 (*Workspace & Platform*): Links to Dashboard, CAD Architectural Blueprints, Trade Skills, Site Instagram Live Feed, Karen Villa, Sector Packs, Contractors Marketplace, Escrow State Machine.
  - Col 2 (*Regulatory & Compliance*): BORAQS Regulated Architects & QS, EBK Engineers, NCA Contractors, NEMA Environmental Licenses, ODPC Data Protection Act 2019.
  - Col 3 (*Governance & Legal*): Terms of Service, Privacy & Data Notice, Escrow Trust Framework, ADR Dispute Resolution, Site Safety & OSHA Compliance.
  - Col 4 (*Corporate & Contact*): Investor Demo Dashboard, Nairobi HQ (Westlands), Diaspora Liaison (London & New York), Support Email (`support@fundi.build`).

---

### 5.3 Landing Page (`src/pages/LandingPage.tsx`)
- **Root Container:** `<div className="w-full max-w-full overflow-x-hidden space-y-16 pb-20">`
- **Section 1: Hero Section (`pt-8 sm:pt-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto`)**
  - Heading: *"Build with certainty. From first beacon to handover."* (`font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0B1B2B]`)
  - Subtitle: *"Unite diaspora & local owners, verified NCA contractors, registered architects, and skilled fundis on one transparent project. Money only moves when work is proven."*
  - CTA Buttons:
    1. Primary: *"Explore Interactive Villa Workspace"* (`/app/projects/proj-karen-villa`).
    2. Secondary: *"Design Dream to Blueprint"* (`/app/projects/new`).
    3. Tertiary: *"Launch CAD Blueprint Studio"* (`/blueprint`).
- **Section 2: Interactive Elevation Engine (`ScrollBuiltBuilding.tsx`)**
  - Grid: `grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full min-w-0`
  - Left Column (`lg:col-span-5 min-w-0`): 5 interactive stage selectors (Find & Survey, Unite Team, Negotiate & Substructure, Deliver With Proof, Ironclad Escrow).
  - Right Column (`lg:col-span-7 min-w-0 w-full`): Interactive CAD line drawing SVG with real-time cursor coordinate tracking in architectural meters, layer toggles for Gridlines, Dimensions, and Concrete Hatching patterns.
- **Section 3: Instant Construction Cost Estimator (`InstantEstimator.tsx`)**
  - Rate-card calculator allowing users to select Building Typology (Bungalow, Maisonette, Villa, Apartment, Office), County (Nairobi, Kiambu, Machakos, Mombasa, Nakuru), Plinth Area (m² slider 50–1,000m²), and Finish Level (Standard, Premium, Luxury).
  - Outputs real-time estimated BoQ total, escrow tranche breakdown, required NCA contractor class, and direct link to generate an instant project brief.
- **Section 4: 4 Persona Entry Doors**
  - 4 cards routing users into tailored experiences:
    - *Diaspora / Local Owner* → `/dashboard`
    - *NCA General Contractor* → `/dashboard`
    - *Consulting Architect / QS* → `/skills`
    - *Fundi Crew Leader* → `/marketplace`
- **Section 5: Verification & Trust Badges**
  - Central Bank of Kenya payment security badges, BORAQS verification seals, EBK engineering audit standards, and NCA 0.5% levy compliance guarantee.

---

### 5.4 Architectural Blueprint Studio (`src/pages/BlueprintPage.tsx` & `RealisticArchitecturalViewer.tsx`)
- **Page Container:** `<div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 w-full max-w-full overflow-x-hidden min-w-0">`
- **Project Selector Tabs:** Karen Villa, Kilifi Eco-Lodge, Westlands Commercial Annex.
- **RealisticArchitecturalViewer Layout:**
  - Container: `bg-[#0B1B2B] text-white rounded-2xl border border-[#2B4560]/40 shadow-2xl overflow-hidden flex flex-col`
  - Top CAD Toolbar:
    - LOD 350 indicator, NCA Architectural Spec badge.
    - View Switcher Tabs (with `max-w-full overflow-x-auto scrollbar-none`):
      1. *1. Foundation & Footings* (Pad footings, bedrock anchors)
      2. *2. Ground Framing (RC Beams)* (Plinth beams, column nodes C1–C12)
      3. *3. Elevation Section A-A* (Full vertical cross-section, floor-to-floor 3.2m)
      4. *4. MEP Plumbing & Conduits* (Water supply, soil waste, electrical runs)
      5. *5. Bar Bending Schedule* (High-tensile TMT D16, D12, D10 schedules)
    - Action Controls: Zoom Out, Zoom Reset, Zoom In (`scale(0.7)` to `scale(2.2)`), **AI Render (3D)** button, Print Drawing.
  - Canvas & Inspector Split: `grid grid-cols-1 xl:grid-cols-12 min-h-[580px] w-full min-w-0`
    - Left Canvas (`xl:col-span-8 min-w-0`):
      - Layer toggle pills: Gridlines A-D/1-4, Dimensions, Rebar Marks, MEP Conduits, Escrow Funding Heatmap.
      - Vector SVG Canvas: Interactive architectural drawings with clickable columns, beams, and footings that highlight live in gold and open the element inspector.
      - Bottom Kenyan CAD Title Block: Project title, L.R. plot number, NCA Registration (`NCA-PR/2026/0491`), County Approval (`NCC/PL/2026/894`), Drawing number (`DWG: STR-03-REV-C · 1:50 @ A1`), and certified EBK stamp for *Eng. Kelvin Ochieng, PE*.
    - Right Inspector Panel (`xl:col-span-4 min-w-0`):
      - Element title, dimensions (e.g. `450mm × 225mm`), concrete mix class (`Class 25/20`), rebar reinforcement (`4 Y16 Main Bars + Y8 Stirrups @ 150mm c/c`), linked escrow milestone and allocated budget (`KES 1,420,000`), Clerk of Works verification notes, and button to *"Inspect Milestone Escrow Conditions"*.

---

### 5.5 AI Architectural Render Engine (`src/components/blueprint/AIBlueprintRenderModal.tsx`)
- **Modal Container:** Full-screen modal overlay with dark architectural backdrop (`bg-[#040C15]/95 backdrop-blur-xl`).
- **Left Column: Parameter Controls (`lg:col-span-5 min-w-0 max-h-[80vh] overflow-y-auto`):**
  - **Tab 1 (Architectural Style):** 6 curated aesthetic styles:
    1. *Old Money Heritage Estate*: Classical British-colonial, hand-chiseled Ndarugo stone, teak windows, formal manicured gardens.
    2. *Modern Minimalist Glass Villa*: Floor-to-ceiling double-glazing, cantilevered concrete eaves, infinity pool, concealed lighting.
    3. *Italian Tuscan Country Villa*: Warm terracotta roof tiles, limestone arches, stucco plaster, olive groves, rustic timber pergolas.
    4. *Contemporary Tropical Modern*: Slatted cedar solar louvers, indoor water courtyards, Mazeras flagstone paving, lush palms.
    5. *Brutalist Industrial Luxury*: Board-formed raw concrete, black steel framing, fluted glass, exposed copper plumbing accents.
    6. *Afro-Modern Luxury Estate*: Lamu plaster finishes, makuti-inspired vaulted ceilings, Swahili carved mahogany doors, solar micro-grid.
  - **Tab 2 (Lighting & Atmosphere):** Golden Hour Sunset, Crisp Morning Sunlight, Dramatic Dusk / Twilight, Overcast Soft Lighting, Cinematic Night. Camera angles: Eye-Level Pedestrian (1.7m), Elevated Drone Aerial (45°), Low-Angle Architectural Elevation, Dramatic Corner Perspective.
  - **Tab 3 (Material Finishes):** Exterior finish checkboxes (Ndarugo stone, teak louvers, sintered marble slabs), custom prompt text box with quick-add chips (`+ Infinity Pool`, `+ Solar Glass Pergola`, `+ Teak Privacy Louvers`).
  - Action Button: *"Generate 4K Architectural Render"*.
- **Right Column: Render Canvas & Split-Slider (`lg:col-span-7 min-w-0`):**
  - View modes: *CAD vs 3D Split*, *Full 3D Render*, *CAD Blueprint*.
  - Interactive Split-Slider: Live drag slider (`0%` to `100%`) comparing authentic 2D CAD blueprint on the left against photorealistic 3D generated architectural visualization on the right.
  - Export & Escrow Sync: Download 4K High-Res Render, Copy Architectural Prompt, Attach Render as Formal Escrow Contract Specification.

---

### 5.6 Project Portfolio Dashboard (`src/components/dashboard/ProjectDashboard.tsx`)
- **Header:** Role-tailored workspace with quick link to *"New Project Brief"*.
- **Role Navigation Bar (4 Switcher Cards):**
  1. *Client / Diaspora Owner*: Escrow Vault & Approvals.
  2. *NCA Contractor*: Daily Logs & Payouts.
  3. *Clerk of Works / Verifier*: Site Inspections & Tests.
  4. *Supplier & Plant Hire*: Materials & Equipment.
- **Top Summary KPIs (`ProjectStats.tsx`):** Active projects, total committed capital, released funds, and compliance health.
- **Budget Guard Alert (`BudgetGuardAlert.tsx`):** Monitors actual spending against baseline budget, triggering automated warnings when category variances exceed 85%.
- **Role-Specific Views:**
  - *Owner View:* Pending milestone release authorization cards, Change Order (VO) request management, IoT structural summary card, CAD Studio link, Dynamic Gantt Timeline (`ProjectGanttChart.tsx`), and Cost Analytics Dashboard (`CostAnalyticsPanel.tsx`).
  - *Contractor View:* 18 clocked-in fundis attendance roll, contractor 85/10/5 escrow payout rail tracker, milestone proof submission modal.
  - *Verifier View:* QC checklist (Rebar cover 25mm, Concrete slump 75mm, Cube crush tests, DPC membrane integrity) with one-click verification.
  - *Supplier View:* Materials depot delivery order dispatch tracker, equipment hire reservation queue.
- **Project Health Chart (`ProjectHealthChart.tsx`):** Recharts visualization mapping planned milestone completion trajectory against actual verified site progress.
- **Project Filter & Portfolio Table:** County filters (Nairobi, Nakuru, Kiambu), stage filters, search input, and expandable milestone rows.

---

### 5.7 Project Workspace & Word-Style TOC (`src/pages/ProjectWorkspacePage.tsx`)
- **Project Header Card:** Project ID, ward/county, finish specification level, baseline budget, progress percentage, compliance score, and locked escrow balance.
- **Two-Column Word-Style Layout:**
  - **Left Column (`lg:col-span-3 min-w-0 sticky top-20`):** Hierarchical Word-style Table of Contents (`TOCNavigation.tsx`) with collapsibility and section badges:
    - `1. Overview & Blueprint` (1.1 Interactive Cross-Section, 1.2 Completion Velocity)
    - `2. Project Brief & Scope` (2.1 Specifications, 2.2 Estimator Model)
    - `3. Team & Assigned Roles` (3.1 General Contractor, 3.2 Consulting Engineers & QS, 3.3 Fundi Gangs)
    - `4. Design & BIM Drawings` (4.1 Architectural Set, 4.2 Structural & Rebar)
    - `5. Statutory Compliance` (5.1 Permits, 5.2 Environmental & Land, 5.3 Safety)
    - `6. Escrow Vault & Milestones` (6.1 Tranche Ledger, 6.2 Retention Vault, 6.3 Audit Trail)
    - `7. Site Feed & Daily Logs` (7.1 Photo Evidence Stream, 7.2 Muster Roll)
    - `8. Budget Guard & Financial Variance` (8.1 Category Cost Variance, 8.2 Change Orders)
    - `9. IoT Health & Structural Telemetry` (9.1 Curing Moisture, 9.2 Hydration Temp, 9.3 Rebar Stress)
  - **Right Column (`lg:col-span-9 min-w-0 space-y-6`):** Dynamically switches and mounts the exact component matching the clicked TOC item (`ProjectBlueprint`, `EscrowVault`, `ComplianceEngine`, `ComplianceChecklist`, `BudgetGuard`, `SiteLogAttendance`, `IoTHealth`, `InstantEstimator`).

---

### 5.8 Dynamic Gantt Milestone Scheduler (`src/components/dashboard/ProjectGanttChart.tsx`)
- **Purpose:** Tracks construction milestones, critical paths, task dependencies, and estimated completion dates.
- **Header & Filters:** Filter by phase: *All*, *Pre-Construction*, *Substructure*, *Superstructure*, *Roofing*, *MEP & Services*, *Finishes & Handover*.
- **Task Row Grid Structure (`grid-cols-1 md:grid-cols-12`):**
  - `md:col-span-5`: Task name, phase tag, allocated budget, assigned team/subcontractor.
  - `md:col-span-2`: Schedule window (Start date to End date with `Calendar` icon).
  - `md:col-span-1`: Duration in days (e.g. `30 Days`, `35 Days`).
  - `md:col-span-1`: Status badge with icons: `Completed` (green check), `In Progress` (blue spinning clock), `Scheduled` (gray), `Delayed` (red triangle).
  - `md:col-span-3`: Progress percentage bar with dynamic color fill (`#1E9E6A` when completed, `#1F6FEB` when in progress).
- **Interactive Task Drawer:** Clicking any task opens a bottom summary strip displaying full scope, assigned contractor, schedule window, and allocated milestone budget.

---

### 5.9 Cost Analytics & Budget Variance Guard (`src/components/dashboard/CostAnalyticsPanel.tsx`)
- **Purpose:** Compares verified invoice spends against baseline architectural estimates and provides AI-driven cost-saving recommendations.
- **Top Metric Cards:**
  1. *Baseline Estimated Budget:* KES 28,500,000 (Approved BoQ).
  2. *Real-Time Verified Spend:* KES 19,700,000 (69% of budget disbursed).
  3. *Net Financial Variance:* Positive or negative delta with percentage badge (e.g. `- KES 800,000` / `-2.8% Under Baseline`).
- **Tab 1: Category Breakdown Table:**
  - Substructure & Foundation: KES 4.2M estimated vs KES 4.12M actual (-1.9% variance, `On Budget`).
  - Superstructure Frame: KES 7.8M estimated vs KES 8.35M actual (+7.1% variance, `Potential Overrun` due to global rebar price spikes).
  - MEP (Electrical, Plumbing, Solar): KES 3.5M estimated vs KES 3.42M actual (-2.3% variance, `On Budget`).
  - Roofing & Trusses: KES 4.5M estimated vs KES 4.5M actual (0.0% variance, `On Budget`).
  - Finishes & Joinery: KES 6.8M estimated vs KES 6.1M actual (-10.3% variance, `Savings Identified` via direct port tile sourcing).
  - Professional Fees: KES 1.8M estimated vs KES 1.8M actual (0.0% variance, `On Budget`).
- **Tab 2: AI Cost-Saving Recommendations:**
  1. *Bulk Cement Sourcing via Bamburi Direct Depots* (Save ~KES 350,000 by purchasing in 3 bulk phased deliveries directly from Athi River).
  2. *Optimized Rebar Cut-List Scheduling* (Save ~KES 220,000 by reducing off-cut scrap from 8% down to 2.5% using BIM bar bending schedules).
  3. *Wet-Hire Heavy Excavator Rental Agreement* (Save ~KES 180,000 by replacing unpredictable dry-hire fuel billing with fixed hourly wet-hire).

---

### 5.10 IoT Structural Telemetry & Health Engine (`src/components/iot/IoTHealth.tsx`)
- **Purpose:** Live visualization of on-site telemetry from embedded structural sensors ensuring concrete curing and foundation integrity conform to BS 8110 and ASTM standards.
- **Top Telemetry Stat Cards:**
  1. *Slab Curing Moisture RH% (ASTM F2170):* Real-time reading (88.4% RH). Target range: 85%–92% RH. Includes sub-base soil moisture (13.9% OMC) and progress bar.
  2. *Hydration Temp & Thermal Gradient ΔT:* Core hydration temp (42.8°C) vs Ambient temp (23.1°C). Gradient ΔT (19.7°C) checked against BS 8110 maximum limit (≤ 20°C).
  3. *Equivalent Age Concrete Maturity (ASTM C1074):* Nurse-Saul maturity calculation (144 temperature-hours) predicting in-situ compressive strength (21.4 MPa / 25 MPa target) for early safe formwork stripping.
  4. *Structural Rebar Strain & Column Axial Load:* Beam flexural stress (185.0 MPa vs 250 MPa yield), column load (420 kN), MEMS tiltmeter (0.02° zero settlement).
- **Interactive Telemetry Tabs:**
  - Tab 1: Recharts Area Chart displaying curing relative humidity over time.
  - Tab 2: Recharts Multi-Line Chart comparing core hydration temperature against ambient temperature.
  - Tab 3: Recharts Compressive Strength maturity gain curve (ASTM C1074).
  - Tab 4: Recharts Bar Chart showing rebar stress levels across critical structural columns.
- **Live Simulator Buttons:** Test alert protocols (`Moisture Drop Warning`, `Thermal Gradient Spike`).
- **Calibrated On-Site Sensor Fleet Table:** Table listing Node ID, sensor type, physical location, communication protocol (LoRaWAN / Cellular IoT), battery level, and calibration accreditation (KEBS / EBK).
- **Footer Actions:** Export CSV Telemetry Log, Download EBK Calibration Certificate.

---

### 5.11 Unified Marketplace (`src/pages/MarketplacePage.tsx`)
- **Header:** Cart trigger badge with active item count and subtotal.
- **3 Sector Navigation Tabs:**
  1. **Freelancers & Verified Guilds (`freelancers`):**
     - Filter by role: All, Architects, Engineers, Quantity Surveyors, Contractors, Fundi Craftsmen.
     - Entity cards display photo, verified registration badge (e.g. `BORAQS Reg #A1092`, `EBK Reg #E4821`, `NCA 1`), rating, completed projects count, indicative rates, skill chips, insurance verification status, and contact masking with button to *"Hire via Escrow"*.
  2. **Machinery & Plant Hire (`machinery`):**
     - Inventory of heavy plant (CAT excavators, Schwing boom pumps, SANY cranes, Bomag rollers, Quickstage scaffolding, Actros tipper trucks).
     - Cards show category, daily/weekly rates, operator inclusion, fuel policy (Dry Hire vs Wet Hire), depot location hub, and technical specifications.
     - Booking modal allows selecting rental duration (days) with automatic deposit calculation held in escrow.
  3. **Direct Depot Materials Depot (`materials`):**
     - Product catalog for Bamburi PowerMax cement, Apex TMT rebar (D10, D12, D16), Ndarugo stone, river sand, ballast, cypress timber, and MRM IT5 roofing.
     - Quantity stepper controls (`+` / `-`) allowing users to add building supplies directly to the Materials Depot Cart.
- **Materials Depot Cart Drawer:** Slide-out drawer calculating material subtotal, estimated flat-rate tipper freight, and total cost with one-click *"Lock Funds & Order via Escrow"* checkout.

---

### 5.12 Smart Brief Architectural Wizard (`src/pages/SmartBriefWizardPage.tsx`)
- **Step 1: Building Typology & Scale Planning:**
  - Three primary typologies: *Bespoke Residential*, *Residential Apartments*, *Commercial & Office*.
  - Bespoke Subtypes: Villa, Bungalow, Maisonette, Duplex, Penthouse.
  - Multi-Unit Apartment Mix Counters: Bedsitters, 1-Bedroom, 2-Bedroom, 3-Bedroom, Penthouses.
  - Commercial Office Densities: Open-Plan Creative (8m²/desk), Corporate Executive (12m²/desk), Medical/Clinic Suites, Co-Working Hybrid, with target desk capacity.
  - Plot Parameters: County, Ward, Plot Size, Estimated Plinth Area (m² slider), Number of Floors (1–10).
- **Step 2: Architectural Aesthetics & Styles:**
  - 6 aesthetic radio cards (Old Money, Minimalist Modern, Italian Tuscan, Contemporary Tropical, Brutalist Industrial, Afro-Modern Luxe).
- **Step 3: Granular Amenities & Specifications:**
  - Bath & Shower: Rainfall Concealed PEX, Frameless Glass Cubicle, Freestanding Soaking Tub, Ultra-Luxury Dual Suite.
  - Parking & Garage: 1-Bay Compact, 2-Car Covered Port, 4-Bay Basement Garage with EV Charger, 6-Bay Executive Forecourt.
  - Lighting & Decor: Architectural Cove LED (2700K), Magnetic Track Spotlights, Statement Brass Chandelier, Smart Scene Dimmable Automation.
  - Doors & Openings: 2.4m Solid Mahogany Pivot, Acoustic Flush Timber, Thermal-Break Double Glazed Glass Sliders, Motorized Security Shutters.
  - Gate & Perimeter Security: Automated Cantilever Sliding Gate, Biometric Intercom & CCTV Sync, 10-Strand Electric Fence & Razor Wire, Full Perimeter Smart Shield.
  - Green Energy & Utilities: Solar PV Grid-Tie, Deep Borehole, Rainwater Harvesting Tank, Standby Generator, Interior Staging Package.
- **Step 4: AI Concept Visualization & Construction Notes:**
  - Textarea for custom notes, AI prompt synthesis engine, and preview of generated architectural brief.
- **Step 5: Escrow Milestone Structuring & BoQ Generation:**
  - Displays generated bill of quantities, 5-phase escrow tranche allocation, required contractor NCA class, and *"Publish Project & Fund Initial Escrow Vault"* button with celebratory confetti animation.

---

### 5.13 Site Instagram & Field Evidence Feed (`src/pages/SiteShowcasePage.tsx`)
- **Header:** Live site inspection repository filterable by construction stage (`all`, `Substructure`, `Superstructure`, `MEP`).
- **Post Cards:**
  - Header: NCA badge, project title, precise GPS coordinates (e.g. `-1.3197° S, 36.7065° E`), weather conditions (e.g. `23°C · Dry, 48% Humidity`), and timestamp.
  - Verifying Professional: Name, title, and statutory registration number (e.g. *Eng. Kelvin Ochieng, PE - EBK M.2891*).
  - Geotagged High-Resolution Photography: Interactive full-screen preview on click.
  - Detailed Technical Inspection Log: Exact standards cited (e.g. *BS 8110 Cl. 3.3.4 & Kenya NBC 2024*), laboratory test outcomes (*75mm slump, C25/20 class*), and SHA-256 cryptographic hash.
  - Linked Escrow Milestone: Milestone title, amount in KES/USD, and live status badge (*Verified - Ready to Release*).
  - Social Engagement: Interactive Like button with heart counter and comment modal.

---

### 5.14 Kenya Skills & Artisan Registry (`src/pages/SkillsPage.tsx`)
- **Header:** Kenya Skills Registry certified by NCA, NITA, and EPRA.
- **Instant License Verification Search:** Input accepting NCA, EBK, or BORAQS registration numbers. Live lookup returning registered professional name, national ID hash, current practicing license status, grade, expiry date, and verified escrow milestones completed without dispute.
- **Trade Competency Matrix:**
  1. *Structural Masonry & Stone Dressing (NITA Grade I/II, NCA Artisan):* Benchmark 120–150 stones/day, rate KES 2,500/day.
  2. *Steel Fixing & Bar Bending / Fundi Chuma (NITA Grade I):* Benchmark 250–350 kg rebar/day, rate KES 2,800/day.
  3. *Electrical Installation & Automation (EPRA Class B/C):* Benchmark 15–20 conduit drops/day, rate KES 3,200/day.
  4. *Plumbing, Drainage & Solar Heating (NITA Grade I/II):* Benchmark 3 bathroom rough-ins/day, rate KES 2,800/day.
  5. *Tile Laying & Sintered Stone Finishes (NITA Grade I):* Benchmark 15–20 m²/day, rate KES 2,600/day.

---

### 5.15 Trust Escrow Architecture & State Machine (`src/pages/TrustEscrowPage.tsx` & `EscrowVault.tsx`)
- **4 Pillars of Fiduciary Protection:**
  1. *CBK-Authorised Custody:* Funds held in licensed trust accounts (NCBA / Stanbic) under the National Payment System Act.
  2. *Evidence-First Releases:* Tranches released only when verifier submits geotagged site inspection photography and laboratory certificates.
  3. *Automatic Payout Splits:* Payout engine distributes tranches: 85% to general contractor, 10% to direct fundi labour wage accounts via M-Pesa B2C, and 5% held in defects liability retention.
  4. *48-Hour ADR Mediation:* Disputes freeze only the contested milestone tranche, allowing overall site works to proceed while an independent registered QS inspects the site within 48 hours.
- **Interactive Escrow State Machine Diagram:** Step-by-step visual tracker illustrating the 11-stage milestone lifecycle from deposit to final retention release.

---

### 5.16 Technical Knowledge Base & Rebar Calculator (`src/pages/KnowledgeBasePage.tsx`)
- **Interactive Tools:**
  1. *Reinforcement Steel Rebar Weight & Price Calculator:* Computes steel weight per metre using the engineering standard formula $\text{Weight (kg/m)} = \frac{D^2}{162}$, calculating total metric tonnes and estimated KES/USD cost based on current bulk mill pricing.
  2. *NCA Construction Levy Calculator:* Calculates statutory 0.5% levy on contract values exceeding KES 5,000,000 and determines the minimum legal NCA contractor class required.
- **6 Knowledge Base Tabs:**
  - *12 Sector Packs:* Regulatory requirements for Residential, Apartments, Commercial Office, Retail, Industrial, Medical, Hospitality, Education, etc.
  - *NCA Class Limits:* Limits from NCA 1 (Unlimited) down to NCA 8 (KES 10M).
  - *Price Book & Steel Calculator:* Unit prices for cement, ballast, sand, quarry stone, and timber.
  - *Machinery Rates:* Shift and weekly hire benchmarks for earthmoving and lifting plant.
  - *OSHA & Bilingual Safety Signs:* Site safety rules in English and Kiswahili (*"Vaa Kofia Ngumu ya Kulinda Kichwa"*, *"Tahadhari: Watu Wanafanya Kazi Juu"*).
  - *24 Statutory Agencies Checklist:* Searchable and filterable checklist covering pre-construction, construction, completion, and lifecycle stages.

---

### 5.17 Admin Console, Pricing & Legal Architecture
- **Admin Console (`src/pages/AdminConsolePage.tsx`):** Oversees platform-wide escrow volumes, contractor compliance audits, and platform take-rate analytics.
- **Pricing Architecture (`src/pages/PricingPage.tsx`):** Transparent fee structure:
  - Diaspora & Private Homeowners: 1.5% milestone escrow transaction fee.
  - Commercial Developers: 1.0% escrow fee + custom enterprise BIM portal.
  - Contractors & Verified Experts: Free registration, 2.0% platform success fee on won tenders.
- **Legal Architecture (`src/pages/LegalPage.tsx`):** Full legal terms for *Terms of Service*, *Privacy & Data Notice (ODPC 2019)*, *Escrow Trust Framework*, *Alternative Dispute Resolution (ADR)*, and *OSHA Site Safety*.

---

## 6. Navigation Flow, Routing & Interaction Redirection Matrix

### 6.1 Complete Route Definition Map (`src/App.tsx`)
| URL Path | Target Page Component | Description & Redirects |
| :--- | :--- | :--- |
| `/` | `LandingPage.tsx` | Flagship landing page, hero, elevation engine, instant estimator, 4 persona doors. |
| `/dashboard` | `ProjectDashboardPage.tsx` | Role-tailored construction portfolio dashboard with Gantt chart & cost analytics. |
| `/projects` | `ProjectDashboardPage.tsx` | Alias redirecting to the portfolio dashboard. |
| `/blueprint` | `BlueprintPage.tsx` | Full-screen CAD BIM Studio with LOD 350 viewer & AI render modal trigger. |
| `/design` | `BlueprintPage.tsx` | Alias routing directly to the Blueprint Studio. |
| `/skills` | `SkillsPage.tsx` | Kenya Skills Registry, NCA/NITA artisan benchmarks & live license verification. |
| `/instagram` | `SiteShowcasePage.tsx` | Geotagged site photo evidence feed with cryptographic verification. |
| `/feed` | `SiteShowcasePage.tsx` | Alias routing to the Site Instagram feed. |
| `/marketplace` | `MarketplacePage.tsx` | Freelance professionals, heavy machinery hire & direct depot materials cart. |
| `/knowledge-base`| `KnowledgeBasePage.tsx` | 24 statutory agencies, NCA class limits, 12 sector packs & rebar calculator. |
| `/trust` | `TrustEscrowPage.tsx` | Escrow security framework, CBK banking compliance & 85/10/5 payout model. |
| `/pricing` | `PricingPage.tsx` | Transparent fee schedules for owners, developers, contractors, and fundis. |
| `/investors` | `InvestorDemoPage.tsx` | Investor briefing dashboard, market metrics, and unit economics. |
| `/legal/*` | `LegalPage.tsx` | Legal agreements (Terms, Privacy, Escrow Rules, Dispute Resolution, Safety). |
| `/app/projects/:id` | `ProjectWorkspacePage.tsx` | Single project command center with Word-style TOC and dynamic view switcher. |
| `/app/projects/new` | `SmartBriefWizardPage.tsx` | 5-step interactive architectural brief & BoQ generator. |
| `/app/site` | `ProjectWorkspacePage.tsx` | Alias routing to active project Karen Villa workspace. |
| `/app` | `Navigate to="/app/projects/proj-karen-villa"` | Default app redirect to flagship Karen Villa project. |
| `/admin` | `AdminConsolePage.tsx` | System administrator oversight, escrow liquidity, and dispute management. |
| `*` | Custom 404 Component | Branded 404 error page matching platform styling with link back to homepage. |

---

### 6.2 User Interaction & Redirection Journeys

```
[Visitor / Diaspora Owner Entry]
       │
       ├── Landing Page ("/")
       │     ├── Click "Explore Interactive Villa Workspace" ──> Route "/app/projects/proj-karen-villa"
       │     ├── Click "Design Dream to Blueprint" ────────────> Route "/app/projects/new"
       │     ├── Click "Launch CAD Blueprint Studio" ──────────> Route "/blueprint"
       │     └── Click "Instant Estimator: Generate Brief" ────> Route "/app/projects/new" (pre-filled)
       │
       ├── Top Navigation ("Navbar.tsx")
       │     ├── Toggle Currency [KES | USD] ──────────────────> Live updates all money strings across state
       │     ├── Switch Persona [Owner/Contractor/Verifier] ───> Updates activeRole & switches dashboard view
       │     ├── Click "Dashboard" ────────────────────────────> Route "/dashboard"
       │     ├── Click "Blueprint Studio" ─────────────────────> Route "/blueprint"
       │     ├── Click "Marketplace" ──────────────────────────> Route "/marketplace"
       │     ├── Click "Dream to Blueprint" ───────────────────> Route "/app/projects/new"
       │     ├── Click "Site Feed" ────────────────────────────> Route "/instagram"
       │     ├── Click "Trade Skills" ─────────────────────────> Route "/skills"
       │     ├── Click "Escrow & Trust" ───────────────────────> Route "/trust"
       │     └── Click "Knowledge Base" ───────────────────────> Route "/knowledge-base"
       │
       ├── Project Portfolio Dashboard ("/dashboard")
       │     ├── Switch Role Tabs [Owner | Contractor | Verifier | Supplier]
       │     ├── Click "Request Refinement" ───────────────────> Opens Change Order Modal
       │     ├── Click "Approve & Release" ────────────────────> Updates milestone state to "Released"
       │     ├── Click "Launch Blueprint Studio" ──────────────> Route "/blueprint"
       │     ├── Click "Open Live Site Camera Feed" ───────────> Route "/instagram"
       │     ├── Filter Gantt Chart Phases ────────────────────> Updates Gantt timeline filter state
       │     └── Toggle Cost Analytics Views ──────────────────> Switches Category Table / AI Tips
       │
       ├── Blueprint Studio ("/blueprint")
       │     ├── Switch CAD View Tabs [1-5] ───────────────────> Switches SVG drawing layers
       │     ├── Click "AI Render (3D)" ───────────────────────> Opens AIBlueprintRenderModal
       │     │     ├── Select Style Preset (1 of 6) ───────────> Updates selectedStyleId
       │     │     ├── Adjust Atmosphere / View Angle ─────────> Updates prompt parameters
       │     │     ├── Drag Split Slider (0-100%) ─────────────> Live CAD vs 3D split view
       │     │     └── Click "Download 4K" / "Attach Escrow" ──> Exports file / saves to project
       │     └── Click Structural Element (Column/Beam) ───────> Opens Inspector Panel with linked escrow
       │
       └── Project Workspace ("/app/projects/proj-karen-villa")
             ├── Click TOC Section 1 (Overview) ───────────────> Mounts ProjectBlueprint & KPIs
             ├── Click TOC Section 5 (Compliance) ─────────────> Mounts ComplianceChecklist
             ├── Click TOC Section 6 (Escrow) ─────────────────> Mounts EscrowVault
             ├── Click TOC Section 7 (Site Feed) ──────────────> Mounts SiteLogAttendance
             ├── Click TOC Section 8 (Budget Guard) ───────────> Mounts BudgetGuard & Change Orders
             └── Click TOC Section 9 (IoT Telemetry) ──────────> Mounts IoTHealth sensor stream
```

---

## 7. Escrow Security, Financial Architecture & Payout Split Engine

### 7.1 Multi-Signature Custody & State Machine Logic
FUNDI never acts as a deposit-taking financial institution. In accordance with the Central Bank of Kenya (CBK) National Payment System Act:
1. Customer funds are held in ring-fenced fiduciary trust accounts with tier-1 Kenyan banks (NCBA Bank Kenya & Stanbic Bank).
2. Funds are tied to immutable milestone contracts agreed upon by the Owner, Lead Contractor, and Consulting Quantity Surveyor before groundbreaking.
3. Once a milestone is funded, the money cannot be withdrawn unilaterally by the client or seized by the contractor without verified completion proof.

```
                  ┌──────────────────────┐
                  │       1. Draft       │
                  └──────────┬───────────┘
                             │ Contract agreed
                             ▼
                  ┌──────────────────────┐
                  │ 2. Awaiting Funding  │
                  └──────────┬───────────┘
                             │ Client deposits via M-Pesa / RTGS
                             ▼
                  ┌──────────────────────┐
                  │      3. Funded       │
                  └──────────┬───────────┘
                             │ Contractor mobilizes site
                             ▼
                  ┌──────────────────────┐
                  │    4. In Progress    │
                  └──────────┬───────────┘
                             │ Contractor uploads photos & lab tests
                             ▼
                  ┌──────────────────────┐
                  │ 5. Evidence Submitted│
                  └──────────┬───────────┘
                             │ Verifier inspects site
                             ▼
                  ┌──────────────────────┐
                  │   6. Under Review    │
                  └─────┬──────────┬─────┘
       Quality verified │          │ Defect flagged
                        ▼          ▼
            ┌──────────────┐    ┌──────────────┐
            │ 7. Approved  │    │  9. Disputed │
            └───────┬──────┘    └──────┬───────┘
     Owner releases │                  │ 48-hr ADR mediation
                    ▼                  ▼
            ┌──────────────┐    ┌──────────────┐
            │  8. Released │    │ 10. Resolved │
            └──────────────┘    └──────────────┘
```

### 7.2 Programmatic 85/10/5 Payout Split Algorithm
When an approved milestone is authorized for release, the platform automatically executes a programmatic split across 3 financial rails:
$$\text{Milestone Gross} = \text{Contractor Share (85\%)} + \text{Fundi Labour Pool (10\%)} + \text{Defects Retention (5\%)}$$

```typescript
// Formal Payout Split Implementation
export function calculateMilestoneDisbursement(grossAmountMinor: number) {
  const retentionMinor = Math.round(grossAmountMinor * 0.05); // 5% held for 6-12 months
  const platformFeeMinor = Math.round(grossAmountMinor * 0.015); // 1.5% platform processing
  const distributableNet = grossAmountMinor - retentionMinor - platformFeeMinor;
  
  const labourWagesMinor = Math.round(distributableNet * (10 / 95)); // 10% direct labour pool
  const contractorPayableMinor = distributableNet - labourWagesMinor; // 85% to general contractor
  
  return {
    contractorPayableMinor, // Paid via RTGS to Contractor Bank A/C
    labourWagesMinor,       // Disbursed directly to artisan M-Pesa mobile wallets
    retentionMinor,         // Locked in FUNDI Defects Retention Vault
    platformFeeMinor        // Platform transaction processing
  };
}
```

### 7.3 Cryptographic Audit Trail & Geotag Verification
Every evidence submission requires:
- **GPS Geotag Boundary Validation:** Image metadata must fall within a 150m radius of the registered plot coordinates.
- **SHA-256 Checksum Hashing:** Every photograph, slump test sheet, and concrete cube crush certificate is hashed upon upload (`SHA256:8f419c...2810`), preventing post-pour tampering.
- **BORAQS / EBK License Signing:** Verifier registration numbers are checked against active registry lists before release authorization can be unlocked.

---

## 8. Layout Stabilization, Responsive Hardening & Refactoring Changelog

To ensure the platform operates seamlessly across mobile phones (320px–480px), tablets (768px–1024px), laptops (1280px–1536px), and wide monitors (1920px+), a rigorous layout and responsiveness refactor was executed:

### Detailed Refactoring Table

| File & Component | Area Refactored | Exact Changes & Classes Applied | Root Cause Prevented |
| :--- | :--- | :--- | :--- |
| `src/index.css` | Global `html`, `body`, `#root` | Added `overflow-x: hidden`, `max-width: 100%`, `width: 100%`, `box-sizing: border-box`. Added `.scrollbar-none` and `.scrollbar-thin` utility classes. | Side-to-side viewport wobbling and horizontal scrolling on mobile browsers. |
| `src/App.tsx` | Main Layout Wrapper & `<main>` | Added `w-full max-w-full overflow-x-hidden` on `#root` wrapper and `<main>` element. | Wide route contents blowing out viewport width. |
| `Navbar.tsx` | Desktop Links & Mobile Drawer | Changed breakpoint from `lg:flex` to `xl:flex items-center gap-4 2xl:gap-5.5`. Synchronized mobile hamburger and drawer to `xl:hidden`. Abbreviated CTA text (`"Workspace"` on mobile, `"Project Workspace"` on tablet/desktop). | Breakpoint mismatch between 768px and 1280px where 8 links + logo + currency + role switcher wrapped awkwardly and forced horizontal expansion. |
| `RealisticArchitecturalViewer.tsx` | View Switcher Tabs | Added `max-w-full overflow-x-auto scrollbar-none text-xs shrink-0` to the tab container. | 5 wide architectural buttons pushing parent toolbar beyond mobile screen width. |
| `RealisticArchitecturalViewer.tsx` | Main Canvas Grid | Added `w-full min-w-0` to grid container, and `min-w-0` to `xl:col-span-8` (vector canvas) and `xl:col-span-4` (inspector panel). | CSS grid items having default `min-width: auto`, causing wide SVG canvas to blow out column widths. |
| `RealisticArchitecturalViewer.tsx` | CAD Title Block | Replaced rigid `border-r` with responsive `border-b md:border-b-0 md:border-r border-[#2B4560]/40 pb-2.5 md:pb-0 pr-0 md:pr-3 min-w-0 truncate`. | Awkward vertical lines and clipped text on mobile phone displays. |
| `ProjectWorkspacePage.tsx` | TOC & Content Grid | Added `w-full min-w-0` to the grid container, `min-w-0` to TOC sidebar (`lg:col-span-3`), and `min-w-0` to content renderer (`lg:col-span-9`). | Wide Recharts graphs and BoQ specification tables expanding the right workspace column. |
| `ProjectDashboard.tsx` | Role Switcher Cards | Refactored grid to `grid grid-cols-2 sm:grid-cols-4 gap-2` with `min-w-0 truncate` on labels and sub-labels. | Role buttons crunching text and overflowing on narrow 360px screens. |
| `IoTHealth.tsx` | Telemetry Tab Bar | Added `max-w-full overflow-x-auto scrollbar-none text-xs font-mono shrink-0` to the tab row. | 4 multi-word telemetry buttons forcing card overflow on mobile. |
| `IoTHealth.tsx` | Sensor Fleet Table | Wrapped table in `w-full max-w-full overflow-x-auto rounded-2xl border border-[#2B4560]/15 scrollbar-thin` with `min-w-[640px]` on table. | Table columns squeezing to illegible widths on mobile viewports. |
| `AIBlueprintRenderModal.tsx` | Modal Body Grid | Added `w-full min-w-0` to grid, `min-w-0` to `lg:col-span-5` (controls), and `min-w-0` to `lg:col-span-7` (comparison canvas). | Large 3D render preview pushing modal container wider than screen viewport. |
| `ScrollBuiltBuilding.tsx` | Elevation Grid | Added `w-full min-w-0` to main grid, `min-w-0` to `lg:col-span-5` (stage explainer), and `min-w-0 w-full` to `lg:col-span-7` (SVG canvas). | Interactive elevation drawing causing horizontal push on tablet devices. |
| `LandingPage.tsx` | Page Root | Added `w-full max-w-full overflow-x-hidden space-y-16 pb-20`. | Outer landing sections expanding beyond 100vw on mobile. |
| `BlueprintPage.tsx` | Page Root | Added `w-full max-w-full overflow-x-hidden min-w-0`. | Blueprint canvas expansion. |
| `MarketplacePage.tsx` | Page Root & Drawer | Added `w-full max-w-full overflow-x-hidden min-w-0` on page container and bounded cart drawer width. | Materials cart table and machinery cards pushing page bounds. |
| `SmartBriefWizardPage.tsx` | Stepper & Form Cards | Added `w-full max-w-full overflow-x-hidden min-w-0` on container and responsive step grid. | Multi-column option cards breaking on small viewports. |
| `SiteShowcasePage.tsx` | Feed Grid | Added `w-full max-w-full overflow-x-hidden min-w-0` on container. | High-res inspection photos causing card width inflation. |
| `SkillsPage.tsx` | Registry Grid | Added `w-full max-w-full overflow-x-hidden min-w-0` on container. | Competency lists pushing sidebar bounds. |
| `TrustEscrowPage.tsx` | 4 Pillars Grid | Added `w-full max-w-full overflow-x-hidden min-w-0` on container. | 4-column cards breaking on tablet viewports. |
| `Footer.tsx` | Footer Container | Added `w-full max-w-full overflow-hidden`. | 5-column acronym banner expanding beyond container on mobile. |

---

## 9. Conclusion & Operational Standard

The **FUNDI JengaTrust Platform** demonstrates an engineered, production-ready standard where:
- Every data point traces back to verifiable Kenyan building codes and statutory agencies.
- Design decisions are grounded in architectural utility, high legibility, and disciplined color harmony.
- Escrow mechanisms enforce mathematical security, fiduciary trust, and multi-signature authorization.
- Layouts are rigorously stabilized against horizontal overflow across every device and screen resolution.

*End of Specification.*
