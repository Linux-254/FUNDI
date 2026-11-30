/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDGRID MARKETPLACE - Verified Pros, Machinery Rental & Building Materials
 * 2026 Bento UI: single-line search & horizontal pill filters, 4/3/2 paginated grid,
 * strict <=3 data points per card, slide-over progressive disclosure drawers, and Paystack checkout.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MarketplaceEntity } from '../types';
import { api } from '../lib/api';
import { aiClient, AiProMatchResponse } from '../lib/ai';
import {
  Search,
  Star,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Briefcase,
  Package,
  Truck,
  Plus,
  Minus,
  ShoppingCart,
  Calendar,
  Fuel,
  UserCheck,
  Check,
  X,
  Trash2,
  CreditCard,
  Info,
  Sparkles,
  Loader2,
  AlertCircle,
  Lock,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';
import { Pagination } from '../components/common/Pagination';

interface MarketplacePageProps {
  currency: 'KES' | 'USD';
}

interface GigTierSpec {
  name: 'Basic' | 'Standard' | 'Premium';
  priceKes: number;
  deliveryDays: number;
  summary: string;
  deliverables: string[];
}

interface GigListing extends MarketplaceEntity {
  gigCategory:
    | 'Architecture & Design'
    | 'Structural Engineering'
    | 'General Contracting'
    | 'Masonry & Building'
    | 'Cost & QS'
    | 'Roofing & Joinery';
  gigTitle: string;
  reviewCount: number;
  startingPriceKes: number;
  coverPhoto: string;
  tiers: Record<'Basic' | 'Standard' | 'Premium', GigTierSpec>;
}

interface EquipmentItem {
  id: string;
  name: string;
  category:
    | 'Earthmoving'
    | 'Concrete & Mixing'
    | 'Lifting'
    | 'Compaction'
    | 'Access & Scaffolding'
    | 'Haulage';
  dailyRateKes: number;
  weeklyRateKes: number;
  availableCount: number;
  operatorIncluded: boolean;
  fuelPolicy: 'Dry Hire (Client Fuel)' | 'Wet Hire (Fuel Included)';
  locationHub: string;
  specs: string[];
  imageUrl: string;
  minimumRentalDays: number;
}

interface MaterialProduct {
  id: string;
  name: string;
  brand: string;
  category:
    | 'Cement & Binders'
    | 'Reinforcement Steel'
    | 'Stones & Aggregates'
    | 'Timber & Boards'
    | 'Roofing';
  unit: string;
  pricePerUnitKes: number;
  minOrder: number;
  stepSize: number;
  deliveryTimeDays: string;
  sourceHub: string;
  imageUrl: string;
  description: string;
}

interface EquipmentCartEntry {
  item: EquipmentItem;
  days: number;
  startDate: string;
}

const PAGE_SIZE = 8;

export const MarketplacePage: React.FC<MarketplacePageProps> = ({ currency }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const resolvedTab: 'freelancers' | 'machinery' | 'materials' =
    initialTab === 'machinery' || initialTab === 'materials' ? initialTab : 'freelancers';

  const [activeTab, setActiveTab] = useState<'freelancers' | 'machinery' | 'materials'>(resolvedTab);
  const [entities, setEntities] = useState<MarketplaceEntity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedGigCategory, setSelectedGigCategory] = useState<string>('All Services');
  const [selectedMachineryCat, setSelectedMachineryCat] = useState<string>('All Equipment');
  const [selectedMaterialCat, setSelectedMaterialCat] = useState<string>('All Materials');
  const [filtersSheetOpen, setFiltersSheetOpen] = useState(false);
  const [aiBarOpen, setAiBarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // AI Job & Pro Matcher state
  const [aiNeedQuery, setAiNeedQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMatchResult, setAiMatchResult] = useState<AiProMatchResponse | null>(null);

  // Slide-Over Detail Drawers (Progressive Disclosure)
  const [selectedGig, setSelectedGig] = useState<GigListing | null>(null);
  const [selectedTier, setSelectedTier] = useState<'Basic' | 'Standard' | 'Premium'>('Standard');
  const [buyerEmail, setBuyerEmail] = useState('client@buildgrid.africa');
  const [gigPaying, setGigPaying] = useState(false);
  const [gigPayError, setGigPayError] = useState<string | null>(null);
  const [gigPayReceipt, setGigPayReceipt] = useState<{ reference: string; mode: string } | null>(null);

  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialProduct | null>(null);

  // Unified Cart State (Materials + Equipment Rentals)
  const [materialQuantities, setMaterialQuantities] = useState<Record<string, number>>({
    'mat-bamburi-425': 40,
    'mat-tmt-d16': 20,
  });
  const [equipmentCart, setEquipmentCart] = useState<Record<string, EquipmentCartEntry>>({});
  const [equipmentDaysSelection, setEquipmentDaysSelection] = useState<Record<string, number>>({});
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('Karen Plot LR 330/512, Nairobi');
  const [checkoutEmail, setCheckoutEmail] = useState('site-buyer@buildgrid.africa');
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutReceipt, setCheckoutReceipt] = useState<{ reference: string; mode: string } | null>(
    null
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'freelancers' || t === 'machinery' || t === 'materials') {
      setActiveTab(t);
      setCurrentPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeTab,
    searchQuery,
    selectedCounty,
    verifiedOnly,
    selectedGigCategory,
    selectedMachineryCat,
    selectedMaterialCat,
    aiMatchResult,
  ]);

  const switchTab = (tab: 'freelancers' | 'machinery' | 'materials') => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setCurrentPage(1);
  };

  useEffect(() => {
    api.getMarketplaceEntities().then((res) => {
      setEntities(res.filter((e) => e.category !== 'material' && e.category !== 'machinery'));
    });
  }, []);

  const gigListings: GigListing[] = useMemo(
    () =>
      entities.map((entity, idx) => {
        const configs: Array<{
          gigCategory: GigListing['gigCategory'];
          gigTitle: string;
          reviewCount: number;
          startingPriceKes: number;
          coverPhoto: string;
          tiers: Record<'Basic' | 'Standard' | 'Premium', GigTierSpec>;
        }> = [
          {
            gigCategory: 'Architecture & Design',
            gigTitle: 'County-ready architectural plans & floor layouts',
            reviewCount: 47,
            startingPriceKes: 45000,
            coverPhoto: APP_IMAGES.projectKarenVilla,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 45000,
                deliveryDays: 7,
                summary: 'Floor plan layouts & room sizing schedule (up to 350 m²)',
                deliverables: ['Detailed floor plans (PDF + CAD)', 'Room dimension schedule', '2 revisions'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 95000,
                deliveryDays: 14,
                summary: 'Complete architectural set for county submission & approvals',
                deliverables: ['Floor plans & sections', 'Site plan & elevations', 'Stamp ready', '4 revisions'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 185000,
                deliveryDays: 21,
                summary: 'Multi-storey apartment/commercial package with permit follow-up',
                deliverables: ['Multi-floor custom layouts', 'Submission coordination', 'Site supervision visits'],
              },
            },
          },
          {
            gigCategory: 'Structural Engineering',
            gigTitle: 'Stamped structural engineering & steel rebar designs',
            reviewCount: 62,
            startingPriceKes: 55000,
            coverPhoto: APP_IMAGES.siteInspectionFoundation,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 55000,
                deliveryDays: 7,
                summary: 'Foundation & single-storey beam sizing + inspection',
                deliverables: ['Footing layout', 'Column & beam schedule', 'Site visit verification'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 120000,
                deliveryDays: 12,
                summary: 'Multi-storey RC frame & suspended slab engineering set',
                deliverables: ['Stamped structural set', 'Bar bending schedules', 'Concrete spec', '2 pre-pour checks'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 240000,
                deliveryDays: 18,
                summary: 'Tall apartment structural calculations + pour inspections',
                deliverables: ['Wind & seismic calcs', 'Basement shoring', 'Weekly sign-offs', 'Cube test review'],
              },
            },
          },
          {
            gigCategory: 'Cost & QS',
            gigTitle: 'Accurate Bill of Quantities & material take-off schedule',
            reviewCount: 54,
            startingPriceKes: 35000,
            coverPhoto: APP_IMAGES.heroBlueprint,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 35000,
                deliveryDays: 5,
                summary: 'Priced BoQ & cement/steel material quantities for residential builds',
                deliverables: ['Itemized Excel & PDF BoQ', 'Foundation & wall quantities', 'Stage payment breakdown'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 75000,
                deliveryDays: 9,
                summary: 'Full BoQ with 3 contractor bid comparisons & stage valuation',
                deliverables: ['Full architectural + MEP BoQ', 'Contractor bid comparison', 'Paystack milestone schedule'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 150000,
                deliveryDays: 14,
                summary: 'Developer BoQ with monthly cost tracking & variation audits',
                deliverables: ['Per-floor unit breakdown', 'Cashflow tracker', 'On-site progress valuations'],
              },
            },
          },
          {
            gigCategory: 'General Contracting',
            gigTitle: 'Turnkey structural shell & finishes paid per verified stage',
            reviewCount: 39,
            startingPriceKes: 250000,
            coverPhoto: APP_IMAGES.projectKilimaniApartments,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 250000,
                deliveryDays: 30,
                summary: 'Labour-only site foreman & crew supervision for substructure stage',
                deliverables: ['Dedicated site foreman', 'Artisan crew mobilization', 'Weekly progress photos'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 650000,
                deliveryDays: 60,
                summary: 'Turnkey structural shell build per floor or residential block',
                deliverables: ['Vetted build crew', 'Material coordination', 'Paystack stage billing'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 1200000,
                deliveryDays: 90,
                summary: 'Full build execution with site insurance & 6-month defect warranty',
                deliverables: ['Resident site engineer', 'Full subcontractor coordination', 'Defect warranty'],
              },
            },
          },
          {
            gigCategory: 'Masonry & Building',
            gigTitle: 'Precision machine-cut stone walling & suspended slabs',
            reviewCount: 68,
            startingPriceKes: 25000,
            coverPhoto: APP_IMAGES.proContractorPortrait,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 25000,
                deliveryDays: 7,
                summary: '5-day skilled masonry crew package (1 Lead Mason + 2 Helpers)',
                deliverables: ['Plumb stone walling', 'Mortar & hoop iron batching', 'Daily site cleanup'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 65000,
                deliveryDays: 14,
                summary: 'Complete floor external & partition walling crew',
                deliverables: ['6-mason crew', 'Lintel & ring beam prep', 'Window & door frame setting'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 140000,
                deliveryDays: 21,
                summary: 'Walling + internal plastering + floor screed completion team',
                deliverables: ['8-artisan crew', 'Smooth internal skim', 'Ready for tiling & painting'],
              },
            },
          },
          {
            gigCategory: 'Roofing & Joinery',
            gigTitle: 'Roof trusses, stone-coated sheets & hardwood doors',
            reviewCount: 44,
            startingPriceKes: 38000,
            coverPhoto: APP_IMAGES.projectModernApartments,
            tiers: {
              Basic: {
                name: 'Basic',
                priceKes: 38000,
                deliveryDays: 7,
                summary: 'Timber or steel truss fabrication & roof alignment',
                deliverables: ['Truss installation', 'Fascia & gutter brackets', 'Water-tight check'],
              },
              Standard: {
                name: 'Standard',
                priceKes: 85000,
                deliveryDays: 12,
                summary: 'Complete roof installation, ridge caps & rainwater gutters',
                deliverables: ['Full roof sheets/tiles', 'Waterproof underlay', 'Rainwater downpipes'],
              },
              Premium: {
                name: 'Premium',
                priceKes: 165000,
                deliveryDays: 20,
                summary: 'Full roofing package plus hardwood doors & fitted wardrobes',
                deliverables: ['Roofing completion', 'All internal/external doors', 'Kitchen cabinetry'],
              },
            },
          },
        ];

        const cfg = configs[idx % configs.length];
        return { ...entity, ...cfg };
      }),
    [entities]
  );

  const equipmentInventory: EquipmentItem[] = [
    {
      id: 'eq-cat-320',
      name: 'Caterpillar 320D 20-Ton Excavator',
      category: 'Earthmoving',
      dailyRateKes: 28000,
      weeklyRateKes: 168000,
      availableCount: 4,
      operatorIncluded: true,
      fuelPolicy: 'Dry Hire (Client Fuel)',
      locationHub: 'Nairobi · Mombasa Rd Depot',
      specs: ['1.0m³ rock bucket', 'Licensed operator included', 'Max dig depth 6.7m'],
      imageUrl: APP_IMAGES.productExcavatorFleet,
      minimumRentalDays: 2,
    },
    {
      id: 'eq-mixer-400',
      name: 'Winget 400L Diesel Concrete Mixer',
      category: 'Concrete & Mixing',
      dailyRateKes: 4500,
      weeklyRateKes: 27000,
      availableCount: 9,
      operatorIncluded: true,
      fuelPolicy: 'Dry Hire (Client Fuel)',
      locationHub: 'Kiambu · Ruiru & Karen Yards',
      specs: ['10HP diesel engine', '280L yield per batch', 'Towable site chassis'],
      imageUrl: APP_IMAGES.productSiteMixer,
      minimumRentalDays: 1,
    },
    {
      id: 'eq-crane-25t',
      name: 'Sany 25-Ton Mobile Truck Crane',
      category: 'Lifting',
      dailyRateKes: 48000,
      weeklyRateKes: 288000,
      availableCount: 2,
      operatorIncluded: true,
      fuelPolicy: 'Wet Hire (Fuel Included)',
      locationHub: 'Nairobi · Central Fleet Depot',
      specs: ['34m telescopic boom', 'Operator & rigger included', 'Multi-storey lifts'],
      imageUrl: APP_IMAGES.heroCranes,
      minimumRentalDays: 1,
    },
    {
      id: 'eq-scaff-100',
      name: 'Cuplock Steel Scaffolding (100-Frame Pack)',
      category: 'Access & Scaffolding',
      dailyRateKes: 3800,
      weeklyRateKes: 22800,
      availableCount: 14,
      operatorIncluded: false,
      fuelPolicy: 'Dry Hire (Client Fuel)',
      locationHub: 'Nairobi · Industrial Area & Thika',
      specs: ['Galvanized steel frames', 'Covers 350m² facade', 'Includes jacks & planks'],
      imageUrl: APP_IMAGES.projectKilimaniApartments,
      minimumRentalDays: 7,
    },
    {
      id: 'eq-compactor-90',
      name: 'Bomag 90kg Plate Compactor',
      category: 'Compaction',
      dailyRateKes: 3500,
      weeklyRateKes: 21000,
      availableCount: 6,
      operatorIncluded: true,
      fuelPolicy: 'Dry Hire (Client Fuel)',
      locationHub: 'Nairobi · Westlands & Athi River',
      specs: ['5.5HP petrol engine', 'For foundation trenches & cabro', 'Easy pickup'],
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      minimumRentalDays: 1,
    },
    {
      id: 'eq-tipper-15t',
      name: 'Isuzu FVR 15-Ton Tipper Truck',
      category: 'Haulage',
      dailyRateKes: 16000,
      weeklyRateKes: 96000,
      availableCount: 8,
      operatorIncluded: true,
      fuelPolicy: 'Dry Hire (Client Fuel)',
      locationHub: 'Nakuru · Naivasha & Nairobi',
      specs: ['12m³ heavy steel body', 'Licensed driver included', 'Ballast & spoil haulage'],
      imageUrl: APP_IMAGES.productExcavatorFleet,
      minimumRentalDays: 1,
    },
  ];

  const materialsCatalog: MaterialProduct[] = [
    {
      id: 'mat-bamburi-425',
      name: 'Bamburi PowerPlus 42.5N Structural Cement',
      brand: 'Bamburi Cement',
      category: 'Cement & Binders',
      unit: '50kg Bag',
      pricePerUnitKes: 890,
      minOrder: 20,
      stepSize: 10,
      deliveryTimeDays: 'Same Day / 24h',
      sourceHub: 'Nairobi · Athi River Depot',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'High early-strength cement for foundations, columns, beams, and suspended slabs.',
    },
    {
      id: 'mat-bamburi-325',
      name: 'Bamburi Nguvu 32.5R Masonry Cement',
      brand: 'Bamburi Cement',
      category: 'Cement & Binders',
      unit: '50kg Bag',
      pricePerUnitKes: 790,
      minOrder: 20,
      stepSize: 10,
      deliveryTimeDays: 'Same Day / 24h',
      sourceHub: 'Mombasa & Nairobi Hubs',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'Balanced workability for stone walling mortar, internal plastering, and floor screed.',
    },
    {
      id: 'mat-tmt-d16',
      name: 'High-Yield Deformed Rebar D16 (12m)',
      brand: 'Devki / Apex Steel',
      category: 'Reinforcement Steel',
      unit: '12m Length',
      pricePerUnitKes: 2450,
      minOrder: 10,
      stepSize: 5,
      deliveryTimeDays: '1 Business Day',
      sourceHub: 'Nairobi · Industrial Area & Ruiru',
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      description: 'High-tensile 16mm steel bars for structural columns, ring beams, and framing.',
    },
    {
      id: 'mat-tmt-d12',
      name: 'High-Yield Deformed Rebar D12 (12m)',
      brand: 'Devki / Apex Steel',
      category: 'Reinforcement Steel',
      unit: '12m Length',
      pricePerUnitKes: 1380,
      minOrder: 15,
      stepSize: 5,
      deliveryTimeDays: '1 Business Day',
      sourceHub: 'Nairobi · Industrial Area',
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      description: '12mm reinforcement steel ideal for suspended floor slabs, staircases, and lintels.',
    },
    {
      id: 'mat-ndarugo-9x9',
      name: 'Machine-Cut Ndarugo Building Stone (9×9)',
      brand: 'Ndarugo Quarries Direct',
      category: 'Stones & Aggregates',
      unit: 'Per Piece',
      pricePerUnitKes: 48,
      minOrder: 500,
      stepSize: 100,
      deliveryTimeDays: '24 - 48 Hours',
      sourceHub: 'Kiambu · Thika / Ndarugo Quarry',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'Precision machine-sawn building blocks with clean corners for faster laying.',
    },
    {
      id: 'mat-sand-20t',
      name: 'Washed Coarse River Sand (20-Ton Tipper)',
      brand: 'Machakos Sand Co-op',
      category: 'Stones & Aggregates',
      unit: '20-Ton Load',
      pricePerUnitKes: 34000,
      minOrder: 1,
      stepSize: 1,
      deliveryTimeDays: 'Next Morning',
      sourceHub: 'Nakuru · Naivasha & Athi Depot',
      imageUrl: APP_IMAGES.productExcavatorFleet,
      description: 'Clean washed river sand free of silt, ready for concrete mixes and plaster.',
    },
    {
      id: 'mat-ballast-20t',
      name: 'Crushed Quarry Ballast 20mm (20-Ton Tipper)',
      brand: 'Athi River Quarry Works',
      category: 'Stones & Aggregates',
      unit: '20-Ton Load',
      pricePerUnitKes: 36000,
      minOrder: 1,
      stepSize: 1,
      deliveryTimeDays: 'Next Day',
      sourceHub: 'Machakos · Athi River Quarry',
      imageUrl: APP_IMAGES.productSiteMixer,
      description: 'Clean crushed aggregate graded at 20mm for foundation concrete and slabs.',
    },
    {
      id: 'mat-timber-2x4',
      name: 'Treated Cypress Formwork Timber (2"×4")',
      brand: 'TimSales Sawmills',
      category: 'Timber & Boards',
      unit: '12ft Length',
      pricePerUnitKes: 520,
      minOrder: 20,
      stepSize: 10,
      deliveryTimeDays: '24 Hours',
      sourceHub: 'Nairobi · Ngara & Dagoretti Yards',
      imageUrl: APP_IMAGES.projectKarenVilla,
      description: 'Seasoned treated cypress battens and props for formwork and roof framing.',
    },
    {
      id: 'mat-roof-it5',
      name: 'IT5 Matte Box Profile Roofing Sheets (G28)',
      brand: 'Mabati Rolling Mills',
      category: 'Roofing',
      unit: 'Linear Metre',
      pricePerUnitKes: 890,
      minOrder: 30,
      stepSize: 10,
      deliveryTimeDays: '2 Business Days',
      sourceHub: 'Nairobi · Mombasa Rd Center',
      imageUrl: APP_IMAGES.projectModernApartments,
      description: 'Weather-resistant coated sheets cut to custom roof lengths.',
    },
  ];

  const aiMatchMap = useMemo(() => {
    const map = new Map<string, { matchScore: number; reason: string; rank: number }>();
    if (!aiMatchResult?.topMatches) return map;
    aiMatchResult.topMatches.forEach((m, idx) => {
      map.set(m.entityId, { matchScore: m.matchScore, reason: m.reason, rank: idx });
    });
    return map;
  }, [aiMatchResult]);

  const filteredGigs = useMemo(() => {
    const list = gigListings.filter((g) => {
      if (selectedCounty !== 'all' && !g.county.toLowerCase().includes(selectedCounty.toLowerCase())) {
        return false;
      }
      if (selectedGigCategory !== 'All Services' && g.gigCategory !== selectedGigCategory) {
        return false;
      }
      if (verifiedOnly && g.verificationTier !== 'Trusted' && g.verificationTier !== 'Verified') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          g.title.toLowerCase().includes(q) ||
          g.gigTitle.toLowerCase().includes(q) ||
          g.skills.some((s) => s.toLowerCase().includes(q));
        if (!hit) return false;
      }
      if (aiMatchResult && aiMatchMap.size > 0 && !aiMatchMap.has(g.id)) {
        return false;
      }
      return true;
    });

    if (aiMatchResult && aiMatchMap.size > 0) {
      return [...list].sort(
        (a, b) => (aiMatchMap.get(a.id)?.rank ?? 99) - (aiMatchMap.get(b.id)?.rank ?? 99)
      );
    }
    return list;
  }, [gigListings, selectedCounty, selectedGigCategory, verifiedOnly, searchQuery, aiMatchResult, aiMatchMap]);

  const filteredMachinery = useMemo(() => {
    return equipmentInventory.filter((item) => {
      if (selectedMachineryCat !== 'All Equipment' && item.category !== selectedMachineryCat) {
        return false;
      }
      if (selectedCounty !== 'all' && !item.locationHub.toLowerCase().includes(selectedCounty.toLowerCase())) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.locationHub.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [selectedMachineryCat, selectedCounty, searchQuery]);

  const filteredMaterials = useMemo(() => {
    return materialsCatalog.filter((m) => {
      if (selectedMaterialCat !== 'All Materials' && m.category !== selectedMaterialCat) {
        return false;
      }
      if (selectedCounty !== 'all' && !m.sourceHub.toLowerCase().includes(selectedCounty.toLowerCase())) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.brand.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [selectedMaterialCat, selectedCounty, searchQuery]);

  const activeListLength =
    activeTab === 'freelancers'
      ? filteredGigs.length
      : activeTab === 'machinery'
      ? filteredMachinery.length
      : filteredMaterials.length;

  const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const pagedGigs = filteredGigs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pagedMachinery = filteredMachinery.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pagedMaterials = filteredMaterials.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleRunAiProMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiNeedQuery.trim() || entities.length === 0) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await aiClient.matchPros({
        needDescription: aiNeedQuery.trim(),
        county: selectedCounty === 'all' ? 'Kenya' : selectedCounty,
        candidates: entities,
      });
      setAiMatchResult(res);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'AI Job Matcher is unavailable right now. Browse verified pros below.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handlePayGigViaPaystack = async () => {
    if (!selectedGig || !buyerEmail.trim()) return;
    const tierSpec = selectedGig.tiers[selectedTier];
    setGigPaying(true);
    setGigPayError(null);
    try {
      const init = await aiClient.initializePaystack({
        email: buyerEmail.trim(),
        amountMinor: tierSpec.priceKes * 100,
        currency,
        channel: 'mpesa_or_card',
        purpose: `${selectedGig.title} · ${selectedTier} Package`,
        metadata: {
          entityId: selectedGig.id,
          tier: selectedTier,
        },
      });
      await aiClient.verifyPaystack(init.reference);
      setGigPayReceipt({ reference: init.reference, mode: init.mode });
    } catch (err) {
      setGigPayError(err instanceof Error ? err.message : 'Unable to process Paystack booking.');
    } finally {
      setGigPaying(false);
    }
  };

  const handleUpdateMaterialQty = (id: string, delta: number) => {
    setMaterialQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const handleAddEquipmentToCart = (item: EquipmentItem) => {
    const days = equipmentDaysSelection[item.id] || Math.max(3, item.minimumRentalDays);
    setEquipmentCart((prev) => ({
      ...prev,
      [item.id]: {
        item,
        days,
        startDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      },
    }));
    setSelectedEquipment(null);
    setCartDrawerOpen(true);
  };

  const handleRemoveEquipment = (id: string) => {
    setEquipmentCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const materialCartItems = materialsCatalog
    .filter((m) => (materialQuantities[m.id] || 0) > 0)
    .map((m) => ({
      ...m,
      quantity: materialQuantities[m.id] || 0,
      totalKes: (materialQuantities[m.id] || 0) * m.pricePerUnitKes,
    }));

  const equipmentCartItems = Object.values(equipmentCart).map((entry) => ({
    ...entry,
    totalKes: entry.item.dailyRateKes * entry.days,
  }));

  const totalCartItemsCount = materialCartItems.length + equipmentCartItems.length;
  const cartSubtotalKes =
    materialCartItems.reduce((sum, i) => sum + i.totalKes, 0) +
    equipmentCartItems.reduce((sum, i) => sum + i.totalKes, 0);
  const freightKes = totalCartItemsCount > 0 ? 8500 : 0;
  const grandTotalKes = cartSubtotalKes + freightKes;

  const handlePaystackCartCheckout = async () => {
    if (!checkoutEmail.trim() || totalCartItemsCount === 0) return;
    setCheckoutSubmitting(true);
    setCheckoutError(null);
    try {
      const init = await aiClient.initializePaystack({
        email: checkoutEmail.trim(),
        amountMinor: grandTotalKes * 100,
        currency,
        channel: 'mpesa_or_card',
        purpose: `BuildGrid Supply Order (${totalCartItemsCount} items) to ${deliveryAddress}`,
        metadata: {
          itemsCount: totalCartItemsCount,
          deliveryAddress,
        },
      });
      await aiClient.verifyPaystack(init.reference);
      setCheckoutReceipt({ reference: init.reference, mode: init.mode });
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to start Paystack supply checkout.'
      );
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  const heroPhotoByTab =
    activeTab === 'freelancers'
      ? APP_IMAGES.heroSkillsCraft
      : activeTab === 'machinery'
      ? APP_IMAGES.productExcavatorFleet
      : APP_IMAGES.heroMarketDepot;

  const activeCategoryPills =
    activeTab === 'freelancers'
      ? ['All Services', 'Architecture & Design', 'Structural Engineering', 'Cost & QS', 'General Contracting', 'Masonry & Building', 'Roofing & Joinery']
      : activeTab === 'machinery'
      ? ['All Equipment', 'Earthmoving', 'Concrete & Mixing', 'Lifting', 'Compaction', 'Access & Scaffolding', 'Haulage']
      : ['All Materials', 'Cement & Binders', 'Reinforcement Steel', 'Stones & Aggregates', 'Timber & Boards', 'Roofing'];

  const activeCategoryValue =
    activeTab === 'freelancers'
      ? selectedGigCategory
      : activeTab === 'machinery'
      ? selectedMachineryCat
      : selectedMaterialCat;

  const setActiveCategoryValue = (cat: string) => {
    if (activeTab === 'freelancers') setSelectedGigCategory(cat);
    else if (activeTab === 'machinery') setSelectedMachineryCat(cat);
    else setSelectedMaterialCat(cat);
  };

  return (
    <div className="min-h-screen surface-cement w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="BuildGrid Marketplace"
        title="Hire Verified Pros, Rent Machinery & Buy Materials"
        subtitle="Fixed-scope freelance packages alongside plant hire and building supplies — checked out safely via Paystack."
        imageSrc={heroPhotoByTab}
        imageAlt="Construction materials depot, heavy machinery, and verified artisans"
        rightSlot={
          <div className="glass-panel-dark rounded-2xl p-4 sm:p-5 space-y-3 min-w-[250px]">
            <div className="flex items-center justify-between text-xs text-gray-300">
              <span>Supply Cart</span>
              <span className="text-[#DF551E] font-bold tabular-nums">{totalCartItemsCount} items</span>
            </div>
            <div className="font-display text-xl font-bold text-white tabular-nums">
              {api.formatMoney(grandTotalKes * 100, currency)}
            </div>
            <button
              type="button"
              onClick={() => {
                setCheckoutReceipt(null);
                setCheckoutError(null);
                setCartDrawerOpen(true);
              }}
              className="w-full py-2.5 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs font-semibold min-h-[44px]"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Checkout via Paystack ({totalCartItemsCount})</span>
            </button>
          </div>
        }
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Single-Line Floating Filter Bar */}
        <div className="rounded-2xl bg-[#FBF9F5]/95 backdrop-blur-md border border-[#16181D]/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_20px_rgba(22,24,29,0.04)] p-2 flex flex-col xl:flex-row xl:items-center gap-2">
          {/* Compact Segmented Pillar Tabs */}
          <div className="inline-flex items-center gap-1 bg-[#EFECE5] p-1 rounded-xl overflow-x-auto scrollbar-none shrink-0">
            {[
              { id: 'freelancers' as const, label: 'Verified Pros', icon: Briefcase },
              { id: 'machinery' as const, label: 'Machinery', icon: Truck },
              { id: 'materials' as const, label: 'Materials', icon: Package },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 min-h-[36px] ${
                    isSelected
                      ? 'bg-[#171A1F] text-white'
                      : 'text-[#4A505C] hover:text-[#16181D]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#DF551E]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Pill */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A505C] absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'freelancers'
                  ? 'Search architects, engineers, masons, QS...'
                  : activeTab === 'machinery'
                  ? 'Search excavators, mixers, cranes...'
                  : 'Search cement, rebar, stone, timber...'
              }
              className="w-full h-11 pl-10 pr-4 text-xs sm:text-sm bg-white border border-[#16181D]/[0.08] rounded-full focus:outline-hidden focus:border-[#DF551E]"
            />
          </div>

          {/* Action Pills */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            {activeTab === 'freelancers' && (
              <button
                type="button"
                onClick={() => setAiBarOpen((v) => !v)}
                className={`h-11 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap border ${
                  aiBarOpen || aiMatchResult
                    ? 'bg-[#171A1F] text-white border-[#171A1F]'
                    : 'bg-white border-[#16181D]/[0.08] text-[#16181D] hover:border-[#DF551E]/50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#DF551E]" />
                <span>AI Match</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setFiltersSheetOpen(true)}
              className="h-11 px-4 rounded-full bg-white border border-[#16181D]/[0.08] hover:border-[#16181D]/25 text-xs font-semibold text-[#16181D] flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DF551E]" />
              <span>All Filters</span>
              {(selectedCounty !== 'all' ||
                verifiedOnly ||
                (activeTab === 'freelancers' && selectedGigCategory !== 'All Services') ||
                (activeTab === 'machinery' && selectedMachineryCat !== 'All Equipment') ||
                (activeTab === 'materials' && selectedMaterialCat !== 'All Materials')) && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#DF551E]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setCheckoutReceipt(null);
                setCheckoutError(null);
                setCartDrawerOpen(true);
              }}
              className="h-11 px-4 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-full transition-colors flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="tabular-nums">Cart ({totalCartItemsCount})</span>
            </button>
          </div>
        </div>

        {/* Collapsible AI Pro Matcher Strip */}
        <AnimatePresence>
          {activeTab === 'freelancers' && (aiBarOpen || aiMatchResult || aiError) && (
            <motion.form
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleRunAiProMatch}
              className="surface-cement-dark text-white rounded-2xl p-4 border border-white/10 space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={aiNeedQuery}
                  onChange={(e) => setAiNeedQuery(e.target.value)}
                  placeholder="Describe your build need (e.g. Structural engineer for a 4-storey apartment block in Kiambu)..."
                  className="flex-1 h-11 px-4 rounded-full bg-white/10 border border-white/10 text-xs sm:text-sm text-white placeholder:text-gray-400 focus:outline-hidden focus:border-[#DF551E]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    disabled={aiLoading || !aiNeedQuery.trim()}
                    className="h-11 px-5 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-full transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{aiLoading ? 'Matching...' : 'Match Pros'}</span>
                  </button>
                  {aiMatchResult && (
                    <button
                      type="button"
                      onClick={() => {
                        setAiMatchResult(null);
                        setAiError(null);
                      }}
                      className="h-11 px-4 bg-white/10 hover:bg-white/20 text-xs font-semibold rounded-full cursor-pointer whitespace-nowrap"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {aiError && (
                <div className="p-2.5 rounded-xl bg-rose-500/15 text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiMatchResult && (
                <div className="p-2.5 rounded-xl bg-white/[0.06] text-xs text-gray-200">
                  <strong className="text-[#4ADE80]">Recommended Package:</strong>{' '}
                  {aiMatchResult.recommendedPackage} — {aiMatchResult.summary}
                </div>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {/* ARCHITECTURAL 4/3/2/1 GRID (STRICT MAX 3 DATA POINTS PER CARD) */}
        {activeListLength === 0 ? (
          <div className="arch-card rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#16181D]">No items match those filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCounty('all');
                setVerifiedOnly(false);
                setSelectedGigCategory('All Services');
                setSelectedMachineryCat('All Equipment');
                setSelectedMaterialCat('All Materials');
                setAiMatchResult(null);
              }}
              className="px-4 py-2.5 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl cursor-pointer min-h-[44px] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
            {activeTab === 'freelancers' &&
              pagedGigs.map((gig) => {
                const badgeText = api.maskLicenseBadge(gig.registrationBadge, gig.contactMasked);
                return (
                  <button
                    key={gig.id}
                    type="button"
                    onClick={() => {
                      setSelectedGig(gig);
                      setSelectedTier('Standard');
                      setGigPayReceipt(null);
                      setGigPayError(null);
                    }}
                    className="arch-card w-full h-full text-left rounded-2xl p-3 flex flex-col justify-between group cursor-pointer"
                  >
                    {/* 1. Media Frame + Single Top-Left Glass Pill */}
                    <div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                        <img
                          src={gig.coverPhoto}
                          alt={gig.gigTitle}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[11px] font-mono tracking-tight px-2.5 py-1 rounded-full border border-white/10 max-w-[calc(100%-20px)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                          <span className="truncate">{badgeText}</span>
                        </span>
                      </div>

                      {/* 2. Editorial Title Block */}
                      <div className="pt-3.5 px-1">
                        <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                          {gig.title}
                        </h3>
                        <p className="text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                          {gig.county} · {gig.gigCategory}
                        </p>
                      </div>
                    </div>

                    {/* 3. Monospace Action Footer */}
                    <div className="mt-3 pt-2.5 px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-2">
                      <span className="font-mono text-[13px] font-medium tabular-nums text-[#16181D]">
                        From {api.formatMoney(gig.startingPriceKes * 100, currency)}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}

            {activeTab === 'machinery' &&
              pagedMachinery.map((item) => {
                const inCart = Boolean(equipmentCart[item.id]);
                const pillText = inCart
                  ? 'In Cart'
                  : item.operatorIncluded
                  ? 'Operator Incl.'
                  : `${item.availableCount} Available`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedEquipment(item)}
                    className="arch-card w-full h-full text-left rounded-2xl p-3 flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[11px] font-mono tracking-tight px-2.5 py-1 rounded-full border border-white/10">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                          <span>{pillText}</span>
                        </span>
                      </div>

                      <div className="pt-3.5 px-1">
                        <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                          {item.locationHub.split('·')[0].trim()} · {item.category}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-2">
                      <span className="font-mono text-[13px] font-medium tabular-nums text-[#16181D]">
                        {api.formatMoney(item.dailyRateKes * 100, currency)} / day
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}

            {activeTab === 'materials' &&
              pagedMaterials.map((prod) => {
                const qty = materialQuantities[prod.id] || 0;
                const pillText = qty > 0 ? `${qty} In Cart` : prod.deliveryTimeDays;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setSelectedMaterial(prod)}
                    className="arch-card w-full h-full text-left rounded-2xl p-3 flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[11px] font-mono tracking-tight px-2.5 py-1 rounded-full border border-white/10">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                          <span>{pillText}</span>
                        </span>
                      </div>

                      <div className="pt-3.5 px-1">
                        <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                          {prod.name}
                        </h3>
                        <p className="text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                          {prod.brand} · {prod.unit}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-2">
                      <span className="font-mono text-[13px] font-medium tabular-nums text-[#16181D]">
                        {api.formatMoney(prod.pricePerUnitKes * 100, currency)}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={activeListLength}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />

        <p className="text-[11px] text-[#4A505C] text-center">
          Professionals, machinery fleets, and materials are supplied by verified independent vendors; personal contacts remain masked until booked via Paystack.
        </p>
      </div>

      {/* SLIDE-OVER DRAWER 1: PRO SERVICE PACKAGE + PAYSTACK */}
      <AnimatePresence>
        {selectedGig && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setSelectedGig(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="bg-white w-full max-w-lg h-full p-6 overflow-y-auto shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedGig.photo}
                    alt={selectedGig.title}
                    className="w-12 h-12 rounded-full object-cover border border-black/[0.08]"
                  />
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E] block">
                      {selectedGig.gigCategory}
                    </span>
                    <h3 className="font-display font-bold text-base text-[#16181D]">{selectedGig.title}</h3>
                    <span className="text-xs text-[#4E5460] flex items-center gap-1.5 mt-0.5">
                      <span>{api.maskLicenseBadge(selectedGig.registrationBadge, selectedGig.contactMasked)}</span>
                      <span>·</span>
                      <Star className="w-3.5 h-3.5 text-[#DF551E] fill-[#DF551E]" />
                      <strong className="text-[#16181D] tabular-nums">{selectedGig.rating}</strong>
                      <span>({selectedGig.reviewCount})</span>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGig(null)}
                  className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                  aria-label="Close service drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {gigPayReceipt ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-lg text-[#16181D]">
                    {selectedTier} Package Booked via Paystack
                  </h4>
                  <p className="text-xs text-[#4E5460] max-w-md mx-auto">
                    Reference <strong className="text-[#16181D]">{gigPayReceipt.reference}</strong> recorded.
                    Direct messaging &amp; contact details are unlocked inside your project workspace.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedGig(null)}
                      className="px-4 py-2.5 border border-black/10 rounded-xl text-xs font-semibold text-[#16181D] cursor-pointer min-h-[44px]"
                    >
                      Keep Browsing
                    </button>
                    <Link
                      to="/app/projects/proj-karen-villa"
                      onClick={() => setSelectedGig(null)}
                      className="px-4 py-2.5 bg-[#DF551E] text-white rounded-xl text-xs font-semibold min-h-[44px] flex items-center"
                    >
                      Open Workspace
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium text-[#16181D]">{selectedGig.gigTitle}</p>

                  {aiMatchMap.has(selectedGig.id) && (
                    <div className="p-3 rounded-xl bg-[#E6EFE9] text-xs text-[#16181D]">
                      <strong className="text-[#16A34A]">
                        {aiMatchMap.get(selectedGig.id)?.matchScore}% AI Fit:
                      </strong>{' '}
                      {aiMatchMap.get(selectedGig.id)?.reason}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 p-1 bg-[#F4F3EF] rounded-xl">
                    {(['Basic', 'Standard', 'Premium'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setSelectedTier(tier)}
                        className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[40px] ${
                          selectedTier === tier ? 'bg-[#1A1D22] text-white' : 'text-[#4E5460] hover:text-[#16181D]'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4F3EF] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#4E5460]">
                        {selectedGig.tiers[selectedTier].deliveryDays}-day delivery
                      </span>
                      <span className="text-lg font-bold text-[#16181D] tabular-nums">
                        {api.formatMoney(selectedGig.tiers[selectedTier].priceKes * 100, currency)}
                      </span>
                    </div>
                    <p className="text-xs text-[#16181D] font-medium">
                      {selectedGig.tiers[selectedTier].summary}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {selectedGig.tiers[selectedTier].deliverables.map((d, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-[#4E5460]">
                          <Check className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[11px] text-[#4E5460] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                    <span>Personal phone &amp; email stay hidden until engaged via Paystack.</span>
                  </p>

                  <div>
                    <label className="text-xs font-semibold text-[#16181D] block mb-1.5">
                      Receipt Email for Paystack Payment
                    </label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] min-h-[44px]"
                    />
                  </div>

                  {gigPayError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      {gigPayError}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={gigPaying}
                    onClick={handlePayGigViaPaystack}
                    className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{gigPaying ? 'Processing...' : 'Hire & Pay via Paystack'}</span>
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDE-OVER DRAWER 2: MACHINERY DETAIL & BOOKING */}
      <AnimatePresence>
        {selectedEquipment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setSelectedEquipment(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="surface-marble w-full max-w-md h-full p-5 sm:p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E]">{selectedEquipment.category}</span>
                    <h3 className="font-display font-bold text-lg text-[#16181D] mt-0.5">
                      {selectedEquipment.name}
                    </h3>
                    <span className="text-xs text-[#4E5460] flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#DF551E]" />
                      {selectedEquipment.locationHub}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEquipment(null)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close equipment drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="aspect-4/3 rounded-2xl overflow-hidden bg-[#1A1D22]">
                  <img src={selectedEquipment.imageUrl} alt={selectedEquipment.name} className="w-full h-full object-cover" />
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F3EF] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#4E5460] flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#16A34A]" /> Operator
                    </span>
                    <strong className="text-[#16181D]">
                      {selectedEquipment.operatorIncluded ? 'Licensed operator included' : 'Self-setup'}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4E5460] flex items-center gap-1.5">
                      <Fuel className="w-3.5 h-3.5 text-[#DF551E]" /> Fuel Policy
                    </span>
                    <strong className="text-[#16181D]">{selectedEquipment.fuelPolicy}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4E5460]">Daily Hire Rate</span>
                    <strong className="text-[#16181D] tabular-nums">
                      {api.formatMoney(selectedEquipment.dailyRateKes * 100, currency)} / day
                    </strong>
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-[#4E5460]">
                  {selectedEquipment.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-black/[0.06] space-y-3 mt-6">
                {(() => {
                  const chosenDays =
                    equipmentDaysSelection[selectedEquipment.id] ||
                    Math.max(3, selectedEquipment.minimumRentalDays);
                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#16181D]">
                          Rental Duration (min {selectedEquipment.minimumRentalDays}d)
                        </span>
                        <div className="flex items-center gap-1.5 bg-[#F4F3EF] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEquipmentDaysSelection((prev) => ({
                                ...prev,
                                [selectedEquipment.id]: Math.max(
                                  selectedEquipment.minimumRentalDays,
                                  chosenDays - 1
                                ),
                              }))
                            }
                            className="w-9 h-9 rounded-lg bg-white flex items-center justify-center cursor-pointer"
                            aria-label="Decrease days"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold px-3 tabular-nums">{chosenDays}d</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEquipmentDaysSelection((prev) => ({
                                ...prev,
                                [selectedEquipment.id]: chosenDays + 1,
                              }))
                            }
                            className="w-9 h-9 rounded-lg bg-[#1A1D22] text-white flex items-center justify-center cursor-pointer"
                            aria-label="Increase days"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddEquipmentToCart(selectedEquipment)}
                        className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>
                          Add {chosenDays}d Hire (
                          {api.formatMoney(selectedEquipment.dailyRateKes * chosenDays * 100, currency)})
                        </span>
                      </button>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDE-OVER DRAWER 3: MATERIAL PRODUCT DETAIL & CART */}
      <AnimatePresence>
        {selectedMaterial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setSelectedMaterial(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="surface-marble w-full max-w-md h-full p-5 sm:p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E]">
                      {selectedMaterial.brand} · {selectedMaterial.category}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#16181D] mt-0.5">
                      {selectedMaterial.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMaterial(null)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close material drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="aspect-4/3 rounded-2xl overflow-hidden bg-[#1A1D22]">
                  <img src={selectedMaterial.imageUrl} alt={selectedMaterial.name} className="w-full h-full object-cover" />
                </div>

                <p className="text-sm text-[#4E5460] leading-relaxed">{selectedMaterial.description}</p>

                <div className="p-4 rounded-2xl bg-[#F4F3EF] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#4E5460]">Source Hub</span>
                    <strong className="text-[#16181D]">{selectedMaterial.sourceHub}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4E5460]">Dispatch Window</span>
                    <strong className="text-[#16181D]">{selectedMaterial.deliveryTimeDays}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4E5460]">Unit Price ({selectedMaterial.unit})</span>
                    <strong className="text-[#DF551E] tabular-nums">
                      {api.formatMoney(selectedMaterial.pricePerUnitKes * 100, currency)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-black/[0.06] space-y-3 mt-6">
                {(() => {
                  const qty = materialQuantities[selectedMaterial.id] || 0;
                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#16181D]">
                          Order Quantity (Step {selectedMaterial.stepSize})
                        </span>
                        <div className="flex items-center gap-1.5 bg-[#F4F3EF] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateMaterialQty(selectedMaterial.id, -selectedMaterial.stepSize)
                            }
                            className="w-9 h-9 rounded-lg bg-white flex items-center justify-center cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold px-3 tabular-nums">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateMaterialQty(selectedMaterial.id, selectedMaterial.stepSize)
                            }
                            className="w-9 h-9 rounded-lg bg-[#1A1D22] text-white flex items-center justify-center cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (qty === 0) {
                            handleUpdateMaterialQty(selectedMaterial.id, selectedMaterial.minOrder);
                          }
                          setSelectedMaterial(null);
                          setCartDrawerOpen(true);
                        }}
                        className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>
                          {qty === 0
                            ? `Add Min Order (${selectedMaterial.minOrder}) & View Cart`
                            : `Open Cart (${qty} × ${selectedMaterial.unit})`}
                        </span>
                      </button>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UNIFIED PAYSTACK SUPPLY & PLANT CHECKOUT DRAWER */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setCartDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E]">
                      Paystack Site Checkout
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#16181D]">
                      Materials &amp; Machinery Cart
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartDrawerOpen(false)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close cart"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {checkoutReceipt ? (
                  <div className="py-10 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-base text-[#16181D]">Paystack Order Confirmed</h4>
                    <p className="text-xs text-[#4E5460]">
                      Reference <strong>{checkoutReceipt.reference}</strong> for{' '}
                      {api.formatMoney(grandTotalKes * 100, currency)} scheduled for delivery to{' '}
                      {deliveryAddress}.
                    </p>
                  </div>
                ) : totalCartItemsCount === 0 ? (
                  <div className="py-16 text-center space-y-3 text-xs text-[#4E5460]">
                    <ShoppingCart className="w-8 h-8 mx-auto text-[#9CA3AF]" />
                    <p>Your cart is empty. Select materials or machinery to book.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {materialCartItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-[#F4F3EF] flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#16181D] truncate">{item.name}</h4>
                          <span className="text-[#4E5460] tabular-nums">
                            {item.quantity} × {api.formatMoney(item.pricePerUnitKes * 100, currency)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-[#16181D] tabular-nums">
                            {api.formatMoney(item.totalKes * 100, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateMaterialQty(item.id, -item.quantity)}
                            className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {equipmentCartItems.map((entry) => (
                      <div
                        key={entry.item.id}
                        className="p-3.5 rounded-xl bg-[#F4F3EF] flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#16181D] truncate">{entry.item.name}</h4>
                          <span className="text-[#4E5460] tabular-nums">
                            {entry.days} days hire · Starts {entry.startDate}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-[#16181D] tabular-nums">
                            {api.formatMoney(entry.totalKes * 100, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveEquipment(entry.item.id)}
                            className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                            aria-label={`Remove ${entry.item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="space-y-3 pt-3 border-t border-black/[0.06]">
                      <div>
                        <label className="text-xs font-semibold text-[#16181D] block mb-1">
                          Site Delivery Address / Landmark
                        </label>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className="w-full text-xs px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] min-h-[42px]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#16181D] block mb-1">
                          Email for Paystack Receipt
                        </label>
                        <input
                          type="email"
                          value={checkoutEmail}
                          onChange={(e) => setCheckoutEmail(e.target.value)}
                          className="w-full text-xs px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] min-h-[42px]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {totalCartItemsCount > 0 && !checkoutReceipt && (
                <div className="pt-4 border-t border-black/[0.06] space-y-3 mt-6">
                  {checkoutError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                      {checkoutError}
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#4E5460]">
                      <span>Items Subtotal</span>
                      <span className="font-semibold text-[#16181D] tabular-nums">
                        {api.formatMoney(cartSubtotalKes * 100, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#4E5460]">
                      <span>Dispatch &amp; Offloading</span>
                      <span className="font-semibold text-[#16181D] tabular-nums">
                        {api.formatMoney(freightKes * 100, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-[#16181D] pt-2 border-t border-black/[0.06]">
                      <span>Total Due (Paystack)</span>
                      <span className="text-[#DF551E] tabular-nums">
                        {api.formatMoney(grandTotalKes * 100, currency)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={checkoutSubmitting}
                    onClick={handlePaystackCartCheckout}
                    className="w-full py-3 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {checkoutSubmitting
                        ? 'Initializing Paystack...'
                        : `Pay via Paystack (${api.formatMoney(grandTotalKes * 100, currency)})`}
                    </span>
                  </button>

                  <p className="text-[11px] text-[#4E5460] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>Supports M-Pesa, Cards, and Bank Transfer via Paystack.</span>
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDE-OVER DRAWER 5: ALL FILTERS */}
      <AnimatePresence>
        {filtersSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setFiltersSheetOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="w-80 max-w-[92vw] bg-white h-full p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
                  <span className="font-display font-bold text-base text-[#16181D]">All Filters</span>
                  <button
                    type="button"
                    onClick={() => setFiltersSheetOpen(false)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close marketplace filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <span className="font-semibold text-[#16181D] block mb-2">Category</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCategoryPills.map((cat) => {
                      const active = activeCategoryValue === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategoryValue(cat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#171A1F] text-white'
                              : 'bg-[#F4F3EF] text-[#4A505C] hover:text-[#16181D]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="market-county-select" className="font-semibold text-[#16181D] block mb-1.5">
                    Region
                  </label>
                  <select
                    id="market-county-select"
                    value={selectedCounty}
                    onChange={(e) => setSelectedCounty(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] text-xs font-medium text-[#16181D] min-h-[44px]"
                  >
                    <option value="all">All Launch Regions</option>
                    <option value="Nairobi">Nairobi</option>
                    <option value="Kiambu">Kiambu</option>
                    <option value="Machakos">Machakos</option>
                    <option value="Nakuru">Nakuru</option>
                    <option value="Mombasa">Mombasa</option>
                  </select>
                </div>

                {activeTab === 'freelancers' && (
                  <label className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F4F3EF] cursor-pointer min-h-[46px]">
                    <span className="flex items-center gap-2 font-semibold text-[#16181D]">
                      <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                      <span>Verified Credentials Only</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="accent-[#16A34A] w-4 h-4"
                    />
                  </label>
                )}
              </div>

              <div className="pt-4 border-t border-black/[0.06] flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCounty('all');
                    setVerifiedOnly(false);
                    setSelectedGigCategory('All Services');
                    setSelectedMachineryCat('All Equipment');
                    setSelectedMaterialCat('All Materials');
                    setAiMatchResult(null);
                  }}
                  className="px-4 py-3 border border-black/10 text-xs font-semibold rounded-xl cursor-pointer min-h-[44px]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersSheetOpen(false)}
                  className="flex-1 py-3 bg-[#DF551E] text-white text-xs font-bold rounded-xl cursor-pointer min-h-[44px]"
                >
                  Show {activeListLength} Items
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
