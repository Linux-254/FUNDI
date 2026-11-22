import React, { useState, useEffect } from 'react';
import { MarketplaceEntity } from '../types';
import { api } from '../lib/api';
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
  Clock,
  Trash2,
  CreditCard,
  Smartphone,
  Landmark,
  Info
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';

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
  category: 'Earthmoving' | 'Concrete & Mixing' | 'Lifting' | 'Compaction' | 'Access & Scaffolding' | 'Haulage';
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
  category: 'Cement & Binders' | 'Reinforcement Steel' | 'Stones & Aggregates' | 'Timber & Boards' | 'Roofing';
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

export const MarketplacePage: React.FC<MarketplacePageProps> = ({ currency }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const resolvedTab: 'freelancers' | 'machinery' | 'materials' =
    initialTab === 'machinery' || initialTab === 'materials' ? initialTab : 'freelancers';

  const [activeTab, setActiveTab] = useState<'freelancers' | 'machinery' | 'materials'>(resolvedTab);
  const [entities, setEntities] = useState<MarketplaceEntity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('all');
  const [selectedGigCategory, setSelectedGigCategory] = useState<string>('All Services');
  const [selectedMaterialCat, setSelectedMaterialCat] = useState<string>('All Materials');

  // Fiverr-style Service Package Modal
  const [selectedGig, setSelectedGig] = useState<GigListing | null>(null);
  const [selectedTier, setSelectedTier] = useState<'Basic' | 'Standard' | 'Premium'>('Standard');
  const [gigOrderSuccess, setGigOrderSuccess] = useState(false);

  // Unified Cart State (Materials + Equipment Rentals)
  const [materialQuantities, setMaterialQuantities] = useState<Record<string, number>>({
    'mat-bamburi-425': 40,
    'mat-tmt-d16': 20
  });
  const [equipmentCart, setEquipmentCart] = useState<Record<string, EquipmentCartEntry>>({});
  const [equipmentDaysSelection, setEquipmentDaysSelection] = useState<Record<string, number>>({});
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'bank_rtgs' | 'pay_on_delivery'>('mpesa');
  const [deliveryAddress, setDeliveryAddress] = useState('Karen Plot LR 330/512, Nairobi');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'freelancers' || t === 'machinery' || t === 'materials') {
      setActiveTab(t);
    }
  }, [searchParams]);

  const switchTab = (tab: 'freelancers' | 'machinery' | 'materials') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  useEffect(() => {
    api.getMarketplaceEntities().then((res) => {
      setEntities(res.filter((e) => e.category !== 'material' && e.category !== 'machinery'));
    });
  }, []);

  // Build Fiverr-style gig profiles from seed entities + realistic service tiers
  const gigListings: GigListing[] = entities.map((entity, idx) => {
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
        gigTitle: 'I will prepare complete county-ready architectural & floor plans for any storey height',
        reviewCount: 47,
        startingPriceKes: 45000,
        coverPhoto: APP_IMAGES.projectKarenVilla,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 45000,
            deliveryDays: 7,
            summary: 'Schematic floor plans & room sizing layouts (up to 350 m²)',
            deliverables: ['Detailed floor plans (PDF + DWG)', 'Room dimension schedule', '2 design revisions']
          },
          Standard: {
            name: 'Standard',
            priceKes: 95000,
            deliveryDays: 14,
            summary: 'Full architectural submission set for County & BORAQS filing',
            deliverables: ['All floor plans & sections', 'Site plan & elevations', 'BORAQS stamp ready', '4 revisions']
          },
          Premium: {
            name: 'Premium',
            priceKes: 185000,
            deliveryDays: 21,
            summary: 'Multi-storey commercial/apartment pack with full permit follow-up',
            deliverables: ['Custom multi-floor layouts', '3D exterior views', 'County submission coordination', 'Site supervision visits']
          }
        }
      },
      {
        gigCategory: 'Structural Engineering',
        gigTitle: 'I will deliver stamped structural engineering & rebar designs for residential or tower blocks',
        reviewCount: 62,
        startingPriceKes: 55000,
        coverPhoto: APP_IMAGES.siteInspectionFoundation,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 55000,
            deliveryDays: 7,
            summary: 'Foundation & single-storey structural beam sizing + check',
            deliverables: ['Foundation footing layout', 'Column & beam schedule', 'Site visit verification']
          },
          Standard: {
            name: 'Standard',
            priceKes: 120000,
            deliveryDays: 12,
            summary: 'Full multi-storey RC frame & suspended slab engineering set',
            deliverables: ['EBK stamped structural set', 'Bar bending schedules', 'Concrete grade spec', '2 pre-pour inspections']
          },
          Premium: {
            name: 'Premium',
            priceKes: 240000,
            deliveryDays: 18,
            summary: 'High-rise & complex apartment structural calculations + ongoing audits',
            deliverables: ['Multi-floor wind & seismic calcs', 'Basement shoring design', 'Weekly pour sign-offs', 'Lab cube review']
          }
        }
      },
      {
        gigCategory: 'Cost & QS',
        gigTitle: 'I will produce an accurate Bill of Quantities (BoQ) & material schedule before you build',
        reviewCount: 54,
        startingPriceKes: 35000,
        coverPhoto: APP_IMAGES.heroBlueprint,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 35000,
            deliveryDays: 5,
            summary: 'Priced Bill of Quantities & cement/steel estimate for homes',
            deliverables: ['Itemized Excel & PDF BoQ', 'Substructure & walling quantities', 'Payment stage schedule']
          },
          Standard: {
            name: 'Standard',
            priceKes: 75000,
            deliveryDays: 9,
            summary: 'Full BoQ with contractor bid comparison & stage valuation',
            deliverables: ['Complete architectural + MEP BoQ', '3-bid comparison matrix', 'Milestone payment breakdown']
          },
          Premium: {
            name: 'Premium',
            priceKes: 150000,
            deliveryDays: 14,
            summary: 'Multi-storey developer BoQ with monthly cost-to-complete tracking',
            deliverables: ['Per-floor unit cost breakdown', 'Variation & cashflow tracker', 'On-site progress valuations']
          }
        }
      },
      {
        gigCategory: 'General Contracting',
        gigTitle: 'I will manage turnkey shell & finishes construction on milestone stage payments',
        reviewCount: 39,
        startingPriceKes: 250000,
        coverPhoto: APP_IMAGES.projectKilimaniApartments,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 250000,
            deliveryDays: 30,
            summary: 'Labour-only supervision & site management for substructure stage',
            deliverables: ['Dedicated site foreman', 'Artisan gang mobilization', 'Daily progress photos']
          },
          Standard: {
            name: 'Standard',
            priceKes: 650000,
            deliveryDays: 60,
            summary: 'Turnkey structural shell package per floor or villa block',
            deliverables: ['Vetted crew & site safety', 'Materials coordination', 'Direct stage invoice billing']
          },
          Premium: {
            name: 'Premium',
            priceKes: 1200000,
            deliveryDays: 90,
            summary: 'Full build execution with CAR/WIBA insurance & weekly progress reporting',
            deliverables: ['Dedicated resident engineer', 'Full subcontractor coordination', '6-month defect warranty']
          }
        }
      },
      {
        gigCategory: 'Masonry & Building',
        gigTitle: 'I will execute precision machine-cut stone walling, plastering & concrete slabs',
        reviewCount: 68,
        startingPriceKes: 25000,
        coverPhoto: APP_IMAGES.proContractorPortrait,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 25000,
            deliveryDays: 7,
            summary: '5-day skilled masonry crew package (1 Lead Fundi + 2 Helpers)',
            deliverables: ['Plumb & level stone walling', 'Hoop iron & mortar batching', 'Site clean-up']
          },
          Standard: {
            name: 'Standard',
            priceKes: 65000,
            deliveryDays: 14,
            summary: 'Full floor external & internal partition walling crew',
            deliverables: ['6-mason team', 'Lintel & ring beam prep', 'Window & door frame setting']
          },
          Premium: {
            name: 'Premium',
            priceKes: 140000,
            deliveryDays: 21,
            summary: 'Walling + internal plastering + floor screed completion crew',
            deliverables: ['8-artisan crew', 'Smooth internal skim', 'Ready for tiling & painting']
          }
        }
      },
      {
        gigCategory: 'Roofing & Joinery',
        gigTitle: 'I will fabricate roof trusses, stone-coated roofing & solid hardwood doors',
        reviewCount: 44,
        startingPriceKes: 38000,
        coverPhoto: APP_IMAGES.projectModernApartments,
        tiers: {
          Basic: {
            name: 'Basic',
            priceKes: 38000,
            deliveryDays: 7,
            summary: 'Timber or steel truss fabrication & roof pitch alignment',
            deliverables: ['Engineered truss installation', 'Fascia & gutter brackets', 'Leak check']
          },
          Standard: {
            name: 'Standard',
            priceKes: 85000,
            deliveryDays: 12,
            summary: 'Complete roof covering (sheets/tiles), ridge caps & rainwater gutters',
            deliverables: ['Full roof installation', 'Waterproof membrane underlay', 'Rainwater downpipes']
          },
          Premium: {
            name: 'Premium',
            priceKes: 165000,
            deliveryDays: 20,
            summary: 'Roofing package plus custom mahogany doors & wardrobe joinery',
            deliverables: ['Full roofing completion', 'All internal & external doors', 'Kitchen cabinetry fit-out']
          }
        }
      }
    ];

    const cfg = configs[idx % configs.length];
    return {
      ...entity,
      ...cfg
    };
  });

  const filteredGigs = gigListings.filter((g) => {
    const matchesCounty =
      selectedCounty === 'all' || g.county.toLowerCase().includes(selectedCounty.toLowerCase());
    const matchesCat =
      selectedGigCategory === 'All Services' || g.gigCategory === selectedGigCategory;
    const matchesSearch =
      !searchQuery ||
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.gigTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCounty && matchesCat && matchesSearch;
  });

  // Heavy Equipment Inventory (100% local images)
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
      locationHub: 'Mombasa Road & Embakasi Depot',
      specs: ['1.0m³ heavy rock bucket', 'Licensed operator included', 'Max dig depth 6.7m'],
      imageUrl: APP_IMAGES.productExcavatorFleet,
      minimumRentalDays: 2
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
      locationHub: 'Ruiru, Kiambu & Karen Yards',
      specs: ['Yanmar 10HP diesel engine', '280L yield per batch', 'Towable site chassis'],
      imageUrl: APP_IMAGES.productSiteMixer,
      minimumRentalDays: 1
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
      locationHub: 'Nairobi Central Fleet Depot',
      specs: ['34m telescopic boom', 'Operator & rigger included', 'Multi-storey lift reach'],
      imageUrl: APP_IMAGES.heroCranes,
      minimumRentalDays: 1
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
      locationHub: 'Industrial Area & Thika Depot',
      specs: ['Galvanized steel frames', 'Covers 350m² facade', 'Includes jacks & planks'],
      imageUrl: APP_IMAGES.projectKilimaniApartments,
      minimumRentalDays: 7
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
      locationHub: 'Westlands & Athi River Yards',
      specs: ['Honda 5.5HP petrol engine', 'For foundation trenches & cabro', 'Easy transport'],
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      minimumRentalDays: 1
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
      locationHub: 'Naivasha & Nairobi Transfer Depot',
      specs: ['12m³ heavy steel body', 'Licensed driver included', 'Ballast & spoil haulage'],
      imageUrl: APP_IMAGES.productExcavatorFleet,
      minimumRentalDays: 1
    }
  ];

  // E-Commerce Building Materials Storefront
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
      sourceHub: 'Athi River & Nairobi Depots',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'High early-strength cement for structural foundations, columns, beams, and suspended slabs.'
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
      sourceHub: 'Athi River & Coast Hubs',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'Balanced workability for masonry mortar joints, internal plastering, and floor screeding.'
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
      sourceHub: 'Industrial Area & Ruiru Hub',
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      description: 'High-tensile 16mm steel bars for structural columns, ring beams, and multi-storey framing.'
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
      sourceHub: 'Industrial Area Yards',
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      description: '12mm reinforcement steel ideal for suspended floor slabs, staircases, and lintels.'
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
      sourceHub: 'Thika / Ndarugo Quarry',
      imageUrl: APP_IMAGES.productConcreteMaterials,
      description: 'Precision machine-sawn building blocks with clean corners for faster laying and less mortar.'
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
      sourceHub: 'Naivasha & Athi Depot',
      imageUrl: APP_IMAGES.productExcavatorFleet,
      description: 'Clean washed river sand free of silt, ready for structural concrete mixes and plaster.'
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
      sourceHub: 'Athi River Quarry',
      imageUrl: APP_IMAGES.productSiteMixer,
      description: 'Clean crushed aggregate graded at 20mm for foundation concrete, columns, and floor slabs.'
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
      sourceHub: 'Ngara & Dagoretti Yards',
      imageUrl: APP_IMAGES.projectKarenVilla,
      description: 'Seasoned treated cypress battens and props for formwork and roof framing.'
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
      sourceHub: 'Mombasa Rd Service Center',
      imageUrl: APP_IMAGES.projectModernApartments,
      description: 'Weather-resistant zinc-aluminium coated charcoal sheets cut to custom roof lengths.'
    }
  ];

  const filteredMaterials = materialsCatalog.filter(
    (m) => selectedMaterialCat === 'All Materials' || m.category === selectedMaterialCat
  );

  const handleUpdateMaterialQty = (id: string, delta: number) => {
    setMaterialQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta)
    }));
  };

  const handleAddEquipmentToCart = (item: EquipmentItem) => {
    const days = equipmentDaysSelection[item.id] || Math.max(3, item.minimumRentalDays);
    setEquipmentCart((prev) => ({
      ...prev,
      [item.id]: {
        item,
        days,
        startDate: new Date(Date.now() + 86400000).toISOString().split('T')[0]
      }
    }));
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
      totalKes: (materialQuantities[m.id] || 0) * m.pricePerUnitKes
    }));

  const equipmentCartItems = Object.values(equipmentCart).map((entry) => ({
    ...entry,
    totalKes: entry.item.dailyRateKes * entry.days
  }));

  const totalCartItemsCount = materialCartItems.length + equipmentCartItems.length;
  const cartSubtotalKes =
    materialCartItems.reduce((sum, i) => sum + i.totalKes, 0) +
    equipmentCartItems.reduce((sum, i) => sum + i.totalKes, 0);
  const freightKes = totalCartItemsCount > 0 ? 8500 : 0;
  const grandTotalKes = cartSubtotalKes + freightKes;

  const handleCompleteCheckout = () => {
    setCheckoutSuccess(true);
    setTimeout(() => {
      setCheckoutSuccess(false);
      setCartDrawerOpen(false);
    }, 2800);
  };

  const heroPhotoByTab =
    activeTab === 'freelancers'
      ? APP_IMAGES.heroSkillsCraft
      : activeTab === 'machinery'
      ? APP_IMAGES.productExcavatorFleet
      : APP_IMAGES.heroMarketDepot;

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="FUNDI Marketplace"
        title="Hire Construction Talent, Rent Machinery & Buy Materials"
        subtitle="Fixed-scope freelance packages from vetted building pros alongside direct e-commerce machinery hire and hardware supply."
        imageSrc={heroPhotoByTab}
        imageAlt="Construction supply depot, machinery fleet, and vetted pros"
        rightSlot={
          <div className="glass-panel-dark rounded-2xl p-4 sm:p-5 space-y-3 min-w-[260px]">
            <div className="flex items-center justify-between text-xs font-mono text-gray-300">
              <span>ACTIVE SITE ORDER CART</span>
              <span className="text-[#EA580C] font-bold tabular-nums">{totalCartItemsCount} ITEMS</span>
            </div>
            <div className="font-display text-xl font-bold text-white tabular-nums">
              {api.formatMoney(grandTotalKes * 100, currency)}
            </div>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="w-full py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs font-semibold"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Open Checkout Cart ({totalCartItemsCount})</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* 3 Clean Glass Sector Tabs */}
        <div className="glass-panel-light rounded-2xl p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'freelancers' as const,
                label: 'Freelance Gigs & Pros',
                sub: 'Architects, Engineers, QS & Fundis',
                icon: Briefcase
              },
              {
                id: 'machinery' as const,
                label: 'Machinery & Plant Hire',
                sub: 'Excavators, Mixers, Cranes & Scaffolding',
                icon: Truck
              },
              {
                id: 'materials' as const,
                label: 'Building Materials Store',
                sub: 'Cement, Steel Rebar, Stone, Sand & Roofing',
                icon: Package
              }
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-[#121417] text-white border-[#121417] shadow-sm'
                      : 'bg-white border-[#E5E7EB] text-[#111827] hover:border-[#EA580C]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#EA580C] text-white' : 'bg-[#F7F7F5] text-[#EA580C] border border-[#E5E7EB]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-sm truncate">{tab.label}</h2>
                    <span className={`text-xs block truncate ${isSelected ? 'text-gray-300' : 'text-[#4B5563]'}`}>
                      {tab.sub}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Settlement Notice */}
        <div className="px-4 py-3 bg-[#121417] text-white rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-4 h-4 text-[#EA580C] shrink-0" />
            <p className="text-gray-200">
              <strong className="text-white">Direct Payment Mode:</strong> Book packages or hardware via M-Pesa, Bank EFT/RTGS, or Pay on Delivery.
            </p>
          </div>
          <Link to="/trust" className="text-[#FB923C] hover:underline font-medium shrink-0">
            Escrow custody preview (future option) →
          </Link>
        </div>

        {/* ========================================================
            TAB 1: FIVERR-STYLE FREELANCE GIG MARKETPLACE
           ======================================================== */}
        {activeTab === 'freelancers' && (
          <div className="space-y-6">
            {/* Search & Category Strip */}
            <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] space-y-3">
              <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="What service do you need? e.g. house plan, QS, mason..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] focus:bg-white focus:outline-[#EA580C]"
                  />
                </div>

                <select
                  value={selectedCounty}
                  onChange={(e) => setSelectedCounty(e.target.value)}
                  className="text-xs px-3 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] w-full md:w-auto text-[#111827]"
                >
                  <option value="all">All Counties (Nationwide)</option>
                  <option value="Nairobi">Nairobi</option>
                  <option value="Kiambu">Kiambu</option>
                  <option value="Nakuru">Nakuru</option>
                  <option value="Mombasa">Mombasa</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
                {[
                  'All Services',
                  'Architecture & Design',
                  'Structural Engineering',
                  'Cost & QS',
                  'General Contracting',
                  'Masonry & Building',
                  'Roofing & Joinery'
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedGigCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedGigCategory === cat
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#F7F7F5] text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Fiverr-Style Gig Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGigs.map((gig) => (
                <div
                  key={gig.id}
                  onClick={() => {
                    setSelectedGig(gig);
                    setSelectedTier('Standard');
                    setGigOrderSuccess(false);
                  }}
                  className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden hover:border-[#121417]/40 transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="aspect-16/9 w-full overflow-hidden bg-[#121417] relative">
                      <img
                        src={gig.coverPhoto}
                        alt={gig.gigTitle}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#121417]/85 text-white text-[11px] font-medium">
                        {gig.gigCategory}
                      </span>
                    </div>

                    <div className="p-4 space-y-2.5">
                      {/* Seller profile row */}
                      <div className="flex items-center gap-2.5">
                        <img
                          src={gig.photo}
                          alt={gig.title}
                          className="w-8 h-8 rounded-full object-cover border border-[#E5E7EB] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-[#111827] truncate">{gig.title}</span>
                            <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          </div>
                          <span className="text-[11px] text-[#4B5563] block truncate">
                            {gig.county} · {gig.registrationBadge}
                          </span>
                        </div>
                      </div>

                      {/* Fiverr-style Gig Headline */}
                      <h3 className="text-sm font-medium text-[#111827] leading-snug line-clamp-2 group-hover:text-[#EA580C] transition-colors">
                        {gig.gigTitle}
                      </h3>

                      {/* Rating row */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <Star className="w-3.5 h-3.5 text-[#EA580C] fill-[#EA580C]" />
                        <span className="font-bold text-[#111827] tabular-nums">{gig.rating}</span>
                        <span className="text-[#9CA3AF] tabular-nums">({gig.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer pricing */}
                  <div className="px-4 py-3 border-t border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wide text-[#4B5563] block">Starting at</span>
                      <span className="text-sm font-bold text-[#111827] font-mono tabular-nums">
                        {api.formatMoney(gig.startingPriceKes * 100, currency)}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#EA580C] group-hover:underline">
                      View Packages →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: E-COMMERCE MACHINERY & PLANT RENTAL
           ======================================================== */}
        {activeTab === 'machinery' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {equipmentInventory.map((item) => {
                const chosenDays = equipmentDaysSelection[item.id] || Math.max(3, item.minimumRentalDays);
                const inCart = Boolean(equipmentCart[item.id]);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-4/3 w-full relative overflow-hidden bg-[#121417]">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#121417]/85 text-white text-[11px] font-medium">
                          {item.category}
                        </div>
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>{item.availableCount} Ready</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="font-bold text-sm text-[#111827]">{item.name}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-[#4B5563] mt-1">
                            <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                            <span>{item.locationHub}</span>
                          </div>
                        </div>

                        <ul className="space-y-1 text-xs text-[#4B5563]">
                          {item.specs.map((spec, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#EA580C] font-bold">•</span>
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                          <span className="px-2 py-1 rounded bg-[#F7F7F5] text-[#111827] flex items-center gap-1 border border-[#E5E7EB]">
                            <UserCheck className="w-3 h-3 text-[#16A34A]" />
                            <span>{item.operatorIncluded ? 'With Operator' : 'Self-Setup'}</span>
                          </span>
                          <span className="px-2 py-1 rounded bg-[#F7F7F5] text-[#111827] flex items-center gap-1 border border-[#E5E7EB]">
                            <Fuel className="w-3 h-3 text-[#EA580C]" />
                            <span>{item.fuelPolicy}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border-t border-[#E5E7EB] bg-[#F7F7F5]/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase text-[#4B5563] block">Daily Hire Rate</span>
                          <span className="text-sm font-mono font-bold text-[#111827] tabular-nums">
                            {api.formatMoney(item.dailyRateKes * 100, currency)} / day
                          </span>
                        </div>

                        <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEquipmentDaysSelection((prev) => ({
                                ...prev,
                                [item.id]: Math.max(item.minimumRentalDays, chosenDays - 1)
                              }))
                            }
                            className="w-7 h-7 rounded hover:bg-[#F7F7F5] flex items-center justify-center cursor-pointer"
                            aria-label="Decrease rental days"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono font-bold px-2 tabular-nums">
                            {chosenDays}d
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setEquipmentDaysSelection((prev) => ({
                                ...prev,
                                [item.id]: chosenDays + 1
                              }))
                            }
                            className="w-7 h-7 rounded hover:bg-[#F7F7F5] flex items-center justify-center cursor-pointer"
                            aria-label="Increase rental days"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddEquipmentToCart(item)}
                        className={`w-full py-2.5 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                          inCart
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-[#121417] hover:bg-[#EA580C] text-white'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {inCart
                            ? 'Added to Cart · Update Days'
                            : `Add ${chosenDays}-Day Rental (${api.formatMoney(item.dailyRateKes * chosenDays * 100, currency)})`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: E-COMMERCE BUILDING MATERIALS STORE
           ======================================================== */}
        {activeTab === 'materials' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {[
                  'All Materials',
                  'Cement & Binders',
                  'Reinforcement Steel',
                  'Stones & Aggregates',
                  'Timber & Boards',
                  'Roofing'
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedMaterialCat(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedMaterialCat === cat
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#F7F7F5] text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="px-4 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Checkout Cart ({totalCartItemsCount})</span>
              </button>
            </div>

            {/* Materials Store Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMaterials.map((prod) => {
                const qty = materialQuantities[prod.id] || 0;
                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-4/3 w-full bg-[#121417] relative overflow-hidden">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#121417]/85 text-white text-[11px] font-medium">
                          {prod.category}
                        </span>
                        <span className="absolute top-3 right-3 px-2 py-1 rounded bg-white/95 text-[#111827] text-[10px] font-mono font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#EA580C]" />
                          {prod.deliveryTimeDays}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <div>
                          <span className="text-[11px] font-semibold text-[#EA580C] block">{prod.brand}</span>
                          <h3 className="font-bold text-sm text-[#111827] mt-0.5">{prod.name}</h3>
                        </div>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{prod.description}</p>
                        <p className="text-[11px] text-[#4B5563] pt-1">
                          Dispatch hub: <strong className="text-[#111827]">{prod.sourceHub}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="p-4 border-t border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase text-[#4B5563] block">
                          Per {prod.unit}
                        </span>
                        <span className="text-sm font-mono font-bold text-[#111827] tabular-nums">
                          {api.formatMoney(prod.pricePerUnitKes * 100, currency)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-[#E5E7EB]">
                        <button
                          type="button"
                          onClick={() => handleUpdateMaterialQty(prod.id, -prod.stepSize)}
                          className="w-7 h-7 rounded bg-[#F7F7F5] hover:bg-[#E5E7EB] text-[#111827] flex items-center justify-center cursor-pointer"
                          aria-label={`Decrease quantity for ${prod.name}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-bold min-w-9 text-center text-[#111827] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMaterialQty(prod.id, prod.stepSize)}
                          className="w-7 h-7 rounded bg-[#121417] hover:bg-[#EA580C] text-white flex items-center justify-center cursor-pointer"
                          aria-label={`Increase quantity for ${prod.name}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          FIVERR-STYLE SERVICE PACKAGE MODAL
         ======================================================== */}
      {selectedGig && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedGig(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-6 border border-[#E5E7EB] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedGig.photo}
                  alt={selectedGig.title}
                  className="w-12 h-12 rounded-full object-cover border border-[#E5E7EB]"
                />
                <div>
                  <span className="text-[11px] font-semibold text-[#EA580C] block">
                    {selectedGig.gigCategory}
                  </span>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    {selectedGig.title}
                  </h3>
                  <span className="text-xs text-[#4B5563]">
                    {selectedGig.registrationBadge} · {selectedGig.county}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGig(null)}
                className="p-1.5 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                aria-label="Close service modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {gigOrderSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-lg text-[#111827]">
                  {selectedTier} Service Package Booked
                </h4>
                <p className="text-xs text-[#4B5563] max-w-md mx-auto">
                  Your booking request with {selectedGig.title} ({api.formatMoney(selectedGig.tiers[selectedTier].priceKes * 100, currency)}) has been added to your direct payment workspace.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGig(null)}
                    className="px-4 py-2 border border-[#E5E7EB] rounded-lg text-xs font-semibold text-[#111827] cursor-pointer"
                  >
                    Keep Browsing
                  </button>
                  <Link
                    to="/app/projects/proj-karen-villa"
                    onClick={() => setSelectedGig(null)}
                    className="px-4 py-2 bg-[#EA580C] text-white rounded-lg text-xs font-semibold"
                  >
                    Open Project Workspace
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-[#111827]">{selectedGig.gigTitle}</p>

                {/* Basic / Standard / Premium Tier Switcher */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-[#F7F7F5] rounded-xl border border-[#E5E7EB]">
                  {(['Basic', 'Standard', 'Premium'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        selectedTier === tier
                          ? 'bg-[#121417] text-white'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>

                {/* Tier Details */}
                <div className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5]/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#4B5563]">
                      {selectedGig.tiers[selectedTier].deliveryDays}-day delivery timeline
                    </span>
                    <span className="text-lg font-mono font-bold text-[#111827] tabular-nums">
                      {api.formatMoney(selectedGig.tiers[selectedTier].priceKes * 100, currency)}
                    </span>
                  </div>

                  <p className="text-xs text-[#111827] font-medium">
                    {selectedGig.tiers[selectedTier].summary}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {selectedGig.tiers[selectedTier].deliverables.map((d, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-[#4B5563]">
                        <Check className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedGig(null)}
                    className="flex-1 py-2.5 px-4 border border-[#E5E7EB] rounded-lg text-xs font-semibold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setGigOrderSuccess(true)}
                    className="flex-1 py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Continue to Book Package
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          UNIFIED E-COMMERCE CART & CHECKOUT DRAWER
         ======================================================== */}
      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setCartDrawerOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#EA580C] uppercase">
                    DIRECT CHECKOUT
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#111827]">
                    Materials & Machinery Cart
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  className="p-1.5 text-[#4B5563] hover:text-[#111827] cursor-pointer"
                  aria-label="Close cart"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {checkoutSuccess ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-base text-[#111827]">Order Confirmed</h4>
                  <p className="text-xs text-[#4B5563]">
                    Your order total of {api.formatMoney(grandTotalKes * 100, currency)} has been scheduled via{' '}
                    {paymentMethod === 'mpesa'
                      ? 'M-Pesa Paybill'
                      : paymentMethod === 'bank_rtgs'
                      ? 'Bank EFT/RTGS'
                      : 'Pay on Delivery'}{' '}
                    for delivery to {deliveryAddress}.
                  </p>
                </div>
              ) : totalCartItemsCount === 0 ? (
                <div className="py-16 text-center space-y-3 text-xs text-[#4B5563]">
                  <ShoppingCart className="w-8 h-8 mx-auto text-[#9CA3AF]" />
                  <p>Your cart is empty. Add building materials or reserve machinery to check out.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Materials */}
                  {materialCartItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[#111827] truncate">{item.name}</h4>
                        <span className="text-[#4B5563] font-mono tabular-nums">
                          {item.quantity} × {api.formatMoney(item.pricePerUnitKes * 100, currency)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-[#111827] tabular-nums">
                          {api.formatMoney(item.totalKes * 100, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateMaterialQty(item.id, -item.quantity)}
                          className="p-1 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Machinery */}
                  {equipmentCartItems.map((entry) => (
                    <div
                      key={entry.item.id}
                      className="p-3 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[#111827] truncate">{entry.item.name}</h4>
                        <span className="text-[#4B5563] font-mono tabular-nums">
                          {entry.days} days hire · Starts {entry.startDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-[#111827] tabular-nums">
                          {api.formatMoney(entry.totalKes * 100, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveEquipment(entry.item.id)}
                          className="p-1 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                          aria-label={`Remove ${entry.item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Delivery Address & Direct Payment Mode */}
                  <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
                    <div>
                      <label className="text-xs font-semibold text-[#111827] block mb-1">
                        Site Delivery Address / Plot Landmark
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5]"
                      />
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-[#111827] block mb-1.5">
                        Direct Payment Method
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'mpesa' as const, label: 'M-Pesa', icon: Smartphone },
                          { id: 'bank_rtgs' as const, label: 'Bank EFT', icon: Landmark },
                          { id: 'pay_on_delivery' as const, label: 'On Delivery', icon: Truck }
                        ].map((pm) => {
                          const Icon = pm.icon;
                          const active = paymentMethod === pm.id;
                          return (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() => setPaymentMethod(pm.id)}
                              className={`p-2 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 cursor-pointer ${
                                active
                                  ? 'bg-[#121417] text-white border-[#121417]'
                                  : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 text-[#EA580C]" />
                              <span>{pm.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {totalCartItemsCount > 0 && !checkoutSuccess && (
              <div className="pt-4 border-t border-[#E5E7EB] space-y-3 mt-6">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Items Subtotal:</span>
                    <span className="font-mono font-semibold text-[#111827] tabular-nums">
                      {api.formatMoney(cartSubtotalKes * 100, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Dispatch & Offloading:</span>
                    <span className="font-mono font-semibold text-[#111827] tabular-nums">
                      {api.formatMoney(freightKes * 100, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#111827] pt-2 border-t border-[#E5E7EB]">
                    <span>Total Due:</span>
                    <span className="font-mono text-[#EA580C] tabular-nums">
                      {api.formatMoney(grandTotalKes * 100, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCompleteCheckout}
                  className="w-full py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Confirm Direct Order ({api.formatMoney(grandTotalKes * 100, currency)})
                </button>

                <p className="text-[11px] text-[#4B5563] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#4B5563] shrink-0" />
                  <span>Direct payment active. Optional Escrow Custody is preserved under Trust preview.</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
