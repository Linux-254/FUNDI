import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BuildingType,
  FinishLevel,
  FloorLayoutGroup,
  PaymentScheduleMode,
  RoomSizeSpec,
} from '../types';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, TiltCard } from '../components/motion/ScrollPrimitives';
import confetti from 'canvas-confetti';
import {
  Building2,
  Home,
  Briefcase,
  ArrowRight,
  Check,
  Plus,
  Minus,
  Trash2,
  Bath,
  Car,
  DoorOpen,
  Fence,
  Lightbulb,
  FileText,
  CreditCard,
  ShieldCheck,
  Info,
} from 'lucide-react';

interface SmartBriefWizardPageProps {
  currency: 'KES' | 'USD';
}

type MainCategory = 'residential-bespoke' | 'residential-apartments' | 'commercial-office';

export const SmartBriefWizardPage: React.FC<SmartBriefWizardPageProps> = ({ currency }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);

  // STEP 1: TYPOLOGY, UNLIMITED FLOORS, PER-FLOOR LAYOUTS & ROOM SIZES
  const [mainCategory, setMainCategory] = useState<MainCategory>('residential-apartments');
  const [bespokeSubtype, setBespokeSubtype] = useState<
    'Villa' | 'Bungalow' | 'Maisonette' | 'Duplex' | 'Penthouse'
  >('Villa');

  // Unlimited storeys (no 6-floor cap)
  const [floorLevels, setFloorLevels] = useState<number>(6);
  const [includeBasement, setIncludeBasement] = useState<boolean>(false);

  // Per-floor apartment & mixed-use configurations
  const [floorLayouts, setFloorLayouts] = useState<FloorLayoutGroup[]>([
    {
      id: 'fg-ground',
      label: 'Ground Floor (Entry + Compact Units)',
      fromFloor: 1,
      toFloor: 1,
      units: { bedsitters: 4, oneBed: 2, twoBed: 0, threeBed: 0, penthouses: 0, retailOrOfficeSqm: 60 },
    },
    {
      id: 'fg-mid',
      label: 'Standard Upper Floors (Family Mix)',
      fromFloor: 2,
      toFloor: 5,
      units: { bedsitters: 0, oneBed: 2, twoBed: 2, threeBed: 1, penthouses: 0, retailOrOfficeSqm: 0 },
    },
    {
      id: 'fg-top',
      label: 'Top Floor / Penthouse Level',
      fromFloor: 6,
      toFloor: 6,
      units: { bedsitters: 0, oneBed: 0, twoBed: 1, threeBed: 0, penthouses: 1, retailOrOfficeSqm: 0 },
    },
  ]);

  // Customizable unit archetype sizes in sqm (grounded in Kenya market averages)
  const [unitSizesSqm, setUnitSizesSqm] = useState({
    bedsitters: 28,
    oneBed: 48,
    twoBed: 82,
    threeBed: 120,
    penthouses: 195,
  });

  // Bespoke / Unit Interior Room Sizes Configurator
  const [roomSpecs, setRoomSpecs] = useState<RoomSizeSpec[]>([
    { id: 'r-master', roomType: 'master_bedroom', label: 'Master Bedroom (En-suite)', count: 1, sqmEach: 24 },
    { id: 'r-bed', roomType: 'bedroom', label: 'Standard Bedrooms', count: 3, sqmEach: 14 },
    { id: 'r-living', roomType: 'living_dining', label: 'Living & Dining Area', count: 1, sqmEach: 38 },
    { id: 'r-kitchen', roomType: 'kitchen', label: 'Kitchen & Pantry', count: 1, sqmEach: 16 },
    { id: 'r-bath', roomType: 'bathroom', label: 'Bathrooms & Guest WC', count: 4, sqmEach: 6 },
    { id: 'r-office', roomType: 'study_office', label: 'Home Office / Study', count: 1, sqmEach: 12 },
    { id: 'r-dsq', roomType: 'utility_dsq', label: 'Utility / DSQ', count: 1, sqmEach: 15 },
    { id: 'r-balcony', roomType: 'balcony_veranda', label: 'Terrace / Balconies', count: 2, sqmEach: 12 },
  ]);

  // Commercial office settings
  const [officeSpacingType, setOfficeSpacingType] = useState<
    'Open-Plan (8m²/desk)' | 'Executive Suites (12m²/desk)' | 'Medical / Clinic' | 'Co-Working Hybrid'
  >('Executive Suites (12m²/desk)');
  const [officeDeskCapacity, setOfficeDeskCapacity] = useState<number>(80);

  // Site & Location
  const [county, setCounty] = useState('Nairobi');
  const [ward, setWard] = useState('Kilimani');
  const [plotSize, setPlotSize] = useState('0.25 Acre');

  // STEP 2: DRAWINGS STATUS, FINISH TIER & BUILDING SPECS
  const [architecturalStatus, setArchitecturalStatus] = useState<'has_drawings' | 'needs_architect'>('needs_architect');
  const [drawingRefNote, setDrawingRefNote] = useState('');
  const [finishLevel, setFinishLevel] = useState<FinishLevel>('standard');
  const [showerSpec, setShowerSpec] = useState('Instant / Solar Dual Water System');
  const [parkingSpec, setParkingSpec] = useState('Ground + Covered Bays');
  const [lightingSpec, setLightingSpec] = useState('Recessed LED & Daylight Optimization');
  const [doorSpec, setDoorSpec] = useState('Solid Timber Entrance + Flush Interior');
  const [gateSpec, setGateSpec] = useState('Automated Sliding Gate & Intercom');

  const [includeSolarPv, setIncludeSolarPv] = useState(true);
  const [includeBorehole, setIncludeBorehole] = useState(false);
  const [includeRainwaterTank, setIncludeRainwaterTank] = useState(true);
  const [includeBackupGenerator, setIncludeBackupGenerator] = useState(false);

  // STEP 3: PRACTICAL SCOPE NOTES & DELIVERY TIMELINE
  const [targetMonths, setTargetMonths] = useState<number>(floorLevels > 4 ? 18 : 10);
  const [notesList, setNotesList] = useState<string[]>([
    'Prioritize natural cross-ventilation and daylight across living rooms and bedrooms.',
    'Separate wet-area plumbing ducts for straightforward maintenance access.',
  ]);
  const [newNoteText, setNewNoteText] = useState('');

  // STEP 4: PAYMENT SCHEDULE (PAYSTACK STAGED MILESTONES OR DIRECT SUPPLY)
  const [paymentMode, setPaymentMode] = useState<PaymentScheduleMode>('direct_milestone');
  const [mobilizationPct, setMobilizationPct] = useState<number>(10);
  const [retentionPct, setRetentionPct] = useState<number>(5);
  const [submitting, setSubmitting] = useState(false);

  // Calculations for Apartment Floor Groups
  const addFloorGroup = () => {
    const lastTo = floorLayouts.length > 0 ? floorLayouts[floorLayouts.length - 1].toFloor : 0;
    const nextFloor = Math.min(Math.max(1, lastTo + 1), Math.max(1, floorLevels));
    setFloorLayouts((prev) => [
      ...prev,
      {
        id: `fg-${Date.now()}`,
        label: `Floor ${nextFloor} Custom Mix`,
        fromFloor: nextFloor,
        toFloor: Math.max(nextFloor, floorLevels),
        units: { bedsitters: 0, oneBed: 2, twoBed: 2, threeBed: 0, penthouses: 0, retailOrOfficeSqm: 0 },
      },
    ]);
  };

  const removeFloorGroup = (id: string) => {
    if (floorLayouts.length <= 1) return;
    setFloorLayouts((prev) => prev.filter((fg) => fg.id !== id));
  };

  const updateFloorGroup = (id: string, patch: Partial<FloorLayoutGroup>) => {
    setFloorLayouts((prev) => prev.map((fg) => (fg.id === id ? { ...fg, ...patch } : fg)));
  };

  const updateFloorUnitCount = (
    groupId: string,
    key: keyof FloorLayoutGroup['units'],
    value: number
  ) => {
    setFloorLayouts((prev) =>
      prev.map((fg) =>
        fg.id === groupId
          ? { ...fg, units: { ...fg.units, [key]: Math.max(0, value) } }
          : fg
      )
    );
  };

  const updateRoomSpec = (id: string, field: 'count' | 'sqmEach', val: number) => {
    setRoomSpecs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: Math.max(0, val) } : r))
    );
  };

  // Compute Built-up Area dynamically
  const apartmentSummary = floorLayouts.reduce(
    (acc, grp) => {
      const span = Math.max(1, grp.toFloor - grp.fromFloor + 1);
      const unitsPerFloor =
        grp.units.bedsitters +
        grp.units.oneBed +
        grp.units.twoBed +
        grp.units.threeBed +
        grp.units.penthouses;
      const netAreaPerFloor =
        grp.units.bedsitters * unitSizesSqm.bedsitters +
        grp.units.oneBed * unitSizesSqm.oneBed +
        grp.units.twoBed * unitSizesSqm.twoBed +
        grp.units.threeBed * unitSizesSqm.threeBed +
        grp.units.penthouses * unitSizesSqm.penthouses +
        grp.units.retailOrOfficeSqm;
      return {
        totalUnits: acc.totalUnits + unitsPerFloor * span,
        netAreaSqm: acc.netAreaSqm + netAreaPerFloor * span,
        coveredFloors: Math.max(acc.coveredFloors, grp.toFloor),
      };
    },
    { totalUnits: 0, netAreaSqm: 0, coveredFloors: 0 }
  );

  const bespokeRoomAreaSqm = roomSpecs.reduce((sum, r) => sum + r.count * r.sqmEach, 0);
  const bespokeGrossSqm = Math.round(bespokeRoomAreaSqm * (floorLevels > 1 ? 1.15 : 1.08));

  const commercialPerDesk =
    officeSpacingType === 'Open-Plan (8m²/desk)'
      ? 8
      : officeSpacingType === 'Executive Suites (12m²/desk)'
      ? 12
      : 14;
  const commercialGrossSqm = Math.round(officeDeskCapacity * commercialPerDesk * 1.2);

  // Circulation factor (corridors, stairs, elevator shafts for multi-storey)
  const circulationFactor = floorLevels > 4 ? 1.18 : floorLevels > 1 ? 1.12 : 1.05;
  const basementSqm = includeBasement ? Math.round((mainCategory === 'residential-apartments' ? apartmentSummary.netAreaSqm / Math.max(1, floorLevels) : bespokeGrossSqm / Math.max(1, floorLevels))) : 0;

  const computedBuiltUpSqm =
    mainCategory === 'residential-apartments'
      ? Math.round(apartmentSummary.netAreaSqm * circulationFactor) + basementSqm
      : mainCategory === 'commercial-office'
      ? commercialGrossSqm + basementSqm
      : bespokeGrossSqm + basementSqm;

  const calculateBudgetEstimate = () => {
    let ratePerSqm = 56000;
    if (finishLevel === 'basic') ratePerSqm = 44000;
    if (finishLevel === 'premium') ratePerSqm = 74000;
    if (finishLevel === 'luxury') ratePerSqm = 95000;

    // Height & structural complexity multiplier for taller buildings
    const heightMultiplier =
      floorLevels >= 12 ? 1.18 : floorLevels >= 5 ? 1.09 : 1.0;

    let base = computedBuiltUpSqm * ratePerSqm * heightMultiplier;
    if (floorLevels >= 5) base += 4500000; // passenger lift & fire escape allowance
    if (includeSolarPv) base += 1250000;
    if (includeBorehole) base += 1850000;
    if (includeRainwaterTank) base += 420000;
    if (includeBackupGenerator) base += 950000;

    return Math.round(base);
  };

  const currentBudgetKes = calculateBudgetEstimate();

  // Dynamic milestone tranches
  const stageAllocationPct = Math.max(10, 100 - mobilizationPct - retentionPct);
  const paymentTranches = [
    ...(mobilizationPct > 0
      ? [
          {
            label: 'Site Mobilization & Preliminaries',
            pct: mobilizationPct,
            amountKes: Math.round((currentBudgetKes * mobilizationPct) / 100),
            trigger: 'Contract signature & site handover',
          },
        ]
      : []),
    {
      label: 'Substructure & Foundations',
      pct: Math.round(stageAllocationPct * 0.24),
      amountKes: Math.round((currentBudgetKes * (stageAllocationPct * 0.24)) / 100),
      trigger: 'Excavation, blinding & foundation concrete verified',
    },
    {
      label: `Superstructure & Floor Slabs (${floorLevels} ${floorLevels === 1 ? 'Level' : 'Levels'})`,
      pct: Math.round(stageAllocationPct * 0.36),
      amountKes: Math.round((currentBudgetKes * (stageAllocationPct * 0.36)) / 100),
      trigger: 'Paid proportionally per floor slab & masonry stage',
    },
    {
      label: 'Roofing, MEP Rough-In & Finishes',
      pct: Math.round(stageAllocationPct * 0.4),
      amountKes: Math.round((currentBudgetKes * (stageAllocationPct * 0.4)) / 100),
      trigger: 'Roof watertight, wiring/plumbing & final finishes checked',
    },
    ...(retentionPct > 0
      ? [
          {
            label: 'Defects Liability Retention Holdback',
            pct: retentionPct,
            amountKes: Math.round((currentBudgetKes * retentionPct) / 100),
            trigger: 'Released 90–180 days post-handover after snag clearance',
          },
        ]
      : []),
  ];

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    setNotesList((prev) => [...prev, newNoteText.trim()]);
    setNewNoteText('');
  };

  const handleCompleteWizard = async () => {
    setSubmitting(true);
    try {
      const titleName =
        mainCategory === 'residential-bespoke'
          ? `${ward} ${floorLevels}-Storey ${bespokeSubtype}`
          : mainCategory === 'residential-apartments'
          ? `${ward} ${floorLevels}-Storey Apartments (${apartmentSummary.totalUnits} Units)`
          : `${ward} ${floorLevels}-Storey Commercial Block`;

      const newProj = await api.createProject({
        title: titleName,
        buildingType: (mainCategory === 'residential-bespoke'
          ? 'Mansion or villa'
          : mainCategory === 'residential-apartments'
          ? 'Apartment block'
          : 'Office') as BuildingType,
        worksType: 'New build',
        county,
        ward,
        plotSize,
        sizeSqm: computedBuiltUpSqm,
        floors: floorLevels,
        floorLayouts: mainCategory === 'residential-apartments' ? floorLayouts : undefined,
        roomSpecs: mainCategory === 'residential-bespoke' ? roomSpecs : undefined,
        paymentMode,
        architecturalStatus,
        finishLevel,
        budgetBaselineMinor: currentBudgetKes * 100,
        durationWeeks: targetMonths * 4,
      });

      confetti({ particleCount: 60, spread: 65 });
      navigate(`/app/projects/${newProj.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="Project Build & Scope Configurator"
        title="Configure your floors, rooms & budget"
        subtitle="Define any number of storeys, vary apartment unit mixes across floors, set individual room sizes, and generate a structured payment schedule."
        imageSrc={APP_IMAGES.heroWorkspaceTower}
        imageAlt="Multi-storey construction tower under active structural framing"
        metrics={[
          {
            label: 'Total Floor Area',
            value: `${computedBuiltUpSqm.toLocaleString()} m²`,
            hint: `${floorLevels} ${floorLevels === 1 ? 'Storey' : 'Storeys'}${includeBasement ? ' + Basement' : ''}`,
          },
          {
            label: 'Live Budget Estimate',
            value: api.formatMoney(currentBudgetKes * 100, currency),
            hint: `${county} · ${finishLevel.toUpperCase()} tier`,
            accent: 'orange',
          },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
        {/* 4-Step Progress Bar */}
        <div className="glass-panel-light p-3.5 rounded-2xl shadow-xs">
          <div className="grid grid-cols-4 gap-2">
            {[
              { num: 1, label: 'Floors & Rooms' },
              { num: 2, label: 'Drawings & Specs' },
              { num: 3, label: 'Notes & Timeline' },
              { num: 4, label: 'BoQ & Payments' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex items-center justify-center sm:justify-start gap-2.5 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                  step === s.num
                    ? 'bg-[#121417] text-white'
                    : step > s.num
                    ? 'bg-[#F7F7F5] text-[#111827]'
                    : 'text-[#6B7280] hover:bg-[#F7F7F5]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                    step === s.num
                      ? 'bg-[#EA580C] text-white'
                      : step > s.num
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#E5E7EB] text-[#4B5563]'
                  }`}
                >
                  {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                </span>
                <span className="text-xs font-semibold hidden sm:inline truncate">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================
            STEP 1: STRUCTURE, UNLIMITED FLOORS, PER-FLOOR & ROOM SIZES
           ======================================================== */}
        {step === 1 && (
          <div className="glass-panel-light rounded-3xl p-6 sm:p-8 border border-white/60 space-y-6 shadow-xs">
            <div>
              <span className="text-xs font-mono font-semibold text-[#EA580C] uppercase">
                Step 1 of 4
              </span>
              <h2 className="font-display font-bold text-xl text-[#111827] mt-0.5">
                Building Typology, Storeys &amp; Room Dimensions
              </h2>
            </div>

            {/* Primary Typology Selector with Hover Tilt */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TiltCard tiltMaxAngle={4} scaleHover={1.02} className="h-full">
                <button
                  type="button"
                  onClick={() => setMainCategory('residential-bespoke')}
                  className={`w-full h-full p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    mainCategory === 'residential-bespoke'
                      ? 'bg-[#121417] text-white border-[#121417] shadow-sm'
                      : 'glass-card border-white/60 text-[#111827] hover:border-[#EA580C]'
                  }`}
                >
                  <div>
                    <Home className="w-5 h-5 mb-2 text-[#EA580C]" />
                    <div className="font-bold text-sm">Single Home / Villa</div>
                    <p className={`text-[11px] mt-1 ${mainCategory === 'residential-bespoke' ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      Configure room counts &amp; individual room sqm sizes
                    </p>
                  </div>
                  <span className={`text-[10px] font-mono font-semibold mt-3 ${mainCategory === 'residential-bespoke' ? 'text-[#EA580C]' : 'text-gray-400'}`}>
                    Bespoke Residential
                  </span>
                </button>
              </TiltCard>

              <TiltCard tiltMaxAngle={4} scaleHover={1.02} className="h-full">
                <button
                  type="button"
                  onClick={() => setMainCategory('residential-apartments')}
                  className={`w-full h-full p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    mainCategory === 'residential-apartments'
                      ? 'bg-[#121417] text-white border-[#121417] shadow-sm'
                      : 'glass-card border-white/60 text-[#111827] hover:border-[#EA580C]'
                  }`}
                >
                  <div>
                    <Building2 className="w-5 h-5 mb-2 text-[#EA580C]" />
                    <div className="font-bold text-sm">Apartments / Mixed-Use</div>
                    <p className={`text-[11px] mt-1 ${mainCategory === 'residential-apartments' ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      Unlimited storeys with per-floor unit mixes &amp; unit sizes
                    </p>
                  </div>
                  <span className={`text-[10px] font-mono font-semibold mt-3 ${mainCategory === 'residential-apartments' ? 'text-[#EA580C]' : 'text-gray-400'}`}>
                    Investment Block
                  </span>
                </button>
              </TiltCard>

              <TiltCard tiltMaxAngle={4} scaleHover={1.02} className="h-full">
                <button
                  type="button"
                  onClick={() => setMainCategory('commercial-office')}
                  className={`w-full h-full p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    mainCategory === 'commercial-office'
                      ? 'bg-[#121417] text-white border-[#121417] shadow-sm'
                      : 'glass-card border-white/60 text-[#111827] hover:border-[#EA580C]'
                  }`}
                >
                  <div>
                    <Briefcase className="w-5 h-5 mb-2 text-[#EA580C]" />
                    <div className="font-bold text-sm">Commercial &amp; Office</div>
                    <p className={`text-[11px] mt-1 ${mainCategory === 'commercial-office' ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      Multi-floor office plates, workstation spacing &amp; retail
                    </p>
                  </div>
                  <span className={`text-[10px] font-mono font-semibold mt-3 ${mainCategory === 'commercial-office' ? 'text-[#EA580C]' : 'text-gray-400'}`}>
                    Workplace / Retail
                  </span>
                </button>
              </TiltCard>
            </div>

            {/* Arbitrary Number of Floors Configurator */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label className="text-xs font-bold text-[#111827] block">
                    Total Above-Ground Storeys / Floors (Any Height)
                  </label>
                  <p className="text-[11px] text-[#4B5563]">
                    Enter any floor count — single level, 4-storey walk-up, 12-storey apartment, or 25+ storey tower.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFloorLevels((f) => Math.max(1, f - 1))}
                    className="w-9 h-9 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                    aria-label="Decrease floors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={floorLevels}
                    onChange={(e) => setFloorLevels(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 h-9 text-center font-mono font-bold text-sm bg-white rounded-lg border border-[#E5E7EB] focus:outline-[#EA580C]"
                  />
                  <button
                    type="button"
                    onClick={() => setFloorLevels((f) => f + 1)}
                    className="w-9 h-9 rounded-lg bg-[#121417] text-white hover:bg-[#EA580C] flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Increase floors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E7EB]">
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 4, 8, 12, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setFloorLevels(preset)}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                        floorLevels === preset
                          ? 'bg-[#EA580C] text-white border-[#EA580C]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:text-[#111827]'
                      }`}
                    >
                      {preset} {preset === 1 ? 'Floor' : 'Floors'}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeBasement}
                    onChange={(e) => setIncludeBasement(e.target.checked)}
                    className="accent-[#EA580C] w-4 h-4"
                  />
                  <span>Include Basement Parking Level</span>
                </label>
              </div>

              {floorLevels >= 5 && (
                <div className="text-[11px] text-[#4B5563] bg-white px-3 py-2 rounded-lg border border-[#E5E7EB] flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                  <span>
                    Buildings with 5+ storeys require passenger lift shafts, pressurized fire escape stairs, and reinforced frame sizing (automatically included in estimate).
                  </span>
                </div>
              )}
            </div>

            {/* MODE A: BESPOKE RESIDENTIAL + GRANULAR ROOM SIZE BUILDER */}
            {mainCategory === 'residential-bespoke' && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  {(['Villa', 'Bungalow', 'Maisonette', 'Duplex', 'Penthouse'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setBespokeSubtype(type)}
                      className={`py-2 px-3.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        bespokeSubtype === type
                          ? 'bg-[#121417] text-white border-[#121417]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:text-[#111827]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#111827]">
                        Room-by-Room Count & Size Breakdown
                      </h3>
                      <p className="text-[11px] text-[#4B5563]">
                        Adjust how many of each room you want and customize individual room area (m²).
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#EA580C]">
                      Gross Built Area: {bespokeGrossSqm.toLocaleString()} m²
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {roomSpecs.map((room) => (
                      <div
                        key={room.id}
                        className="bg-white p-3.5 rounded-xl border border-[#E5E7EB] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-xs text-[#111827] truncate">
                            {room.label}
                          </div>
                          <div className="text-[11px] font-mono text-[#6B7280] mt-0.5">
                            Subtotal: {room.count * room.sqmEach} m²
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-center">
                            <span className="block text-[9px] uppercase text-[#6B7280]">Qty</span>
                            <input
                              type="number"
                              min={0}
                              max={20}
                              value={room.count}
                              onChange={(e) => updateRoomSpec(room.id, 'count', Number(e.target.value))}
                              className="w-12 py-1 text-center font-mono text-xs font-bold border border-[#E5E7EB] rounded"
                            />
                          </div>
                          <div className="text-center">
                            <span className="block text-[9px] uppercase text-[#6B7280]">m² each</span>
                            <input
                              type="number"
                              min={3}
                              max={120}
                              value={room.sqmEach}
                              onChange={(e) => updateRoomSpec(room.id, 'sqmEach', Number(e.target.value))}
                              className="w-14 py-1 text-center font-mono text-xs font-bold border border-[#E5E7EB] rounded"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* MODE B: MULTI-FLOOR PER-FLOOR APARTMENT / MIXED-USE CONFIGURATOR */}
            {mainCategory === 'residential-apartments' && (
              <div className="space-y-4">
                {/* Unit Type Floor Area Benchmarks */}
                <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-xs text-[#111827]">
                        Target Unit Sizes (m² per unit archetype)
                      </h3>
                      <p className="text-[11px] text-[#4B5563]">
                        Customize typical sizes — Kenya standards: Studio 20–35m², 1-Bed 40–60m², 2-Bed 70–105m², 3-Bed 110–150m².
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#EA580C]">
                      {apartmentSummary.totalUnits} Total Units · {computedBuiltUpSqm.toLocaleString()} m²
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(
                      [
                        { key: 'bedsitters', label: 'Bedsitter (m²)' },
                        { key: 'oneBed', label: '1-Bedroom (m²)' },
                        { key: 'twoBed', label: '2-Bedroom (m²)' },
                        { key: 'threeBed', label: '3-Bedroom (m²)' },
                        { key: 'penthouses', label: 'Penthouse (m²)' },
                      ] as const
                    ).map((u) => (
                      <div key={u.key} className="bg-white p-2.5 rounded-lg border border-[#E5E7EB]">
                        <label className="text-[10px] font-semibold text-[#4B5563] block mb-1">
                          {u.label}
                        </label>
                        <input
                          type="number"
                          min={16}
                          max={400}
                          value={unitSizesSqm[u.key]}
                          onChange={(e) =>
                            setUnitSizesSqm((prev) => ({
                              ...prev,
                              [u.key]: Math.max(16, Number(e.target.value) || 16),
                            }))
                          }
                          className="w-full text-xs font-mono font-bold px-2 py-1 rounded border border-[#E5E7EB]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Per-Floor Mix Groups */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#111827]">
                        Per-Floor Unit Configuration
                      </h3>
                      <p className="text-[11px] text-[#4B5563]">
                        Different floors can hold different house types (e.g., 1-Bed on Floor 1, 3-Bed on Floors 2–5).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addFloorGroup}
                      className="px-3 py-1.5 rounded-lg bg-[#121417] hover:bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Floor Mix</span>
                    </button>
                  </div>

                  {floorLayouts.map((grp) => (
                    <div
                      key={grp.id}
                      className="p-4 rounded-xl border border-[#E5E7EB] bg-white space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
                        <input
                          type="text"
                          value={grp.label}
                          onChange={(e) => updateFloorGroup(grp.id, { label: e.target.value })}
                          className="font-bold text-xs text-[#111827] bg-[#F7F7F5] px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] flex-1"
                        />

                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-[#4B5563]">Floors:</span>
                          <input
                            type="number"
                            min={1}
                            max={floorLevels}
                            value={grp.fromFloor}
                            onChange={(e) =>
                              updateFloorGroup(grp.id, {
                                fromFloor: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="w-14 px-2 py-1 text-center font-mono font-bold border border-[#E5E7EB] rounded"
                          />
                          <span>to</span>
                          <input
                            type="number"
                            min={grp.fromFloor}
                            max={floorLevels}
                            value={grp.toFloor}
                            onChange={(e) =>
                              updateFloorGroup(grp.id, {
                                toFloor: Math.max(grp.fromFloor, Number(e.target.value) || grp.fromFloor),
                              })
                            }
                            className="w-14 px-2 py-1 text-center font-mono font-bold border border-[#E5E7EB] rounded"
                          />
                          {floorLayouts.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeFloorGroup(grp.id)}
                              className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded cursor-pointer"
                              title="Remove floor group"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                        {(
                          [
                            { key: 'bedsitters', label: 'Bedsitters / flr' },
                            { key: 'oneBed', label: '1-Bed / flr' },
                            { key: 'twoBed', label: '2-Bed / flr' },
                            { key: 'threeBed', label: '3-Bed / flr' },
                            { key: 'penthouses', label: 'Penthouse / flr' },
                            { key: 'retailOrOfficeSqm', label: 'Retail m² / flr' },
                          ] as const
                        ).map((field) => (
                          <div key={field.key} className="bg-[#F7F7F5] p-2 rounded-lg border border-[#E5E7EB]">
                            <label className="block text-[10px] font-medium text-[#4B5563] mb-1">
                              {field.label}
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={grp.units[field.key]}
                              onChange={(e) =>
                                updateFloorUnitCount(grp.id, field.key, Number(e.target.value) || 0)
                              }
                              className="w-full bg-white px-2 py-1 rounded border border-[#E5E7EB] font-mono font-bold text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODE C: COMMERCIAL & OFFICE */}
            {mainCategory === 'commercial-office' && (
              <div className="p-5 bg-[#F7F7F5] rounded-xl border border-[#E5E7EB] space-y-4">
                <label className="text-xs font-bold text-[#111827] block">
                  Floorplate Workspace & Suite Standard:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      'Open-Plan (8m²/desk)',
                      'Executive Suites (12m²/desk)',
                      'Medical / Clinic',
                      'Co-Working Hybrid',
                    ] as const
                  ).map((spacing) => (
                    <button
                      key={spacing}
                      type="button"
                      onClick={() => setOfficeSpacingType(spacing)}
                      className={`p-3 rounded-lg text-xs font-semibold text-left border cursor-pointer transition-colors ${
                        officeSpacingType === spacing
                          ? 'bg-[#121417] text-white border-[#121417]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                      }`}
                    >
                      {spacing}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-medium text-[#111827]">
                    Total Workstation / Suite Capacity across {floorLevels} Floors:
                  </span>
                  <input
                    type="number"
                    min={5}
                    value={officeDeskCapacity}
                    onChange={(e) => setOfficeDeskCapacity(Math.max(5, Number(e.target.value) || 5))}
                    className="w-24 text-xs font-mono font-bold p-2 bg-white rounded-lg border border-[#E5E7EB] text-center"
                  />
                </div>
              </div>
            )}

            {/* Site Location */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E5E7EB]">
              <div>
                <label className="text-xs font-semibold text-[#111827] block mb-1">County</label>
                <select
                  value={county}
                  onChange={(e) => setCounty(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option value="Nairobi">Nairobi</option>
                  <option value="Mombasa">Mombasa</option>
                  <option value="Kisumu">Kisumu</option>
                  <option value="Nakuru">Nakuru</option>
                  <option value="Kiambu">Kiambu</option>
                  <option value="Uasin Gishu (Eldoret)">Uasin Gishu (Eldoret)</option>
                  <option value="Machakos">Machakos</option>
                  <option value="Kilifi">Kilifi</option>
                  <option value="Kajiado">Kajiado</option>
                  <option value="Meru">Meru</option>
                  <option value="Kakamega">Kakamega</option>
                  <option value="Kisii">Kisii</option>
                  <option value="Nyeri">Nyeri</option>
                  <option value="Murang'a">Murang'a</option>
                  <option value="Embu">Embu</option>
                  <option value="Garissa">Garissa</option>
                  <option value="Bungoma">Bungoma</option>
                  <option value="Busia">Busia</option>
                  <option value="Siaya">Siaya</option>
                  <option value="Homa Bay">Homa Bay</option>
                  <option value="Migori">Migori</option>
                  <option value="Kericho">Kericho</option>
                  <option value="Bomet">Bomet</option>
                  <option value="Narok">Narok</option>
                  <option value="Laikipia">Laikipia</option>
                  <option value="Nyandarua">Nyandarua</option>
                  <option value="Kirinyaga">Kirinyaga</option>
                  <option value="Kitui">Kitui</option>
                  <option value="Makueni">Makueni</option>
                  <option value="Taita Taveta">Taita Taveta</option>
                  <option value="Kwale">Kwale</option>
                  <option value="Lamu">Lamu</option>
                  <option value="Tana River">Tana River</option>
                  <option value="Isiolo">Isiolo</option>
                  <option value="Marsabit">Marsabit</option>
                  <option value="Mandera">Mandera</option>
                  <option value="Wajir">Wajir</option>
                  <option value="Turkana">Turkana</option>
                  <option value="West Pokot">West Pokot</option>
                  <option value="Samburu">Samburu</option>
                  <option value="Trans Nzoia">Trans Nzoia</option>
                  <option value="Nandi">Nandi</option>
                  <option value="Baringo">Baringo</option>
                  <option value="Elgeyo Marakwet">Elgeyo Marakwet</option>
                  <option value="Vihiga">Vihiga</option>
                  <option value="Nyamira">Nyamira</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#111827] block mb-1">Ward / Neighborhood</label>
                <input
                  type="text"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#111827] block mb-1">Plot Size</label>
                <select
                  value={plotSize}
                  onChange={(e) => setPlotSize(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option value="50x100 (0.125 Acre)">50x100 (0.125 Acre)</option>
                  <option value="0.25 Acre">0.25 Acre</option>
                  <option value="0.50 Acre">0.50 Acre</option>
                  <option value="1.00 Acre">1.00 Acre</option>
                  <option value="2.00+ Acres">2.00+ Acres</option>
                </select>
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>Continue to Drawings & Specifications</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            STEP 2: ARCHITECTURAL DRAWINGS STATUS, FINISH TIER & SPECS
           ======================================================== */}
        {step === 2 && (
          <div className="glass-panel-light rounded-3xl p-6 sm:p-8 border border-white/60 space-y-6 shadow-xs">
            <div>
              <span className="text-xs font-mono font-semibold text-[#EA580C] uppercase">
                Step 2 of 4
              </span>
              <h2 className="font-display font-bold text-xl text-[#111827] mt-0.5">
                Architectural Drawings, Finishes &amp; Site Systems
              </h2>
            </div>

            {/* Architectural Plan Status */}
            <div className="p-5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-4">
              <div>
                <h3 className="font-bold text-sm text-[#111827] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#EA580C]" />
                  <span>Architectural & Structural Plans</span>
                </h3>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Official designs should always be prepared and stamped by a licensed architect and structural engineer rather than automated mockups.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setArchitecturalStatus('has_drawings')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    architecturalStatus === 'has_drawings'
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-white text-[#111827] border-[#E5E7EB]'
                  }`}
                >
                  <div className="font-bold text-xs">I already have architectural drawings</div>
                  <p className="text-[11px] opacity-75 mt-1">
                    Attach plan reference or upload to your project workspace for costing and contractor bids.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setArchitecturalStatus('needs_architect')}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
                    architecturalStatus === 'needs_architect'
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-white text-[#111827] border-[#E5E7EB]'
                  }`}
                >
                  <div className="font-bold text-xs">Connect me with a licensed Architect</div>
                  <p className="text-[11px] opacity-75 mt-1">
                    Use this room &amp; floor brief to hire a verified architect on BuildGrid Marketplace with clear deliverables.
                  </p>
                </button>
              </div>

              {architecturalStatus === 'has_drawings' ? (
                <input
                  type="text"
                  placeholder="Optional: Drawing file reference or architect name (e.g., Arch. Kamau Sheet A-01)"
                  value={drawingRefNote}
                  onChange={(e) => setDrawingRefNote(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                />
              ) : (
                <div className="text-xs text-[#4B5563] flex items-center justify-between bg-white p-3 rounded-lg border border-[#E5E7EB]">
                  <span>Want to browse registered architects right now?</span>
                  <Link
                    to="/marketplace?tab=freelancers"
                    className="font-semibold text-[#EA580C] hover:underline flex items-center gap-1"
                  >
                    <span>View Architect Gigs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Finish Tier */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#111827] block">
                Overall Finish & Material Grade
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    { id: 'basic', title: 'Economy', desc: 'Ceramic tiles, standard steel casements' },
                    { id: 'standard', title: 'Standard', desc: 'Porcelain tiles, granite counters, UPVC' },
                    { id: 'premium', title: 'Premium', desc: 'Large porcelain, aluminum sliders, solar' },
                    { id: 'luxury', title: 'Luxury', desc: 'Natural stone, hardwood doors, full automation' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setFinishLevel(tier.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      finishLevel === tier.id
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F7F7F5] text-[#111827] border-[#E5E7EB]'
                    }`}
                  >
                    <div className="font-bold text-xs">{tier.title}</div>
                    <p className="text-[11px] opacity-75 mt-1">{tier.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Building Systems */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                  <Bath className="w-4 h-4 text-[#EA580C]" /> Bathrooms & Hot Water
                </label>
                <select
                  value={showerSpec}
                  onChange={(e) => setShowerSpec(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option>Instant Electric Showers</option>
                  <option>Instant / Solar Dual Water System</option>
                  <option>Central Solar Pressurized Mixers</option>
                  <option>Soaking Tubs & Concealed Rain Showers</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                  <Car className="w-4 h-4 text-[#EA580C]" /> Parking & Driveway
                </label>
                <select
                  value={parkingSpec}
                  onChange={(e) => setParkingSpec(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option>Open Cabro Parking Bays</option>
                  <option>Ground + Covered Bays</option>
                  <option>Multi-Level Basement Parking</option>
                  <option>Dedicated Private Garage</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                  <DoorOpen className="w-4 h-4 text-[#EA580C]" /> Doors & Windows
                </label>
                <select
                  value={doorSpec}
                  onChange={(e) => setDoorSpec(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option>Steel Casement & Flush Doors</option>
                  <option>Solid Timber Entrance + Flush Interior</option>
                  <option>UPVC / Aluminum Thermal Glazing</option>
                  <option>Hardwood Mahogany & Double-Glazed Sliders</option>
                </select>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#111827]">
                  <Fence className="w-4 h-4 text-[#EA580C]" /> Boundary & Security Gate
                </label>
                <select
                  value={gateSpec}
                  onChange={(e) => setGateSpec(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                >
                  <option>Masonry Perimeter Wall + Manual Gate</option>
                  <option>Automated Sliding Gate & Intercom</option>
                  <option>Biometric Access + Electric Fence</option>
                </select>
              </div>
            </div>

            {/* Site Utilities */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  checked: includeSolarPv,
                  toggle: setIncludeSolarPv,
                  title: 'Solar PV + Inverter',
                  price: '+KES 1.25M',
                },
                {
                  checked: includeBorehole,
                  toggle: setIncludeBorehole,
                  title: 'Borehole + Filtration',
                  price: '+KES 1.85M',
                },
                {
                  checked: includeRainwaterTank,
                  toggle: setIncludeRainwaterTank,
                  title: 'Rainwater Storage Tank',
                  price: '+KES 420K',
                },
                {
                  checked: includeBackupGenerator,
                  toggle: setIncludeBackupGenerator,
                  title: 'Standby Generator',
                  price: '+KES 950K',
                },
              ].map((util) => (
                <label
                  key={util.title}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] cursor-pointer text-xs"
                >
                  <input
                    type="checkbox"
                    checked={util.checked}
                    onChange={(e) => util.toggle(e.target.checked)}
                    className="accent-[#EA580C] w-4 h-4"
                  />
                  <div>
                    <span className="font-semibold text-[#111827] block">{util.title}</span>
                    <span className="text-[10px] font-mono text-[#6B7280]">{util.price}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>Continue to Notes & Timeline</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            STEP 3: SCOPE NOTES & TARGET TIMELINE
           ======================================================== */}
        {step === 3 && (
          <div className="glass-panel-light rounded-3xl p-6 sm:p-8 border border-white/60 space-y-6 shadow-xs">
            <div>
              <span className="text-xs font-mono font-semibold text-[#EA580C] uppercase">
                Step 3 of 4
              </span>
              <h2 className="font-display font-bold text-xl text-[#111827] mt-0.5">
                Build Timeline &amp; Special Instructions
              </h2>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-bold text-xs text-[#111827]">
                  Target Construction Duration (Months)
                </div>
                <p className="text-[11px] text-[#4B5563]">
                  Typical Kenyan duration: 8–12 months for 1–2 storeys; 14–24+ months for multi-storey blocks.
                </p>
              </div>
              <input
                type="number"
                min={3}
                max={48}
                value={targetMonths}
                onChange={(e) => setTargetMonths(Math.max(3, Number(e.target.value) || 6))}
                className="w-24 text-center font-mono font-bold text-sm p-2 rounded-lg border border-[#E5E7EB] bg-white"
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-[#111827] block">
                Site & Specification Notes for Your Architect / Contractor
              </label>

              <div className="space-y-2">
                {notesList.map((note, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex items-center justify-between gap-3 text-xs text-[#111827]"
                  >
                    <span>{note}</span>
                    <button
                      type="button"
                      onClick={() => setNotesList((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add an instruction (e.g., basement pump drainage, rooftop solar water tank)..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddNote())}
                  className="flex-1 text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="px-4 py-2 bg-[#121417] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Add Note
                </button>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>Review Cost & Payment Schedule</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            STEP 4: BOQ SUMMARY & DIRECT PAYMENT SCHEDULE
           ======================================================== */}
        {step === 4 && (
          <div className="glass-panel-light rounded-3xl p-6 sm:p-8 border border-white/60 space-y-6 shadow-xs">
            <div>
              <span className="text-xs font-mono font-semibold text-[#EA580C] uppercase">
                Step 4 of 4
              </span>
              <h2 className="font-display font-bold text-xl text-[#111827] mt-0.5">
                Budget Breakdown &amp; Payment Schedule
              </h2>
            </div>

            {/* Project Scope Summary Strip */}
            <div className="bg-[#121417] text-white rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-xl border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-arch-grid opacity-20 pointer-events-none" />
              <div className="relative z-10">
                <span className="text-[11px] font-mono text-[#EA580C] uppercase block">
                  Estimated Construction Budget
                </span>
                <div className="font-display font-bold text-3xl text-white mt-1 tabular-nums">
                  {api.formatMoney(currentBudgetKes * 100, currency)}
                </div>
                <span className="text-xs text-[#9CA3AF]">
                  Plus 10% recommended contingency reserve
                </span>
              </div>

              <div className="relative z-10 text-xs space-y-1.5 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Location:</span>
                  <span className="font-semibold">
                    {ward}, {county} ({plotSize})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Height:</span>
                  <span className="font-semibold">
                    {floorLevels} {floorLevels === 1 ? 'Floor' : 'Storeys'}
                    {includeBasement ? ' + Basement' : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Built-Up Area:</span>
                  <span className="font-mono font-semibold">
                    {computedBuiltUpSqm.toLocaleString()} m²
                  </span>
                </div>
              </div>

              <div className="relative z-10 text-xs space-y-1.5 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Finish Grade:</span>
                  <span className="capitalize font-semibold">{finishLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Drawings:</span>
                  <span className="font-semibold">
                    {architecturalStatus === 'has_drawings' ? 'Drawings Ready' : 'Need Architect'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9CA3AF]">Target Timeline:</span>
                  <span className="font-mono font-semibold">{targetMonths} Months</span>
                </div>
              </div>
            </div>

            {/* Direct Payment Method Configuration */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#111827] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#EA580C]" />
                    <span>Construction Payment Structure</span>
                  </h3>
                  <p className="text-xs text-[#4B5563]">
                    Choose how payments are staged between you and your contractor or suppliers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <TiltCard tiltMaxAngle={4} scaleHover={1.02} className="h-full">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('direct_milestone')}
                    className={`w-full h-full p-5 rounded-2xl border text-left cursor-pointer transition-colors shadow-xs ${
                      paymentMode === 'direct_milestone'
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'glass-card text-[#111827] border-white/60 hover:border-[#EA580C]'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-between">
                      <span>Paystack Stage Milestones (M-Pesa, Card &amp; Bank)</span>
                      <span className={`w-2 h-2 rounded-full ${paymentMode === 'direct_milestone' ? 'bg-[#EA580C]' : 'bg-gray-300'}`} />
                    </div>
                    <p className={`text-[11px] mt-1.5 leading-relaxed ${paymentMode === 'direct_milestone' ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      Release verified Paystack milestone payouts stage-by-stage as foundation, floor slabs, roofing, and finishes pass inspection.
                    </p>
                  </button>
                </TiltCard>

                <TiltCard tiltMaxAngle={4} scaleHover={1.02} className="h-full">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('pay_on_delivery')}
                    className={`w-full h-full p-5 rounded-2xl border text-left cursor-pointer transition-colors shadow-xs ${
                      paymentMode === 'pay_on_delivery'
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'glass-card text-[#111827] border-white/60 hover:border-[#EA580C]'
                    }`}
                  >
                    <div className="font-bold text-xs flex items-center justify-between">
                      <span>Direct Materials + Weekly Crew Payroll</span>
                      <span className={`w-2 h-2 rounded-full ${paymentMode === 'pay_on_delivery' ? 'bg-[#EA580C]' : 'bg-gray-300'}`} />
                    </div>
                    <p className={`text-[11px] mt-1.5 leading-relaxed ${paymentMode === 'pay_on_delivery' ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      Order building materials directly through BuildGrid checkout and pay crew members weekly against verified site check-ins.
                    </p>
                  </button>
                </TiltCard>
              </div>

              {/* Tranche Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] text-xs">
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Mobilization Advance</span>
                    <span className="font-mono">{mobilizationPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={5}
                    value={mobilizationPct}
                    onChange={(e) => setMobilizationPct(Number(e.target.value))}
                    className="w-full accent-[#EA580C]"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span>Post-Handover Retention Holdback</span>
                    <span className="font-mono">{retentionPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={5}
                    value={retentionPct}
                    onChange={(e) => setRetentionPct(Number(e.target.value))}
                    className="w-full accent-[#EA580C]"
                  />
                </div>
              </div>

              {/* Generated Payment Schedule Table */}
              <div className="border border-[#E5E7EB] rounded-xl overflow-hidden">
                <div className="bg-[#F7F7F5] px-4 py-2.5 border-b border-[#E5E7EB] text-xs font-bold text-[#111827] flex justify-between">
                  <span>Proposed Paystack Stage Schedule</span>
                  <span className="font-mono text-[#4B5563]">100% Allocated</span>
                </div>
                <div className="divide-y divide-[#E5E7EB]">
                  {paymentTranches.map((tranche) => (
                    <div
                      key={tranche.label}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#111827]">{tranche.label}</div>
                        <div className="text-[11px] text-[#6B7280]">{tranche.trigger}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono">
                        <span className="text-[#4B5563]">{tranche.pct}%</span>
                        <span className="font-bold text-[#111827] tabular-nums">
                          {api.formatMoney(tranche.amountKes * 100, currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Paystack Stage Settlement & Non-Liability Notice */}
              <div className="rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/5 p-4 flex items-start gap-2.5 text-xs text-[#111827]">
                <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Paystack Milestone Receipts &amp; Planning Notice</span>
                  <p className="text-[11px] text-[#4B5563] mt-0.5 leading-relaxed">
                    All stage payments are processed through Paystack checkout with M-Pesa, card, or bank transfer receipts. Budget totals remain planning guides until confirmed on-site by licensed professionals; BuildGrid acts solely as the technology platform and does not assume construction liability.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleCompleteWizard}
                className="px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{submitting ? 'Creating Project Workspace...' : 'Create Project Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
