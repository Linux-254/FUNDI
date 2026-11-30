import { Project, MarketplaceEntity, EscrowTransaction, SiteLogEntry, AttendanceRecord, FundiHomeUnit, StopWorkOrder, ProcurementRfq, ProjectMessage } from '../types';
import { APP_IMAGES } from '../lib/images';

export const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-karen-villa',
    ownerId: 'user-diaspora-1',
    ownerName: 'Dr. Wanjiku Githinji (Nairobi / London)',
    title: 'Karen Sanctuary Villa (4-Bedroom Eco-Contemporary)',
    buildingType: 'Mansion or villa',
    worksType: 'New build',
    county: 'Nairobi',
    ward: 'Karen',
    plotSize: '0.50 Acre',
    sizeSqm: 380,
    floors: 2,
    finishLevel: 'luxury',
    budgetBaselineMinor: 2850000000, // KES 28,500,000.00
    contingencyMinor: 285000000,    // KES 2,850,000.00 (10%)
    currency: 'KES',
    stage: 'Superstructure Works (Level 1 Slab & Columns)',
    startDate: '2026-02-01',
    durationWeeks: 52,
    targetCompletionDate: '2027-02-28',
    overallProgressPct: 44,
    escrowHeldMinor: 820000000,     // KES 8,200,000.00 staged via Paystack
    escrowReleasedMinor: 1150000000, // KES 11,500,000.00 paid out against evidence
    complianceScorePct: 91,
    activeContractorName: 'Apex Build Construction Ltd (NCA 1)',
    leadArchitectName: 'Arch. Njeri Kamau (BORAQS #A1092)',
    quantitySurveyorName: 'QS Brian Mwangi (BORAQS #Q812)',
    imageThumbnail: APP_IMAGES.projectKarenVilla,
    zones: [
      {
        id: 'zone-main-residence',
        name: 'Zone A · Main Residence Villa',
        zoneType: 'main_residence',
        areaSqm: 380,
        progressPct: 44,
        budgetMinor: 2050000000,
        spentMinor: 910000000,
        status: 'in_progress',
        milestones: []
      },
      {
        id: 'zone-infinity-pool',
        name: 'Zone B · Infinity Edge Swimming Pool & Deck',
        zoneType: 'swimming_pool',
        areaSqm: 52,
        progressPct: 20,
        budgetMinor: 320000000,
        spentMinor: 64000000,
        status: 'in_progress',
        activeSpecialtyPack: {
          packId: 'pack-pool-specialty',
          name: 'Hydrostatic Pool & Wet-Edge System',
          mandatoryTests: [
            'Hydrostatic 72-Hour Standing Water Loss Test (BS 8007)',
            'Two-part flexible cementitious polymer waterproof tanking',
            'Low-voltage underwater LED conduit IP68 integrity test'
          ],
          specialistCertificationRequired: 'Certified Pool Specialist & Structural Sign-off',
          specifications: {
            finish: 'Sukabumi Natural Green Quartzite Tiles with Anti-slip coping',
            filtration: 'Dual-speed commercial glass media filter + Salt Chlorinator',
            turnoverRate: '4.5 hours per full volume cycle'
          }
        },
        milestones: []
      },
      {
        id: 'zone-solar-powerhouse',
        name: 'Zone C · 12kW Solar PV Array & Powerhouse',
        zoneType: 'solar_powerhouse',
        areaSqm: 28,
        progressPct: 65,
        budgetMinor: 180000000,
        spentMinor: 117000000,
        status: 'in_progress',
        activeSpecialtyPack: {
          packId: 'pack-solar-offgrid',
          name: 'Microgrid Hybrid Energy Storage',
          mandatoryTests: [
            'Earth Loop Impedance Test (<5 Ohms)',
            'String open-circuit voltage & DC insulation resistance (Megger test)',
            'EPRA Class T3 Solar PV Grid Synchronization Test'
          ],
          specialistCertificationRequired: 'EPRA Licensed Solar PV Electrical Engineer',
          specifications: {
            panels: '24x 580W Tier 1 N-Type TOPCon Bifacial Panels',
            inverter: '15kVA 3-Phase Deye Hybrid Inverter with ATS',
            storage: '2x 15kWh High-Voltage LiFePO4 Rack Batteries'
          }
        },
        milestones: []
      },
      {
        id: 'zone-borehole-plant',
        name: 'Zone D · Solar Submersible Borehole & RO Plant',
        zoneType: 'borehole_treatment',
        areaSqm: 18,
        progressPct: 100,
        budgetMinor: 140000000,
        spentMinor: 140000000,
        status: 'completed',
        activeSpecialtyPack: {
          packId: 'pack-borehole-water',
          name: 'Deep Aquifer Extraction & Reverse Osmosis',
          mandatoryTests: [
            '24-hour continuous yield step-drawdown pumping test',
            'KEBS Biological, mineral and heavy metal lab water analysis',
            'WARMA abstraction permit verification'
          ],
          specialistCertificationRequired: 'Registered Hydrogeologist & WRMA Inspector',
          specifications: {
            depth: '220 metres down to deep volcanic basalt aquifer',
            casing: '8-inch Class D uPVC slotted screen casings with gravel pack',
            yield: '9,500 litres per hour certified flow'
          }
        },
        milestones: []
      },
      {
        id: 'zone-perimeter-security',
        name: 'Zone E · Perimeter Wall & Biometric Gatehouse',
        zoneType: 'perimeter_security',
        areaSqm: 180,
        progressPct: 100,
        budgetMinor: 95000000,
        spentMinor: 95000000,
        status: 'completed',
        milestones: []
      },
      {
        id: 'zone-gardens',
        name: 'Zone F · Indigenous Flora Gardens & Driveway',
        zoneType: 'landscaped_gardens',
        areaSqm: 420,
        progressPct: 15,
        budgetMinor: 65000000,
        spentMinor: 9750000,
        status: 'planning',
        milestones: []
      }
    ],
    milestones: [
      {
        id: 'ms-1',
        projectId: 'proj-karen-villa',
        title: 'M1. Site Clearing, Geotechnical Soil Test & Substructure Excavation',
        description: 'Complete site grading, perimeter survey verification, core soil boreholes, and foundation trenching to hard basalt bedrock.',
        phaseOrder: 1,
        criteria: [
          'Registered land surveyor beacon re-establishment report signed',
          'NEMA Environmental compliance certificate on site',
          'Excavation down to 2.2m load-bearing bedrock level certified by structural engineer'
        ],
        evidenceRequired: ['Geotechnical lab soil density test', 'GPS stamped trench photos', 'Surveyor certificate'],
        amountMinor: 350000000,
        retentionPct: 5,
        state: 'Released',
        dueDate: '2026-03-15',
        verifierRequired: true,
        verifierId: 'qs-brian-mwangi',
        payoutBreakdown: {
          contractorAmountMinor: 297500000,
          labourWagesAmountMinor: 35000000,
          expertFeesAmountMinor: 0,
          platformFeeMinor: 7000000,
          retentionAmountMinor: 17500000
        }
      },
      {
        id: 'ms-2',
        projectId: 'proj-karen-villa',
        title: 'M2. Strip Footing, Foundation Rebar & DPC Concrete Casting',
        description: 'High-tensile D16 rebar installation, BRC mesh A142, termite chemical barrier, waterproof damp-proof membrane and Class 25 concrete pour.',
        phaseOrder: 2,
        criteria: [
          'Pre-pour inspection form signed by Eng. David Ochieng (EBK)',
          '7-day concrete crushing cube lab test results exceeding 25 N/mm²',
          'Plinth beam level tolerance within ±5mm'
        ],
        evidenceRequired: ['Cube crushing strength certificate', 'Rebar grid spacing photos', 'Ready-mix batch ticket'],
        amountMinor: 800000000,
        retentionPct: 5,
        state: 'Released',
        dueDate: '2026-06-20',
        verifierRequired: true,
        verifierId: 'qs-brian-mwangi',
        payoutBreakdown: {
          contractorAmountMinor: 680000000,
          labourWagesAmountMinor: 80000000,
          expertFeesAmountMinor: 0,
          platformFeeMinor: 16000000,
          retentionAmountMinor: 40000000
        }
      },
      {
        id: 'ms-3',
        projectId: 'proj-karen-villa',
        title: 'M3. Ground Floor Columns, Solid Suspended Slab & Staircase Formwork',
        description: 'Erection of reinforced concrete columns, shuttering plywood formwork, 150mm thick suspended slab casting and electrical conduit 1st fix.',
        phaseOrder: 3,
        criteria: [
          'Formwork stability and prop load certification',
          'MEP conduit piping embedded before pour without pipe pinch',
          'Concrete batch delivery and vibration compaction monitored'
        ],
        evidenceRequired: ['Pre-pour MEP photo log', 'Inspection form signed by Verifier', 'Post-pour curing log'],
        amountMinor: 820000000,
        retentionPct: 5,
        state: 'EvidenceSubmitted',
        dueDate: '2026-10-25',
        verifierRequired: true,
        verifierId: 'qs-brian-mwangi',
        submittedEvidence: [
          {
            id: 'ev-1',
            photoUrl: APP_IMAGES.siteInspectionFoundation,
            description: 'Slab rebar spacing & MEP orange conduits verified on site by Clerk of Works prior to pour.',
            geoCoordinates: '-1.3214° S, 36.7118° E (Karen, Nairobi)',
            timestamp: '2026-10-14 11:24 EAT',
            submittedBy: 'Eng. Ochieng (Site Engineer, Apex Build)'
          }
        ],
        payoutBreakdown: {
          contractorAmountMinor: 697000000,
          labourWagesAmountMinor: 82000000,
          expertFeesAmountMinor: 0,
          platformFeeMinor: 16400000,
          retentionAmountMinor: 41000000
        }
      },
      {
        id: 'ms-4',
        projectId: 'proj-karen-villa',
        title: 'M4. First Floor Ring Beam, Steel Trusses & Decra Roofing',
        description: 'First floor masonry walling, lintels, engineered cold-formed steel roof trusses, insulation felt and charcoal stone-coated tile installation.',
        phaseOrder: 4,
        criteria: [
          'Truss anchor tie-down bolts checked for wind load uplift',
          'Under-tile felt membrane overlap minimum 150mm verified',
          'Rainwater gutter drainage gradient check'
        ],
        evidenceRequired: ['Roof framing alignment photo', 'Material test certificate for timber/steel', 'Watertightness rain test log'],
        amountMinor: 480000000,
        retentionPct: 5,
        state: 'AwaitingFunding',
        dueDate: '2026-12-15',
        verifierRequired: true
      },
      {
        id: 'ms-5',
        projectId: 'proj-karen-villa',
        title: 'M5. Internal Plaster, MEP 2nd Fix, Floor Screeds & Porcelain Tiles',
        description: 'High quality cement-sand wall plastering, sanitary ware rough-ins, 60x120cm Italian porcelain floor tiling and gypsum ceiling boards.',
        phaseOrder: 5,
        criteria: [
          'Tile hollow tap test with zero hollow sounding tiles',
          'Water pressure test at 4.5 bar for 24 hours with zero pressure drop',
          'Ceiling flush alignment check under raking light'
        ],
        evidenceRequired: ['Plumbing pressure gauge log', 'Tile acoustic test video', 'Finish snag list sign-off'],
        amountMinor: 400000000,
        retentionPct: 5,
        state: 'Draft',
        dueDate: '2027-02-28',
        verifierRequired: true
      }
    ],
    blueprintLayers: [
      {
        id: 'layer-substructure',
        layerName: '01. Substructure & Foundation',
        stageName: 'Substructure',
        elevationLevel: 1,
        progressPct: 100,
        budgetAllocatedMinor: 1150000000,
        budgetSpentMinor: 1150000000,
        assignedRole: 'Contractor',
        assignedEntityName: 'Apex Build Construction Ltd',
        escrowStatus: 'Released',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: 'Strip footing, DPC, 150mm hardcore bed, anti-termite treatment completed and verified.'
      },
      {
        id: 'layer-superstructure',
        layerName: '02. Superstructure & Columns',
        stageName: 'Frame & Columns',
        elevationLevel: 2,
        progressPct: 75,
        budgetAllocatedMinor: 820000000,
        budgetSpentMinor: 615000000,
        assignedRole: 'Contractor & Labour Crew',
        assignedEntityName: 'Apex Build + Fundi Peter Masonry Gang',
        escrowStatus: 'Funded',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: 'Columns poured to 3.2m height; Ground suspended slab poured; 14-day curing underway.'
      },
      {
        id: 'layer-masonry',
        layerName: '03. External Walling & Partitions',
        stageName: 'Walling',
        elevationLevel: 3,
        progressPct: 20,
        budgetAllocatedMinor: 380000000,
        budgetSpentMinor: 76000000,
        assignedRole: 'Masonry Fundis',
        assignedEntityName: 'Fundi Peter Maina Crew (8 masons)',
        escrowStatus: 'Awaiting',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: 'Machine cut stone blocks (Thika 9x9) delivered on site and dry stacked for level 1 walls.'
      },
      {
        id: 'layer-roofing',
        layerName: '04. Roof Structure & Rainwater Harvesting',
        stageName: 'Roofing',
        elevationLevel: 4,
        progressPct: 0,
        budgetAllocatedMinor: 480000000,
        budgetSpentMinor: 0,
        assignedRole: 'Roofing Specialist',
        assignedEntityName: 'Decra Kenya & Fundi Juma Hassan',
        escrowStatus: 'Awaiting',
        complianceBlockersCount: 1,
        riskLevel: 'watch',
        details: 'Truss fabrication shop drawings submitted for structural engineer approval.'
      },
      {
        id: 'layer-mep',
        layerName: '05. MEP (Electrical, Solar, Plumbing)',
        stageName: 'MEP Services',
        elevationLevel: 5,
        progressPct: 25,
        budgetAllocatedMinor: 320000000,
        budgetSpentMinor: 80000000,
        assignedRole: 'EPRA Licensed Tech',
        assignedEntityName: 'Fundi Evans Kiprono + SolarTech',
        escrowStatus: 'Partial',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: '1st fix conduits embedded in concrete slab; solar hot water piping routed.'
      },
      {
        id: 'layer-finishes',
        layerName: '06. Finishes, Glazing & Joinery',
        stageName: 'Finishes',
        elevationLevel: 6,
        progressPct: 0,
        budgetAllocatedMinor: 400000000,
        budgetSpentMinor: 0,
        assignedRole: 'Interior Team',
        assignedEntityName: 'Swahili Joinery Craftsmen',
        escrowStatus: 'Awaiting',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: 'Tile selection approved; MV-01 variation approved for Italian porcelain.'
      },
      {
        id: 'layer-external',
        layerName: '07. External Works, Bio-Digester & Boundary',
        stageName: 'Handover',
        elevationLevel: 7,
        progressPct: 35,
        budgetAllocatedMinor: 250000000,
        budgetSpentMinor: 87500000,
        assignedRole: 'Subcontractor',
        assignedEntityName: 'GreenBio Digesters Kenya',
        escrowStatus: 'Partial',
        complianceBlockersCount: 0,
        riskLevel: 'nominal',
        details: 'Perimeter stone boundary wall 100% complete; bio-digester tank installed.'
      }
    ],
    budgetCategories: [
      { id: 'cat-prelim', name: 'Preliminaries & Approvals', allocatedMinor: 180000000, committedMinor: 175000000, paidMinor: 175000000, forecastMinor: 180000000, warningThresholdPct: 95 },
      { id: 'cat-substructure', name: 'Substructure & Earthworks', allocatedMinor: 350000000, committedMinor: 350000000, paidMinor: 350000000, forecastMinor: 350000000, warningThresholdPct: 100 },
      { id: 'cat-superstructure', name: 'Superstructure & Frame', allocatedMinor: 820000000, committedMinor: 820000000, paidMinor: 615000000, forecastMinor: 820000000, warningThresholdPct: 80 },
      { id: 'cat-roofing', name: 'Roofing & Waterproofing', allocatedMinor: 480000000, committedMinor: 440000000, paidMinor: 0, forecastMinor: 460000000, warningThresholdPct: 80 },
      { id: 'cat-mep', name: 'MEP (Plumbing, Power & Solar)', allocatedMinor: 320000000, committedMinor: 280000000, paidMinor: 80000000, forecastMinor: 310000000, warningThresholdPct: 80 },
      { id: 'cat-finishes', name: 'Finishes, Doors & Glazing', allocatedMinor: 400000000, committedMinor: 435000000, paidMinor: 0, forecastMinor: 435000000, warningThresholdPct: 95 },
      { id: 'cat-external', name: 'External Works & Boundary', allocatedMinor: 250000000, committedMinor: 230000000, paidMinor: 87500000, forecastMinor: 245000000, warningThresholdPct: 80 },
      { id: 'cat-profees', name: 'Professional Fees (Arch/Eng/QS)', allocatedMinor: 250000000, committedMinor: 250000000, paidMinor: 180000000, forecastMinor: 250000000, warningThresholdPct: 80 },
      { id: 'cat-contingency', name: 'Contingency Reserve (10%)', allocatedMinor: 285000000, committedMinor: 35000000, paidMinor: 0, forecastMinor: 120000000, warningThresholdPct: 50 }
    ],
    variations: [
      {
        id: 'var-1',
        projectId: 'proj-karen-villa',
        orderNumber: 'VO-01',
        title: 'Bedrock Depth Adjustment for Western Retaining Wall',
        reason: 'Encountered fractured weathered rock layer at -1.8m requiring additional 400mm mass concrete blinding to ensure seismic stability.',
        costDeltaMinor: 45000000, // +KES 450,000
        timeDeltaDays: 4,
        requestedBy: 'Eng. David Ochieng (Structural Engineer)',
        state: 'EscrowFunded',
        dateSubmitted: '2026-04-10',
        scopeImpact: 'Drawn from Contingency reserve; approved by owner Dr. Wanjiku.'
      },
      {
        id: 'var-2',
        projectId: 'proj-karen-villa',
        orderNumber: 'VO-02',
        title: 'Upgrade to Anti-Slip Porcelain Tiles & Low-E Glazing',
        reason: 'Owner requested thermal insulation glass upgrade and premium Italian porcelain tiles for living & veranda area.',
        costDeltaMinor: 35000000, // +KES 350,000
        timeDeltaDays: 0,
        requestedBy: 'Dr. Wanjiku Githinji (Owner)',
        state: 'OwnerApproved',
        dateSubmitted: '2026-10-02',
        scopeImpact: 'Finishes line item increased; requires KES 350,000 escrow top-up prior to tile container release.'
      }
    ],
    complianceItems: [
      {
        id: 'comp-1',
        projectId: 'proj-karen-villa',
        title: 'Land Title Search & Beacon Verification Certificate',
        category: 'landAndOwnership',
        authority: 'Ministry of Lands & Physical Planning',
        statutoryReference: 'Land Registration Act No. 3 of 2012',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'Official_Search_Karen_LR330_512.pdf',
        verifiedAt: '2026-01-14',
        verifiedBy: 'QS Brian Mwangi'
      },
      {
        id: 'comp-2',
        projectId: 'proj-karen-villa',
        title: 'Architectural & Structural Drawings Stamped by Registered Boards',
        category: 'designAndApprovals',
        authority: 'BORAQS / Engineers Board of Kenya (EBK)',
        statutoryReference: 'Cap 525 (Architects) & Engineers Act 2011',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'Stamped_Architectural_BORAQS_A1092.pdf',
        verifiedAt: '2026-02-04',
        verifiedBy: 'Nairobi County Physical Planning Directorate'
      },
      {
        id: 'comp-3',
        projectId: 'proj-karen-villa',
        title: 'Nairobi City County Development Approval & Building Permit',
        category: 'designAndApprovals',
        authority: 'Nairobi City County Government',
        statutoryReference: 'Physical and Land Use Planning Act 2019',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'NCC_Building_Permit_B2026_9881.pdf',
        verifiedAt: '2026-02-18',
        verifiedBy: 'County Building Inspectorate'
      },
      {
        id: 'comp-4',
        projectId: 'proj-karen-villa',
        title: 'NEMA Environmental Impact Assessment (EIA) License',
        category: 'designAndApprovals',
        authority: 'National Environment Management Authority (NEMA)',
        statutoryReference: 'EMCA Act 1999 & 2015 Regulations',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'NEMA_EIA_License_Nairobi_04112.pdf',
        verifiedAt: '2026-02-28',
        verifiedBy: 'NEMA Lead Expert #1893'
      },
      {
        id: 'comp-5',
        projectId: 'proj-karen-villa',
        title: 'NCA Project Registration & 0.5% Construction Levy Clearance',
        category: 'ncaAndCounty',
        authority: 'National Construction Authority (NCA)',
        statutoryReference: 'NCA Act No. 41 of 2011 (Sec 17)',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'NCA_Compliance_Cert_PR_2026_0944.pdf',
        verifiedAt: '2026-03-05',
        verifiedBy: 'NCA Compliance Officer'
      },
      {
        id: 'comp-6',
        projectId: 'proj-karen-villa',
        title: 'Contractors All Risk (CAR) & WIBA Workers Insurance Policy',
        category: 'contractsAndInsurance',
        authority: 'Insurance Regulatory Authority (IRA) registered underwriter',
        statutoryReference: 'Work Injury Benefits Act (WIBA 2007)',
        status: 'Verified',
        blocking: true,
        evidenceDocName: 'Jubilee_CAR_WIBA_Cover_ApexBuild.pdf',
        verifiedAt: '2026-03-10',
        verifiedBy: 'Apex Build Legal Desk'
      },
      {
        id: 'comp-7',
        projectId: 'proj-karen-villa',
        title: 'Site Safety Induction, First Aid Station & Mandatory PPE Log',
        category: 'healthSafetyAndLabour',
        authority: 'DOSHS (Directorate of Occupational Safety and Health Services)',
        statutoryReference: 'OSHA Act 2007',
        status: 'Verified',
        blocking: false,
        evidenceDocName: 'Site_Safety_Plan_PPE_Induction.pdf',
        verifiedAt: '2026-03-12',
        verifiedBy: 'Site Safety Officer'
      },
      {
        id: 'comp-8',
        projectId: 'proj-karen-villa',
        title: 'County Occupation / Completion Certificate',
        category: 'qualityAndCloseout',
        authority: 'Nairobi City County Public Health & Inspectorate',
        statutoryReference: 'Building Code of Kenya (Section 114)',
        status: 'Pending',
        blocking: false,
        notes: 'Due upon 100% practical completion inspection and snagging clearance.'
      }
    ]
  },
  {
    id: 'proj-kilimani-apartments',
    ownerId: 'user-corp-dev',
    ownerName: 'Simba Properties & Investments Ltd',
    title: 'Kilimani Horizon Executive Residences (24 Units)',
    buildingType: 'Apartment block',
    worksType: 'New build',
    county: 'Nairobi',
    ward: 'Kilimani',
    plotSize: '0.25 Acre',
    sizeSqm: 2100,
    floors: 6,
    finishLevel: 'standard',
    budgetBaselineMinor: 14500000000, // KES 145,000,000.00
    contingencyMinor: 1450000000,
    currency: 'KES',
    stage: 'Substructure Basement Casting & Retaining Shoring',
    startDate: '2026-01-15',
    durationWeeks: 64,
    targetCompletionDate: '2027-03-30',
    overallProgressPct: 18,
    escrowHeldMinor: 2800000000,
    escrowReleasedMinor: 1200000000,
    complianceScorePct: 98,
    activeContractorName: 'Crown Heights Contractors (NCA 1)',
    leadArchitectName: 'Studio Arch Design (BORAQS #A0941)',
    quantitySurveyorName: 'QS Brian Mwangi (BORAQS #Q812)',
    imageThumbnail: APP_IMAGES.projectKilimaniApartments,
    zones: [
      {
        id: 'zone-kilimani-tower',
        name: 'Zone A · 6-Storey Residential Tower Block',
        zoneType: 'main_residence',
        areaSqm: 2100,
        progressPct: 18,
        budgetMinor: 11500000000,
        spentMinor: 2070000000,
        status: 'in_progress',
        milestones: []
      },
      {
        id: 'zone-kilimani-basement',
        name: 'Zone B · 2-Level Underground Basement Parking & Lift Core',
        zoneType: 'parking_carport',
        areaSqm: 800,
        progressPct: 45,
        budgetMinor: 3000000000,
        spentMinor: 1350000000,
        status: 'in_progress',
        milestones: []
      }
    ],
    milestones: [
      {
        id: 'ms-kili-1',
        projectId: 'proj-kilimani-apartments',
        title: 'M1. Site Hoarding, Deep Bulk Excavation & Secant Piling Shoring',
        description: 'Perimeter diaphragm walling, steel sheet piling, deep earth moving down to -6m basement level with certified geotechnical anchor inspections.',
        phaseOrder: 1,
        criteria: ['Geotechnical shoring deflection test passed', 'NEMA & County deep excavation safety permit verified', 'Neighboring building structural settlement monitoring report'],
        evidenceRequired: ['Survey inclinometer report', 'Geotechnical engineer sign-off', 'Drone aerial excavation photos'],
        amountMinor: 1200000000,
        retentionPct: 5,
        state: 'Released',
        dueDate: '2026-02-20',
        verifierRequired: true,
        verifierId: 'qs-brian-mwangi'
      },
      {
        id: 'ms-kili-2',
        projectId: 'proj-kilimani-apartments',
        title: 'M2. Basement Raft Foundation Rebar & Waterproof Concrete Pour',
        description: 'Tying high-tensile D25 and D20 reinforcement steel cages, crystalline waterproofing additive, and continuous 450m³ ready-mix concrete batch pour.',
        phaseOrder: 2,
        criteria: ['KEBS certified Class 35 ready-mix batch test reports', 'Structural engineer pre-pour reinforcement sign-off', 'Waterproof membrane hydrostatic test'],
        evidenceRequired: ['Cube crush strength test (7-day and 14-day)', 'Batch plant delivery dockets', 'Thermal imaging core scan'],
        amountMinor: 2800000000,
        retentionPct: 5,
        state: 'InProgress',
        dueDate: '2026-05-10',
        verifierRequired: true,
        verifierId: 'qs-brian-mwangi'
      },
      {
        id: 'ms-kili-3',
        projectId: 'proj-kilimani-apartments',
        title: 'M3. Ground Floor Suspended Transfer Slab & Central Lift Core',
        description: 'Heavy shoring scaffolding, pre-stressed tendon ducts, column rebar and Class 30 suspended transfer slab casting.',
        phaseOrder: 3,
        criteria: ['Scaffolding load capacity certificate', 'Lift core plumb line tolerance check under 5mm', 'Concrete 28-day cylinder tests'],
        evidenceRequired: ['BORAQS/EBK inspection log', 'Scaffold inspection tag', 'Cube crush results'],
        amountMinor: 2400000000,
        retentionPct: 5,
        state: 'Funded',
        dueDate: '2026-07-30',
        verifierRequired: true
      },
      {
        id: 'ms-kili-4',
        projectId: 'proj-kilimani-apartments',
        title: 'M4. Floors 1 to 3 Reinforced Concrete Frame & Perimeter Walling',
        description: 'Rapid-formwork column pours, beam cages, hollow-pot slabs, and machine-cut stone infill masonry.',
        phaseOrder: 4,
        criteria: ['Stage structural approvals for each level', 'Masonry mortar mix compressive checks', 'Electrical conduit pre-cast inspections'],
        evidenceRequired: ['County building inspectorate stage card', 'Electrical engineer pre-cast sign-off'],
        amountMinor: 3200000000,
        retentionPct: 5,
        state: 'AwaitingFunding',
        dueDate: '2026-10-15',
        verifierRequired: true
      },
      {
        id: 'ms-kili-5',
        projectId: 'proj-kilimani-apartments',
        title: 'M5. Floors 4 to 6 Structural Frame & Roof Slab Parapet',
        description: 'Top floor structural frame completion, lift motor room, rooftop terrace slab, and waterproof bitumen membrane.',
        phaseOrder: 5,
        criteria: ['Roof slab flood test 48 hours', 'Plumbness certificate across all 6 storeys'],
        evidenceRequired: ['Flood test certificate', 'Survey verification report'],
        amountMinor: 2900000000,
        retentionPct: 5,
        state: 'Draft',
        dueDate: '2026-12-20',
        verifierRequired: true
      },
      {
        id: 'ms-kili-6',
        projectId: 'proj-kilimani-apartments',
        title: 'M6. High-Speed Lifts, MEP Energization & Practical Handover',
        description: 'Installation of dual 8-passenger elevators, EPRA-licensed power connection, public health certificate, and County Occupation Certificate.',
        phaseOrder: 6,
        criteria: ['DOSHS lift statutory examination certificate', 'County Occupation Certificate issued', 'EPRA electrical testing certificate'],
        evidenceRequired: ['DOSHS form', 'County Occupation Cert', 'KPLC meter energization certificate'],
        amountMinor: 2000000000,
        retentionPct: 5,
        state: 'Draft',
        dueDate: '2027-03-30',
        verifierRequired: true
      }
    ],
    blueprintLayers: [
      { id: 'k-l1', layerName: '01. Bulk Excavation & Piling', stageName: 'Substructure', elevationLevel: 1, progressPct: 100, budgetAllocatedMinor: 1200000000, budgetSpentMinor: 1200000000, assignedRole: 'Contractor', assignedEntityName: 'Crown Heights Contractors', escrowStatus: 'Released', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Deep excavation completed to basalt rock.' },
      { id: 'k-l2', layerName: '02. Raft Foundation & Sump', stageName: 'Substructure', elevationLevel: 2, progressPct: 45, budgetAllocatedMinor: 2800000000, budgetSpentMinor: 1260000000, assignedRole: 'Contractor', assignedEntityName: 'Crown Heights Contractors', escrowStatus: 'Funded', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Rebar fixing 90% done; pre-pour inspection scheduled.' },
      { id: 'k-l3', layerName: '03. Basement Columns & Retaining', stageName: 'Superstructure', elevationLevel: 3, progressPct: 0, budgetAllocatedMinor: 2400000000, budgetSpentMinor: 0, assignedRole: 'Contractor', assignedEntityName: 'Crown Heights Contractors', escrowStatus: 'Awaiting', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Formwork ready on site.' },
      { id: 'k-l4', layerName: '04. Levels 1 to 6 Suspended Slabs', stageName: 'Superstructure', elevationLevel: 4, progressPct: 0, budgetAllocatedMinor: 6100000000, budgetSpentMinor: 0, assignedRole: 'Contractor', assignedEntityName: 'Crown Heights Contractors', escrowStatus: 'Awaiting', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Reinforcement steel delivery secured.' },
      { id: 'k-l5', layerName: '05. MEP & Lift Machinery', stageName: 'MEP Services', elevationLevel: 5, progressPct: 0, budgetAllocatedMinor: 2000000000, budgetSpentMinor: 0, assignedRole: 'Subcontractor', assignedEntityName: 'Schindler Elevators East Africa', escrowStatus: 'Awaiting', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Lift equipment on order from port of Mombasa.' }
    ],
    budgetCategories: [
      { id: 'k-c1', name: 'Substructure, Shoring & Piling', allocatedMinor: 4000000000, committedMinor: 4000000000, paidMinor: 1200000000, forecastMinor: 4000000000, warningThresholdPct: 90 },
      { id: 'k-c2', name: 'Superstructure Concrete & Steel', allocatedMinor: 6100000000, committedMinor: 5800000000, paidMinor: 0, forecastMinor: 6000000000, warningThresholdPct: 85 },
      { id: 'k-c3', name: 'Vertical Transport & MEP', allocatedMinor: 2400000000, committedMinor: 2200000000, paidMinor: 0, forecastMinor: 2350000000, warningThresholdPct: 80 },
      { id: 'k-c4', name: 'Finishes & Architectural Glazing', allocatedMinor: 2000000000, committedMinor: 1800000000, paidMinor: 0, forecastMinor: 1950000000, warningThresholdPct: 80 }
    ],
    variations: [],
    complianceItems: [
      { id: 'k-comp-1', projectId: 'proj-kilimani-apartments', title: 'Ardhisasa Digital Land Search & Title Verification', category: 'landAndOwnership', authority: 'Ministry of Lands', statutoryReference: 'Land Registration Act 2012', status: 'Verified', blocking: true, evidenceDocName: 'Ardhisasa_Search_Kilimani.pdf', verifiedAt: '2025-11-10' },
      { id: 'k-comp-2', projectId: 'proj-kilimani-apartments', title: 'Nairobi County Development & Multi-Storey Building Approval', category: 'designAndApprovals', authority: 'Nairobi City County Planning', statutoryReference: 'Physical & Land Use Planning Act 2019', status: 'Verified', blocking: true, evidenceDocName: 'NCC_Building_Permit_Kilimani.pdf', verifiedAt: '2025-12-05' },
      { id: 'k-comp-3', projectId: 'proj-kilimani-apartments', title: 'NEMA Environmental Impact Assessment License', category: 'designAndApprovals', authority: 'NEMA', statutoryReference: 'EMCA Act 1999', status: 'Verified', blocking: true, evidenceDocName: 'NEMA_EIA_Kilimani.pdf', verifiedAt: '2026-01-15' },
      { id: 'k-comp-4', projectId: 'proj-kilimani-apartments', title: 'NCA Project Registration & 0.5% Construction Levy Receipt', category: 'ncaAndCounty', authority: 'National Construction Authority', statutoryReference: 'NCA Act No. 41 of 2011', status: 'Verified', blocking: true, evidenceDocName: 'NCA_Compliance_Cert_Kilimani.pdf', verifiedAt: '2026-01-28' },
      { id: 'k-comp-5', projectId: 'proj-kilimani-apartments', title: 'DOSHS Deep Excavation Safety Registration & Hoarding Vetting', category: 'healthSafetyAndLabour', authority: 'DOSHS', statutoryReference: 'OSHA Act 2007', status: 'Verified', blocking: true, evidenceDocName: 'DOSHS_Excavation_Safety.pdf', verifiedAt: '2026-02-01' },
      { id: 'k-comp-6', projectId: 'proj-kilimani-apartments', title: 'County Occupation / Completion Certificate', category: 'qualityAndCloseout', authority: 'Nairobi City County Public Health', statutoryReference: 'Building Code of Kenya (Section 114)', status: 'Pending', blocking: false, notes: 'Due upon completion of multi-storey structure.' }
    ]
  },
  {
    id: 'proj-naivasha-lodge',
    ownerId: 'user-lodge-investor',
    ownerName: 'Great Rift Escapes Ltd',
    title: 'Lake Naivasha Safari Eco-Lodge & Spa (12 Chalets)',
    buildingType: 'Hotel or lodge',
    worksType: 'New build',
    county: 'Nakuru',
    ward: 'Naivasha',
    plotSize: '5.00 Acres',
    sizeSqm: 1450,
    floors: 1,
    finishLevel: 'luxury',
    budgetBaselineMinor: 5800000000, // KES 58,000,000.00
    contingencyMinor: 580000000,
    currency: 'KES',
    stage: 'Roofing, Timber Joinery & Solar MEP Retrofit',
    startDate: '2025-09-10',
    durationWeeks: 48,
    targetCompletionDate: '2026-08-30',
    overallProgressPct: 68,
    escrowHeldMinor: 1500000000,
    escrowReleasedMinor: 3500000000,
    complianceScorePct: 94,
    activeContractorName: 'Rift Valley Eco-Structures Ltd (NCA 3)',
    leadArchitectName: 'Arch. David Kimani (BORAQS #A1140)',
    quantitySurveyorName: 'QS Brian Mwangi (BORAQS #Q812)',
    imageThumbnail: APP_IMAGES.projectKarenVilla,
    zones: [
      {
        id: 'zone-lodge-chalets',
        name: 'Zone A · 12 Eco-Timber Luxury Chalets',
        zoneType: 'main_residence',
        areaSqm: 950,
        progressPct: 68,
        budgetMinor: 4200000000,
        spentMinor: 2856000000,
        status: 'in_progress',
        milestones: []
      },
      {
        id: 'zone-lodge-spa',
        name: 'Zone B · Heated Geothermal Spa & Swimming Pool',
        zoneType: 'swimming_pool',
        areaSqm: 120,
        progressPct: 50,
        budgetMinor: 1600000000,
        spentMinor: 800000000,
        status: 'in_progress',
        milestones: []
      }
    ],
    milestones: [
      {
        id: 'ms-nai-1',
        projectId: 'proj-naivasha-lodge',
        title: 'M1. Environmental Impact Assessment & Foundation Footings',
        description: 'Riparian buffer demarcation with NEMA, borehole drilling permit, and concrete strip footings.',
        phaseOrder: 1,
        criteria: ['Riparian buffer survey approval', 'WRA deep well abstraction license', 'Reinforced footing structural inspection'],
        evidenceRequired: ['WRA water test certificate', 'NEMA riparian clearance report'],
        amountMinor: 1000000000,
        retentionPct: 5,
        state: 'Released',
        dueDate: '2025-10-15',
        verifierRequired: true
      },
      {
        id: 'ms-nai-2',
        projectId: 'proj-naivasha-lodge',
        title: 'M2. Natural Stone Walling & Heavy Cypress Post-and-Beam Superstructure',
        description: 'Dressed volcanic stone masonry, treated structural timber framing, and lintel beams.',
        phaseOrder: 2,
        criteria: ['Timber treatment KEBS anti-termite certificate', 'Masonry alignment inspection'],
        evidenceRequired: ['Timber pressure treatment docket', 'Site engineer log'],
        amountMinor: 2500000000,
        retentionPct: 5,
        state: 'Released',
        dueDate: '2026-01-20',
        verifierRequired: true
      },
      {
        id: 'ms-nai-3',
        projectId: 'proj-naivasha-lodge',
        title: 'M3. Makuti Thatch & Cedar Shingle Roofing with Fire Retardant Coating',
        description: 'Truss erection, water-tight underlay membrane, treated makuti thatch with certified fire retardant spray.',
        phaseOrder: 3,
        criteria: ['County Fire Service retardant treatment certificate', '48-hour spray water test'],
        evidenceRequired: ['County Fire inspection card', 'Water-tightness sign-off'],
        amountMinor: 800000000,
        retentionPct: 5,
        state: 'UnderReview',
        dueDate: '2026-04-15',
        verifierRequired: true
      },
      {
        id: 'ms-nai-4',
        projectId: 'proj-naivasha-lodge',
        title: 'M4. 45kWP Off-Grid Solar PV Array, Inverters & Bio-Septic Reticulation',
        description: 'EPRA-certified commercial solar PV farm, battery storage bank, and biological wastewater recycling plant.',
        phaseOrder: 4,
        criteria: ['EPRA solar technician installation sign-off', 'NEMA effluent discharge compliance test'],
        evidenceRequired: ['EPRA commissioning certificate', 'Wastewater lab testing outcome'],
        amountMinor: 700000000,
        retentionPct: 5,
        state: 'Funded',
        dueDate: '2026-06-30',
        verifierRequired: true
      },
      {
        id: 'ms-nai-5',
        projectId: 'proj-naivasha-lodge',
        title: 'M5. Interior Luxury Baths, Teak Decking & Tourism License Handover',
        description: 'Natural stone freestanding soaking tubs, hardwood veranda decks, and Tourism Regulatory Authority (TRA) premises audit.',
        phaseOrder: 5,
        criteria: ['Tourism Regulatory Authority hotel premises license', 'County public health food & hospitality certificate'],
        evidenceRequired: ['TRA licensing certificate', 'Nakuru County health certificate'],
        amountMinor: 800000000,
        retentionPct: 5,
        state: 'Draft',
        dueDate: '2026-08-30',
        verifierRequired: true
      }
    ],
    blueprintLayers: [
      { id: 'n-l1', layerName: '01. Riparian Boundary & Footings', stageName: 'Substructure', elevationLevel: 1, progressPct: 100, budgetAllocatedMinor: 1000000000, budgetSpentMinor: 1000000000, assignedRole: 'Contractor', assignedEntityName: 'Rift Valley Eco-Structures', escrowStatus: 'Released', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Riparian buffer protected and approved.' },
      { id: 'n-l2', layerName: '02. Stone & Timber Superstructure', stageName: 'Superstructure', elevationLevel: 2, progressPct: 100, budgetAllocatedMinor: 2500000000, budgetSpentMinor: 2500000000, assignedRole: 'Contractor', assignedEntityName: 'Rift Valley Eco-Structures', escrowStatus: 'Released', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'All 12 chalet shells erected.' },
      { id: 'n-l3', layerName: '03. Makuti & Shingle Roofing', stageName: 'Roofing', elevationLevel: 3, progressPct: 90, budgetAllocatedMinor: 800000000, budgetSpentMinor: 0, assignedRole: 'Contractor', assignedEntityName: 'Rift Valley Eco-Structures', escrowStatus: 'Funded', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Fire retardant application in review.' },
      { id: 'n-l4', layerName: '04. Solar Micro-Grid & Bio-Septic', stageName: 'MEP Services', elevationLevel: 4, progressPct: 40, budgetAllocatedMinor: 700000000, budgetSpentMinor: 0, assignedRole: 'Subcontractor', assignedEntityName: 'Rift Solar Tech', escrowStatus: 'Funded', complianceBlockersCount: 0, riskLevel: 'nominal', details: 'Solar battery room completed.' }
    ],
    budgetCategories: [
      { id: 'n-c1', name: 'Substructure & Riparian Works', allocatedMinor: 1000000000, committedMinor: 1000000000, paidMinor: 1000000000, forecastMinor: 1000000000, warningThresholdPct: 90 },
      { id: 'n-c2', name: 'Timber & Stone Superstructure', allocatedMinor: 2500000000, committedMinor: 2500000000, paidMinor: 2500000000, forecastMinor: 2500000000, warningThresholdPct: 90 },
      { id: 'n-c3', name: 'Roofing & Fireproofing', allocatedMinor: 800000000, committedMinor: 800000000, paidMinor: 0, forecastMinor: 800000000, warningThresholdPct: 85 },
      { id: 'n-c4', name: 'Off-Grid Solar & Sanitation', allocatedMinor: 700000000, committedMinor: 700000000, paidMinor: 0, forecastMinor: 700000000, warningThresholdPct: 80 },
      { id: 'n-c5', name: 'Finishes & Hospitality Fitout', allocatedMinor: 800000000, committedMinor: 750000000, paidMinor: 0, forecastMinor: 780000000, warningThresholdPct: 80 }
    ],
    variations: [],
    complianceItems: [
      { id: 'n-comp-1', projectId: 'proj-naivasha-lodge', title: 'Land Search & Agricultural to Commercial Tourism User Change', category: 'landAndOwnership', authority: 'Ministry of Lands & Nakuru County', statutoryReference: 'Physical and Land Use Planning Act 2019', status: 'Verified', blocking: true, evidenceDocName: 'User_Change_Nakuru_Approved.pdf', verifiedAt: '2025-08-14' },
      { id: 'n-comp-2', projectId: 'proj-naivasha-lodge', title: 'NEMA Environmental Impact Assessment License (Riparian Buffer)', category: 'designAndApprovals', authority: 'NEMA', statutoryReference: 'EMCA Act 1999', status: 'Verified', blocking: true, evidenceDocName: 'NEMA_EIA_Naivasha_098.pdf', verifiedAt: '2025-09-02' },
      { id: 'n-comp-3', projectId: 'proj-naivasha-lodge', title: 'Water Resources Authority (WRA) Deep Well Abstraction Permit', category: 'designAndApprovals', authority: 'WRA', statutoryReference: 'Water Act 2016', status: 'Verified', blocking: true, evidenceDocName: 'WRA_Borehole_Permit.pdf', verifiedAt: '2025-09-18' },
      { id: 'n-comp-4', projectId: 'proj-naivasha-lodge', title: 'NCA Project Registration & 0.5% Levy Clearance', category: 'ncaAndCounty', authority: 'National Construction Authority', statutoryReference: 'NCA Act No. 41 of 2011', status: 'Verified', blocking: true, evidenceDocName: 'NCA_Receipt_Naivasha.pdf', verifiedAt: '2025-09-25' },
      { id: 'n-comp-5', projectId: 'proj-naivasha-lodge', title: 'Nakuru County Fire Service Retardant Vetting', category: 'healthSafetyAndLabour', authority: 'Nakuru County Fire', statutoryReference: 'Fire Safety Regulations', status: 'Uploaded', blocking: true, evidenceDocName: 'Fire_Retardant_Test_Log.pdf', verifiedAt: undefined },
      { id: 'n-comp-6', projectId: 'proj-naivasha-lodge', title: 'Tourism Regulatory Authority (TRA) Hotel & Lodge Operating License', category: 'qualityAndCloseout', authority: 'Tourism Regulatory Authority', statutoryReference: 'Tourism Act 2011', status: 'Pending', blocking: false, notes: 'Required prior to guest check-in.' }
    ]
  }
];

export const SEED_MARKETPLACE_ENTITIES: MarketplaceEntity[] = [
  {
    id: 'exp-arch-njeri',
    category: 'expert',
    title: 'Arch. Njeri Kamau',
    subtitle: 'Principal Architect & Sustainable Urban Design Specialist',
    registrationBadge: 'BORAQS Reg #A1092',
    county: 'Nairobi',
    rating: 4.96,
    completedProjectsCount: 28,
    rateDisplay: 'KES 4,500 / hr or 6% of BoQ',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.proContractorPortrait,
    skills: ['Architectural Plans', 'County Approvals', 'Spatial Planning'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'exp-eng-david',
    category: 'expert',
    title: 'Eng. David Ochieng, PE',
    subtitle: 'Structural & Civil Engineer — Stamped Drawings & Site Audits',
    registrationBadge: 'EBK Registered Engineer',
    county: 'Nairobi & Kiambu',
    rating: 4.98,
    completedProjectsCount: 42,
    rateDisplay: 'KES 5,000 / hr or milestone fee',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.siteInspectionFoundation,
    skills: ['Structural Engineering', 'Foundation Design', 'Multi-Storey Framing'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'exp-qs-brian',
    category: 'expert',
    title: 'QS Brian Mwangi',
    subtitle: 'Chartered Quantity Surveyor — Bills of Quantities & Cost Audits',
    registrationBadge: 'BORAQS Registered QS',
    county: 'Nairobi & Nakuru',
    rating: 4.94,
    completedProjectsCount: 35,
    rateDisplay: 'KES 4,000 / hr or 2.5% BoQ',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.heroBlueprint,
    skills: ['Bills of Quantities (BoQ)', 'Cost Control', 'Stage Valuation'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'con-apex-build',
    category: 'contractor',
    title: 'Apex Build Construction Ltd',
    subtitle: 'Full-Service Building & Multi-Storey Construction Contractor',
    registrationBadge: 'NCA 1 Contractor',
    county: 'Nationwide (HQ Nairobi)',
    rating: 4.92,
    completedProjectsCount: 19,
    rateDisplay: 'Contract values KES 15M - 350M',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.heroCranes,
    skills: ['Turnkey Builds', 'Apartments & Villas', 'Dedicated Site Crew'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'con-primestone',
    category: 'contractor',
    title: 'PrimeStone Residential Ltd',
    subtitle: 'Custom Residential & Townhouse Builders',
    registrationBadge: 'NCA 3 Contractor',
    county: 'Nairobi & Machakos',
    rating: 4.88,
    completedProjectsCount: 12,
    rateDisplay: 'Contract values KES 5M - 80M',
    verificationTier: 'Verified',
    photo: APP_IMAGES.projectKarenVilla,
    skills: ['Residential Villas', 'Stone Masonry', 'Timely Handover'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'labour-peter-mason',
    category: 'labour',
    title: 'Peter Maina Masonry Crew',
    subtitle: 'Master Stone Mason & Structural Walling Team (8 Artisans)',
    registrationBadge: 'Verified Artisan Crew',
    county: 'Nairobi (Karen / Langata)',
    rating: 4.95,
    completedProjectsCount: 48,
    rateDisplay: 'KES 2,200 / day (Lead), KES 1,200 (Helper)',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.siteInspectionFoundation,
    skills: ['Stone Walling', 'Blockwork', 'Concrete Formwork'],
    insuranceOnBoard: true,
    contactMasked: true
  },
  {
    id: 'labour-juma-carpenter',
    category: 'labour',
    title: 'Juma Hassan Roofing & Joinery',
    subtitle: 'Roof Trusses, Stone-Coated Tiles & Hardwood Doors',
    registrationBadge: 'Verified Trade Specialist',
    county: 'Mombasa & Nairobi',
    rating: 4.91,
    completedProjectsCount: 31,
    rateDisplay: 'KES 2,400 / day or piece-rate',
    verificationTier: 'Verified',
    photo: APP_IMAGES.projectKilimaniApartments,
    skills: ['Timber & Steel Trusses', 'Roofing Tiles', 'Doors & Cabinetry'],
    insuranceOnBoard: false,
    contactMasked: true
  },
  {
    id: 'mat-bamburi-cement',
    category: 'material',
    title: 'Bamburi PowerMax 42.5N Cement',
    subtitle: 'Direct Depot Bulk Supply (50kg Bag)',
    registrationBadge: 'Certified Depot Stock',
    county: 'Nairobi & Environs',
    rating: 4.99,
    completedProjectsCount: 160,
    rateDisplay: 'KES 760 / bag (Min 200 bags)',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.productConcreteMaterials,
    skills: ['High Early Strength', 'Batch Tested', 'Same-Day Dispatch'],
    insuranceOnBoard: true,
    contactMasked: false
  },
  {
    id: 'mach-cat-excavator',
    category: 'machinery',
    title: 'CAT 320D Hydraulic Track Excavator',
    subtitle: 'Includes Licensed Operator & Site Mobilization',
    registrationBadge: 'Inspected Heavy Fleet',
    county: 'Nairobi, Kiambu, Machakos',
    rating: 4.93,
    completedProjectsCount: 52,
    rateDisplay: 'KES 28,000 / day (Dry Hire)',
    verificationTier: 'Trusted',
    photo: APP_IMAGES.productExcavatorFleet,
    skills: ['Rock Bucket 1.0m³', 'Operator Included', 'GPS Tracked'],
    insuranceOnBoard: true,
    contactMasked: false
  }
];

export const SEED_ESCROW_TRANSACTIONS: EscrowTransaction[] = [
  {
    id: 'txn-esc-101',
    projectId: 'proj-karen-villa',
    type: 'Funding_Deposit',
    amountMinor: 820000000,
    currency: 'KES',
    status: 'Completed',
    rail: 'Paystack',
    reference: 'PSK-KRN-8921804',
    idempotencyKey: 'idemp-karen-fund-m3',
    timestamp: '2026-09-01 14:10:02 EAT',
    payeeName: 'Paystack Split Milestone Checkout (M-Pesa / Card)'
  },
  {
    id: 'txn-esc-102',
    projectId: 'proj-karen-villa',
    milestoneId: 'ms-2',
    type: 'Milestone_Release',
    amountMinor: 800000000,
    currency: 'KES',
    status: 'Completed',
    rail: 'Paystack',
    reference: 'PSK-REL-9812903',
    idempotencyKey: 'idemp-rel-ms2-karen',
    timestamp: '2026-06-21 16:45:00 EAT',
    payeeName: 'Apex Build Construction Ltd (Paystack Bank Payout)'
  },
  {
    id: 'txn-esc-103',
    projectId: 'proj-karen-villa',
    milestoneId: 'ms-2',
    type: 'Retention_Hold',
    amountMinor: 40000000,
    currency: 'KES',
    status: 'Completed',
    rail: 'Paystack',
    reference: 'PSK-RET-MS2-KAREN',
    idempotencyKey: 'idemp-ret-ms2-karen',
    timestamp: '2026-06-21 16:45:01 EAT',
    payeeName: 'Stage 5% Defects Holdback (Paystack Subaccount)'
  },
  {
    id: 'txn-esc-104',
    projectId: 'proj-karen-villa',
    type: 'Wage_Disbursement',
    amountMinor: 14200000,
    currency: 'KES',
    status: 'Completed',
    rail: 'M-Pesa',
    reference: 'PSK-MPESA-W38',
    idempotencyKey: 'idemp-wage-w38-karen',
    timestamp: '2026-10-10 17:30:15 EAT',
    payeeName: 'Weekly Payout to 8 Crew Members (Peter Maina Gang)'
  }
];

export const SEED_PROCUREMENT_RFQS: ProcurementRfq[] = [
  {
    id: 'rfq-1',
    projectId: 'proj-karen-villa',
    itemTitle: 'Bamburi PowerMax 42.5N Cement (450 Bags)',
    category: 'materials',
    quantityLabel: '450 × 50kg bags',
    targetBudgetMinor: 34200000,
    status: 'Open',
    dueBy: '2026-11-05',
    bids: [
      {
        id: 'bid-1',
        supplierName: 'Nairobi Wholesale Build Depot',
        verifiedTier: 'Trusted',
        quotedAmountMinor: 33750000,
        deliveryDays: 1,
        note: 'Includes crane offload to Karen site within 24h.'
      },
      {
        id: 'bid-2',
        supplierName: 'Athi River Direct Haulage',
        verifiedTier: 'Verified',
        quotedAmountMinor: 34100000,
        deliveryDays: 2,
        note: 'Factory sealed batch with KEBS certificate.'
      }
    ]
  },
  {
    id: 'rfq-2',
    projectId: 'proj-karen-villa',
    itemTitle: '7-Ton Concrete Transit Mixer + Boom Pump (3 Days)',
    category: 'machinery',
    quantityLabel: '3 Days Dry/Wet Hire',
    targetBudgetMinor: 11000000,
    status: 'Awarded',
    dueBy: '2026-10-28',
    bids: [
      {
        id: 'bid-3',
        supplierName: 'Rift Heavy Fleet Rentals',
        verifiedTier: 'Trusted',
        quotedAmountMinor: 10500000,
        deliveryDays: 1,
        note: 'Licensed operator & fuel included for slab pour.',
        selected: true
      }
    ]
  },
  {
    id: 'rfq-3',
    projectId: 'proj-karen-villa',
    itemTitle: 'D16 & D12 High-Tensile Reinforcement Bars (6 Tonnes)',
    category: 'materials',
    quantityLabel: '6 Tonnes (KEBS D4449)',
    targetBudgetMinor: 96000000,
    status: 'Open',
    dueBy: '2026-11-12',
    bids: [
      {
        id: 'bid-4',
        supplierName: 'Devki Metro Steel Yard',
        verifiedTier: 'Trusted',
        quotedAmountMinor: 94800000,
        deliveryDays: 2,
        note: 'Cut-to-length bending schedule option available.'
      }
    ]
  }
];

export const SEED_PROJECT_MESSAGES: ProjectMessage[] = [
  {
    id: 'msg-1',
    projectId: 'proj-karen-villa',
    channel: 'general',
    tag: 'Update',
    senderName: 'QS Brian Mwangi',
    senderRole: 'Verified QS · BORAQS',
    body: 'Inspected ground floor slab casting rebar spacing on site. Quality matches structural schedule S-04. Ready for Milestone M3 sign-off.',
    timestamp: '14 Oct 2026, 14:20 EAT'
  },
  {
    id: 'msg-2',
    projectId: 'proj-karen-villa',
    channel: 'permits',
    tag: 'Sign-off',
    senderName: 'Eng. David Ochieng',
    senderRole: 'Structural Engineer · EBK',
    body: '7-day concrete crushing cube test report uploaded: 26.8 N/mm², exceeding the Class 25 target.',
    timestamp: '12 Oct 2026, 09:45 EAT'
  },
  {
    id: 'msg-3',
    projectId: 'proj-karen-villa',
    channel: 'payments',
    tag: 'Instruction',
    senderName: 'Dr. Wanjiku Githinji',
    senderRole: 'Project Owner',
    body: 'Once Milestone M3 photos and cube test PDF are verified, trigger the Paystack tranche split for Apex Build and the masonry crew.',
    timestamp: '15 Oct 2026, 08:15 EAT'
  }
];

export const SEED_SITE_LOGS: SiteLogEntry[] = [
  {
    id: 'log-01',
    projectId: 'proj-karen-villa',
    date: '2026-10-15',
    weather: 'Clear & Sunny',
    notes: 'Ground floor slab curing day 8: water ponding maintained consistently. Commenced setting out profiles for first-floor masonry walls along gridline A-D.',
    authorName: 'Eng. Ochieng (Resident Site Engineer)',
    role: 'Contractor Site Rep',
    workersPresentCount: 12,
    photos: [
      {
        id: 'p-1',
        url: APP_IMAGES.siteInspectionFoundation,
        caption: 'Curing ponding test & concrete surface integrity check',
        geotag: 'Karen Plot LR 330/512 (-1.3214°, 36.7118°)',
        timestamp: '15 Oct 2026, 09:15 AM'
      }
    ]
  },
  {
    id: 'log-02',
    projectId: 'proj-karen-villa',
    date: '2026-10-14',
    weather: 'Clear & Sunny',
    notes: 'Delivery of 1,200 pcs Thika machine-cut foundation stone blocks from verified supplier. Verified block edge sharpness and crushed strength test certificates.',
    authorName: 'Fundi Peter Maina',
    role: 'Lead Mason',
    workersPresentCount: 10,
    photos: []
  }
];

export const SEED_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', workerId: 'w-1', workerName: 'Peter Maina', trade: 'Master Mason (Lead)', crewName: 'Maina Masonry Gang', dailyRateMinor: 220000, checkedInAt: '07:45 AM', geoVerified: true, status: 'Present', payoutStatus: 'Pending', mpesaPhoneMasked: '+254 712 *** 491' },
  { id: 'att-2', workerId: 'w-2', workerName: 'Joseph Kinyua', trade: 'Mason', crewName: 'Maina Masonry Gang', dailyRateMinor: 180000, checkedInAt: '07:50 AM', geoVerified: true, status: 'Present', payoutStatus: 'Pending', mpesaPhoneMasked: '+254 722 *** 810' },
  { id: 'att-3', workerId: 'w-3', workerName: 'Stephen Otieno', trade: 'Steel Fixer', crewName: 'Maina Masonry Gang', dailyRateMinor: 190000, checkedInAt: '07:52 AM', geoVerified: true, status: 'Present', payoutStatus: 'Pending', mpesaPhoneMasked: '+254 733 *** 129' },
  { id: 'att-4', workerId: 'w-4', workerName: 'Emmanuel Mwamba', trade: 'Helper / Labourer', crewName: 'Maina Masonry Gang', dailyRateMinor: 120000, checkedInAt: '08:00 AM', geoVerified: true, status: 'Present', payoutStatus: 'Pending', mpesaPhoneMasked: '+254 790 *** 734' },
  { id: 'att-5', workerId: 'w-5', workerName: 'Collins Kibet', trade: 'Helper / Labourer', crewName: 'Maina Masonry Gang', dailyRateMinor: 120000, checkedInAt: '08:02 AM', geoVerified: true, status: 'Present', payoutStatus: 'Pending', mpesaPhoneMasked: '+254 714 *** 552' }
];

export const SEED_STOP_WORK_ORDERS: StopWorkOrder[] = [
  {
    id: 'swo-2026-001',
    orderNumber: 'SWO-KRN-S1-04',
    projectId: 'proj-karen-villa',
    zoneId: 'zone-main-residence',
    issuedBy: 'Eng. Ochieng (EBK #B2109)',
    issuedByRole: 'structural_engineer',
    issuedAt: '2026-10-18T10:30:00Z',
    severity: 'S2',
    hazardDescription: 'Unbraced perimeter cantilever scaffolding props on Western elevation exceeding safe height-to-base ratio (OSHA / NCA safety code violation).',
    correctiveActionsRequired: [
      'Install diagonal cross-bracing couplers on all vertical scaffold standards',
      'Deploy safety catch nets and toe-boards along level 1 perimeter edge',
      'Safety Officer re-inspection before resuming masonry works'
    ],
    status: 'ACTIVE_STOP'
  }
];

export const SEED_HOMES: FundiHomeUnit[] = [
  {
    id: 'home-kilimani-studio',
    propertyName: 'Silverwood Modern Studio Apartment',
    unitNumber: 'A-402',
    intent: 'rent',
    propertyCategory: 'studio_bedsitter',
    unitType: 'bedsitter',
    county: 'Nairobi',
    areaNeighborhood: 'Kilimani, Denis Pritt Rd',
    monthlyRentMinor: 3500000,
    securityDepositMinor: 3500000,
    holdingDepositMinor: 500000,
    bedrooms: 1,
    bathrooms: 1,
    verifiedSeller: true,
    sellerDisplayName: 'Silverwood Property Management (Verified)',
    status: 'VACANT',
    availableDate: 'Immediate',
    floorPlanSqm: 38,
    aestheticStyle: 'Modern Minimalist',
    summaryDescription: 'Bright furnished or unfurnished studio near Yaya Centre with backup generator, borehole water, and fibre internet.',
    amenities: {
      showerType: 'Instant Water Heater',
      parking: 'Covered Ground',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Main Security Door & Deadbolt', status: 'Excellent', notes: 'Electronic pin pad installed' },
      { item: 'Kitchen Cabinets & Countertops', status: 'Good', notes: 'Clean quartz finish' },
      { item: 'Bathroom Fixtures & Hot Water', status: 'Excellent', notes: 'Water pressure tested' }
    ],
    photos: [
      APP_IMAGES.projectModernApartments,
      APP_IMAGES.projectKilimaniApartments
    ]
  },
  {
    id: 'home-westlands-1bd',
    propertyName: 'Azure Crest 1-Bed Apartment',
    unitNumber: 'B-704',
    intent: 'rent',
    propertyCategory: 'apartment',
    unitType: 'one_bedroom',
    county: 'Nairobi',
    areaNeighborhood: 'Westlands, Rhapta Road',
    monthlyRentMinor: 6500000,
    securityDepositMinor: 6500000,
    holdingDepositMinor: 1000000,
    bedrooms: 1,
    bathrooms: 1,
    verifiedSeller: true,
    sellerDisplayName: 'Westlands Urban Homes (Verified)',
    status: 'VACANT',
    availableDate: 'Immediate',
    floorPlanSqm: 62,
    aestheticStyle: 'Scandinavian Warm',
    summaryDescription: 'Spacious 1-bedroom residence walking distance from Westgate with dedicated basement parking and full power backup.',
    amenities: {
      showerType: 'Rainfall Mixer',
      parking: 'Dedicated Basement',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Solid Entrance Door & Locks', status: 'Excellent', notes: 'Verified keycard & deadbolt' },
      { item: 'Balcony Glass Balustrade', status: 'Excellent', notes: '12mm safety glass intact' },
      { item: 'Plumbing & Gas Connections', status: 'Good', notes: 'Pressure tested' }
    ],
    photos: [
      APP_IMAGES.projectModernApartments,
      APP_IMAGES.projectKarenVilla
    ]
  },
  {
    id: 'home-kileleshwa-2bd-buy',
    propertyName: 'Jacaranda Gardens 2-Bed Apartment (For Sale)',
    unitNumber: 'C-201',
    intent: 'buy',
    propertyCategory: 'apartment',
    unitType: 'two_bedroom',
    county: 'Nairobi',
    areaNeighborhood: 'Kileleshwa, Kandara Rd',
    monthlyRentMinor: 9500000,
    salePriceMinor: 1380000000, // KES 13.8M
    securityDepositMinor: 9500000,
    holdingDepositMinor: 5000000, // KES 50,000 Paystack reservation
    bedrooms: 2,
    bathrooms: 2,
    verifiedSeller: true,
    sellerDisplayName: 'Jacaranda Developers Ltd (Verified Title)',
    status: 'VACANT',
    availableDate: 'Ready Title Deed',
    floorPlanSqm: 112,
    aestheticStyle: 'Modern Minimalist',
    summaryDescription: 'Ready 2-bedroom ensuite apartment with clean sectional title deed, sunlit living area, and borehole + solar water heating.',
    amenities: {
      showerType: 'Solar Hot Water',
      parking: 'Dedicated Basement',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Title Deed & Completion Cert', status: 'Excellent', notes: 'Sectional title verified' },
      { item: 'Ensuite Master Bath & Shower', status: 'Excellent', notes: 'Waterproofed and regrouted' },
      { item: 'Kitchen & Utility Pantry', status: 'Excellent', notes: 'Washing machine connections ready' }
    ],
    photos: [
      APP_IMAGES.projectKilimaniApartments,
      APP_IMAGES.projectModernApartments
    ]
  },
  {
    id: 'home-karen-villa-buy',
    propertyName: 'Sanctuary 4-Bed Villa on 0.5 Acre (For Sale)',
    unitNumber: 'Villa #3',
    intent: 'buy',
    propertyCategory: 'house_villa',
    unitType: 'three_bedroom',
    county: 'Nairobi',
    areaNeighborhood: 'Karen, Miotoni Road',
    monthlyRentMinor: 32000000,
    salePriceMinor: 6850000000, // KES 68.5M
    securityDepositMinor: 64000000,
    holdingDepositMinor: 10000000,
    bedrooms: 4,
    bathrooms: 5,
    verifiedSeller: true,
    sellerDisplayName: 'Miotoni Ridge Estates (Verified)',
    status: 'VACANT',
    availableDate: 'Immediate Handover',
    floorPlanSqm: 380,
    aestheticStyle: 'Old Money Colonial',
    summaryDescription: 'Newly built 4-bedroom standalone home with landscaped garden, DSQ, solar inverter system, and county occupation certificate.',
    amenities: {
      showerType: 'Rainfall Mixer',
      parking: 'Covered Ground',
      security: 'Electric Fence & Guard',
      powerBackup: 'Solar Inverter Backup',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Freehold Title & Survey Map', status: 'Excellent', notes: 'Ministry search clear' },
      { item: '10kVA Solar Inverter & Battery', status: 'Excellent', notes: 'Installed and tested' }
    ],
    photos: [
      APP_IMAGES.projectKarenVilla,
      APP_IMAGES.projectModernApartments
    ]
  },
  {
    id: 'home-ruaka-bnb-shortlet',
    propertyName: 'Ruaka Executive 1-Bed Furnished Suite',
    unitNumber: 'S-105',
    intent: 'short_let',
    propertyCategory: 'apartment',
    unitType: 'serviced_bnb_suite',
    county: 'Kiambu',
    areaNeighborhood: 'Ruaka, Two Rivers Axis',
    monthlyRentMinor: 7500000,
    nightlyRateMinor: 450000, // KES 4,500 / night
    securityDepositMinor: 1000000,
    holdingDepositMinor: 450000,
    bedrooms: 1,
    bathrooms: 1,
    verifiedSeller: true,
    sellerDisplayName: 'Ruaka Skyline Stays (Verified)',
    status: 'VACANT',
    availableDate: 'Available Today',
    floorPlanSqm: 54,
    aestheticStyle: 'Modern Minimalist',
    summaryDescription: 'Clean furnished 1-bedroom short stay 3 minutes from Two Rivers Mall. Fast Wi-Fi, smart TV, and instant Paystack booking.',
    amenities: {
      showerType: 'Instant Water Heater',
      parking: 'Dedicated Basement',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Dedicated 10,000L Overhead Tank',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Smart Lock Self Check-In', status: 'Excellent', notes: 'PIN issued after booking' },
      { item: 'Kitchenette & Washer', status: 'Excellent', notes: 'Stocked and serviced' }
    ],
    photos: [
      APP_IMAGES.projectModernApartments,
      APP_IMAGES.projectKilimaniApartments
    ]
  },
  {
    id: 'home-syokimau-townhouse-buy',
    propertyName: 'Syokimau 3-Bed Gated Townhouse + DSQ',
    unitNumber: 'TH-14',
    intent: 'buy',
    propertyCategory: 'townhouse',
    unitType: 'three_bedroom',
    county: 'Machakos',
    areaNeighborhood: 'Syokimau, Mombasa Road',
    monthlyRentMinor: 8500000,
    salePriceMinor: 1650000000, // KES 16.5M
    securityDepositMinor: 8500000,
    holdingDepositMinor: 5000000,
    bedrooms: 3,
    bathrooms: 3,
    verifiedSeller: true,
    sellerDisplayName: 'Athi Valley Homes (Verified)',
    status: 'VACANT',
    availableDate: 'Immediate',
    floorPlanSqm: 175,
    aestheticStyle: 'Scandinavian Warm',
    summaryDescription: 'Family townhouse 10 minutes from JKIA and SGR station with private garden patio, solar water heater, and perimeter electric fence.',
    amenities: {
      showerType: 'Solar Hot Water',
      parking: 'Covered Ground',
      security: 'Electric Fence & Guard',
      powerBackup: 'Solar Inverter Backup',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Structural & Roof Inspection', status: 'Excellent', notes: 'Signed off by engineer' },
      { item: 'Solar Water Heating System', status: 'Good', notes: '300L pressurized tank' }
    ],
    photos: [
      APP_IMAGES.projectKarenVilla,
      APP_IMAGES.projectKilimaniApartments
    ]
  },
  {
    id: 'home-nyali-shortlet',
    propertyName: 'Nyali Ocean-Breeze 2-Bed Holiday Flat',
    unitNumber: 'N-308',
    intent: 'short_let',
    propertyCategory: 'apartment',
    unitType: 'two_bedroom',
    county: 'Mombasa',
    areaNeighborhood: 'Nyali, Links Road',
    monthlyRentMinor: 11000000,
    nightlyRateMinor: 850000, // KES 8,500 / night
    securityDepositMinor: 2000000,
    holdingDepositMinor: 850000,
    bedrooms: 2,
    bathrooms: 2,
    verifiedSeller: true,
    sellerDisplayName: 'Coastal Living Verified Hosts',
    status: 'VACANT',
    availableDate: 'Available Today',
    floorPlanSqm: 115,
    aestheticStyle: 'Italian Tuscan Villa',
    summaryDescription: 'Air-conditioned 2-bedroom coastal apartment 5 minutes from Nyali Beach with swimming pool access and private parking.',
    amenities: {
      showerType: 'Instant Water Heater',
      parking: 'Covered Ground',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: 'Inverter AC Units (All Rooms)', status: 'Excellent', notes: 'Freshly serviced' },
      { item: 'High-Speed Fibre Wi-Fi', status: 'Excellent', notes: 'Verified 80Mbps down' }
    ],
    photos: [
      APP_IMAGES.projectModernApartments,
      APP_IMAGES.projectKarenVilla
    ]
  },
  {
    id: 'home-westlands-office-rent',
    propertyName: 'Parklands Corner Ground-Floor Commercial Space',
    unitNumber: 'Retail-02',
    intent: 'rent',
    propertyCategory: 'commercial_space',
    unitType: 'duplex_penthouse',
    county: 'Nairobi',
    areaNeighborhood: 'Parklands / Westlands Border',
    monthlyRentMinor: 18500000,
    securityDepositMinor: 37000000,
    holdingDepositMinor: 2000000,
    bedrooms: 0,
    bathrooms: 2,
    verifiedSeller: true,
    sellerDisplayName: 'Summit Commercial Properties (Verified)',
    status: 'VACANT',
    availableDate: 'Immediate',
    floorPlanSqm: 145,
    aestheticStyle: 'Modern Minimalist',
    summaryDescription: 'Ready commercial storefront / office suite with 3-phase power, street-facing glass frontage, and backup generator.',
    amenities: {
      showerType: 'Instant Water Heater',
      parking: 'Dedicated Basement',
      security: '24/7 CCTV & Biometric Gate',
      powerBackup: 'Full Auto Generator',
      waterReliability: 'Borehole + City Council with RO Purifier',
      internet: 'Fibre Optic 100Mbps Ready'
    },
    inspectionChecklist: [
      { item: '3-Phase Power & DB Box', status: 'Excellent', notes: 'EPRA inspected' },
      { item: 'Fire Extinguishers & Exit', status: 'Excellent', notes: 'County fire cleared' }
    ],
    photos: [
      APP_IMAGES.projectKilimaniApartments,
      APP_IMAGES.projectModernApartments
    ]
  }
];

