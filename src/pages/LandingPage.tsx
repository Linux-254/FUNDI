/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LANDING PAGE
 * Compact mobile-first entry with travertine, marble & basalt material textures,
 * Rule-of-Thirds focal layout, varied scroll motion (DepthReveal, HorizontalDrift, StaggerGrid),
 * strict 4/3/2 paginated Bento showcase (max 3 data points per card), InstantEstimator with RatioWheel,
 * and Appflow/Payflow/Security summary.
 */

import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  CreditCard,
  Home,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { InstantEstimator } from '../components/estimator/InstantEstimator';
import { CONSTRUCTION_CATEGORIES, ConstructionCategory } from '../components/building/BuildingTypeGallery';
import { Pagination } from '../components/common/Pagination';
import { SEED_MARKETPLACE_ENTITIES, SEED_HOMES } from '../data/seedData';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { BuildingType, FundiHomeUnit, MarketplaceEntity, UserRole } from '../types';
import {
  DepthReveal,
  HorizontalDrift,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/ScrollPrimitives';

interface LandingPageProps {
  currency: 'KES' | 'USD';
  onSelectRole: (role: UserRole) => void;
}

type ShowcaseTab = 'buildings' | 'pros' | 'homes';

type DrawerItem =
  | { kind: 'building'; data: ConstructionCategory }
  | { kind: 'pro'; data: MarketplaceEntity; photo: string }
  | { kind: 'home'; data: FundiHomeUnit; photo: string };

const ARCH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const LandingPage: React.FC<LandingPageProps> = ({ currency, onSelectRole }) => {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [selectedTypology, setSelectedTypology] = useState<BuildingType>('Mansion or villa');
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>('buildings');
  const [page, setPage] = useState(1);
  const [drawerItem, setDrawerItem] = useState<DrawerItem | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  const proList = useMemo(
    () => SEED_MARKETPLACE_ENTITIES.filter((e) => e.category !== 'material' && e.category !== 'machinery'),
    []
  );

  const homeList = useMemo(() => SEED_HOMES, []);

  const PAGE_SIZE = 4;

  const activeItems = useMemo(() => {
    if (showcaseTab === 'buildings') return CONSTRUCTION_CATEGORIES;
    if (showcaseTab === 'pros') return proList;
    return homeList;
  }, [showcaseTab, proList, homeList]);

  const totalPages = Math.max(1, Math.ceil(activeItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedBuildings = CONSTRUCTION_CATEGORIES.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pagedPros = proList.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const pagedHomes = homeList.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSwitchTab = (tab: ShowcaseTab) => {
    setShowcaseTab(tab);
    setPage(1);
  };

  const fallbackProPhotos = [
    APP_IMAGES.heroBlueprint,
    APP_IMAGES.proContractorPortrait,
    APP_IMAGES.heroSkillsCraft,
    APP_IMAGES.siteInspectionFoundation,
  ];
  const fallbackHomePhotos = [
    APP_IMAGES.heroHomesTwilight,
    APP_IMAGES.projectKarenVilla,
    APP_IMAGES.projectKilimaniApartments,
    APP_IMAGES.projectModernApartments,
  ];

  const handleLoadTypologyInEstimator = (cat: ConstructionCategory) => {
    setSelectedTypology(cat.buildingTypeId);
    setDrawerItem(null);
    const el = document.getElementById('cost-estimator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-full overflow-x-clip surface-cement text-[#16181D]">
      {/* 1. COMPACT RULE-OF-THIRDS BASALT HERO */}
      <section ref={heroRef} className="relative surface-basalt-gradient text-white overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={shouldReduceMotion ? undefined : { y: heroBgY }}
        >
          <img
            src={APP_IMAGES.heroCranes}
            alt="Multi-storey construction site with tower cranes at dusk"
            className="w-full h-full object-cover object-center opacity-40"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#16191E] via-[#16191E]/86 to-[#16191E]/38 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#16191E] via-transparent to-transparent pointer-events-none" />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, ease: ARCH_EASE }}
              className="lg:col-span-8 space-y-3.5"
            >
              <span className="text-xs font-semibold text-[#DF551E] block">
                BuildGrid · Launching in Kenya, Built for Global Construction
              </span>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight leading-[1.06] text-white">
                Plan your build.
                <br />
                Hire verified pros.
                <br />
                <span className="text-[#DF551E]">Track &amp; buy homes.</span>
              </h1>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-xl">
                Estimate construction costs with AI, hire verified artisans with masked contacts, rent machinery, order materials, and browse homes via Paystack.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <Link
                  to="/app/projects/new"
                  onClick={() => onSelectRole('owner')}
                  className="px-5 py-3 bg-[#DF551E] hover:bg-[#C24515] text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <span>Start a Project Scope</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#cost-estimator"
                  className="px-5 py-3 bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <Calculator className="w-4 h-4 text-[#E5EFE8]" />
                  <span>Estimate Build Cost</span>
                </a>
              </div>
            </motion.div>

            {/* Symmetric 2x2 Quick Access Panel (4/12 Rule-of-Thirds Weight) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: ARCH_EASE }}
              className="lg:col-span-4 grid grid-cols-2 gap-2.5 text-xs"
            >
              <Link
                to="/marketplace?tab=freelancers"
                className="p-3 rounded-2xl glass-panel-dark hover:border-[#DF551E]/50 transition-colors flex flex-col justify-between min-h-[72px]"
              >
                <Users className="w-4 h-4 text-[#DF551E]" />
                <span className="font-semibold text-white mt-2">Verified Pros</span>
              </Link>
              <Link
                to="/marketplace?tab=materials"
                className="p-3 rounded-2xl glass-panel-dark hover:border-[#DF551E]/50 transition-colors flex flex-col justify-between min-h-[72px]"
              >
                <Sparkles className="w-4 h-4 text-[#E5EFE8]" />
                <span className="font-semibold text-white mt-2">Supply &amp; Plant</span>
              </Link>
              <Link
                to="/homes"
                className="p-3 rounded-2xl glass-panel-dark hover:border-[#DF551E]/50 transition-colors flex flex-col justify-between min-h-[72px]"
              >
                <Home className="w-4 h-4 text-[#DF551E]" />
                <span className="font-semibold text-white mt-2">Homes Market</span>
              </Link>
              <Link
                to="/dashboard"
                className="p-3 rounded-2xl glass-panel-dark hover:border-[#DF551E]/50 transition-colors flex flex-col justify-between min-h-[72px]"
              >
                <CreditCard className="w-4 h-4 text-[#4ADE80]" />
                <span className="font-semibold text-white mt-2">Site Dashboards</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. TRAVERTINE SHOWCASE: COMPACT MOBILE HORIZONTAL SLIDESHOW + 4/3/2 GRID */}
      <section className="surface-travertine py-5 sm:py-9 border-b border-[#16181D]/[0.06]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
            <HorizontalDrift direction="left">
              <span className="text-xs font-semibold text-[#DF551E]">
                Explore BuildGrid
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#16181D] mt-0.5">
                Buildings, Verified Pros &amp; Homes
              </h2>
            </HorizontalDrift>

            {/* Compact Segmented Pill Switch */}
            <HorizontalDrift direction="right" className="flex items-center justify-between sm:justify-end gap-2.5 flex-wrap">
              <div className="inline-flex items-center gap-1 surface-sage-mineral p-1 rounded-full">
                {[
                  { id: 'buildings' as const, label: 'Buildings' },
                  { id: 'pros' as const, label: 'Verified Pros' },
                  { id: 'homes' as const, label: 'Homes' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSwitchTab(t.id)}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                      showcaseTab === t.id
                        ? 'bg-[#171A1F] text-white'
                        : 'text-[#4A505C] hover:text-[#16181D]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <Link
                to={
                  showcaseTab === 'homes'
                    ? '/homes'
                    : showcaseTab === 'pros'
                    ? '/marketplace?tab=freelancers'
                    : '/knowledge-base'
                }
                className="text-xs font-semibold text-[#DF551E] hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </HorizontalDrift>
          </div>

          {/* Mobile Single-Line Horizontal Slideshow (2 cards visible) -> Tablet/Desktop Grid */}
          <StaggerGrid
            key={`${showcaseTab}-${safePage}`}
            className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 sm:gap-5 lg:gap-6 scrollbar-none"
          >
            {showcaseTab === 'buildings' &&
              pagedBuildings.map((cat) => (
                <StaggerItem
                  key={cat.id}
                  className="w-[46.5vw] min-w-[162px] max-w-[225px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                >
                  <button
                    type="button"
                    onClick={() => setDrawerItem({ kind: 'building', data: cat })}
                    className="arch-card w-full h-full text-left rounded-2xl p-2 sm:p-3 flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[10px] sm:text-[11px] font-mono tracking-tight px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-white/10 max-w-[calc(100%-16px)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                          <span className="truncate">{cat.kicker}</span>
                        </span>
                      </div>

                      <div className="pt-2.5 sm:pt-3.5 px-0.5 sm:px-1">
                        <h3 className="font-display font-semibold text-[13px] sm:text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                          {cat.title}
                        </h3>
                        <p className="text-[11px] sm:text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                          {cat.floors} · {cat.areaRange}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 px-0.5 sm:px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[11px] sm:text-[13px] font-medium tabular-nums text-[#16181D] truncate">
                        {api.formatMoney(cat.benchmarkKesSqm * 100, currency)} / m²
                      </span>
                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                    </div>
                  </button>
                </StaggerItem>
              ))}

            {showcaseTab === 'pros' &&
              pagedPros.map((pro, idx) => {
                const photo = fallbackProPhotos[idx % fallbackProPhotos.length] || pro.photo;
                const badgeText = api.maskLicenseBadge(pro.registrationBadge, pro.contactMasked);
                return (
                  <StaggerItem
                    key={pro.id}
                    className="w-[46.5vw] min-w-[162px] max-w-[225px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                  >
                    <button
                      type="button"
                      onClick={() => setDrawerItem({ kind: 'pro', data: pro, photo })}
                      className="arch-card w-full h-full text-left rounded-2xl p-2 sm:p-3 flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                          <img
                            src={photo}
                            alt={pro.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[10px] sm:text-[11px] font-mono tracking-tight px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-white/10 max-w-[calc(100%-16px)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                            <span className="truncate">{badgeText}</span>
                          </span>
                        </div>

                        <div className="pt-2.5 sm:pt-3.5 px-0.5 sm:px-1">
                          <h3 className="font-display font-semibold text-[13px] sm:text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                            {pro.title}
                          </h3>
                          <p className="text-[11px] sm:text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                            {pro.county} · {pro.category}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 px-0.5 sm:px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] sm:text-[13px] font-medium tabular-nums text-[#16181D] truncate">
                          {pro.rateDisplay.split('or')[0].trim()}
                        </span>
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      </div>
                    </button>
                  </StaggerItem>
                );
              })}

            {showcaseTab === 'homes' &&
              pagedHomes.map((home, idx) => {
                const photo = home.photos[0] || fallbackHomePhotos[idx % fallbackHomePhotos.length];
                const priceMinor =
                  home.intent === 'buy'
                    ? home.salePriceMinor || home.monthlyRentMinor
                    : home.intent === 'short_let'
                    ? home.nightlyRateMinor || home.monthlyRentMinor
                    : home.monthlyRentMinor;
                const intentWord =
                  home.intent === 'buy' ? 'For Sale' : home.intent === 'short_let' ? 'Short Let' : 'For Rent';
                return (
                  <StaggerItem
                    key={home.id}
                    className="w-[46.5vw] min-w-[162px] max-w-[225px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                  >
                    <button
                      type="button"
                      onClick={() => setDrawerItem({ kind: 'home', data: home, photo })}
                      className="arch-card w-full h-full text-left rounded-2xl p-2 sm:p-3 flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                          <img
                            src={photo}
                            alt={home.propertyName}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[10px] sm:text-[11px] font-mono tracking-tight px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-white/10 max-w-[calc(100%-16px)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                            <span className="truncate">{intentWord}</span>
                          </span>
                        </div>

                        <div className="pt-2.5 sm:pt-3.5 px-0.5 sm:px-1">
                          <h3 className="font-display font-semibold text-[13px] sm:text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                            {home.propertyName}
                          </h3>
                          <p className="text-[11px] sm:text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                            {home.areaNeighborhood}, {home.county} · {home.bedrooms ? `${home.bedrooms} Bed` : `${home.floorPlanSqm} m²`}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 px-0.5 sm:px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] sm:text-[13px] font-medium tabular-nums text-[#16181D] truncate">
                          {api.formatMoney(priceMinor, currency)}
                        </span>
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      </div>
                    </button>
                  </StaggerItem>
                );
              })}
          </StaggerGrid>

          <Pagination
            currentPage={safePage}
            totalItems={activeItems.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />

          <p className="text-[11px] text-[#4A505C] text-center">
            Verified professionals, site imagery, and property listings are published by independent providers; direct contacts unlock only after Paystack booking.
          </p>
        </div>
      </section>

      {/* 3. VEINED MARBLE ESTIMATOR BAND */}
      <section className="surface-marble py-4 sm:py-7 border-b border-[#16181D]/[0.06]">
        <DepthReveal className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <InstantEstimator currency={currency} selectedBuildingType={selectedTypology} />
        </DepthReveal>
      </section>

      {/* 4. SYMMETRIC RULE-OF-THIRDS APPFLOW, PAYFLOW & SECURITY ARCHITECTURE */}
      <section className="surface-cement py-5 sm:py-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
            <HorizontalDrift direction="left">
              <span className="text-xs font-semibold text-[#DF551E]">
                Platform Architecture
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#16181D] mt-0.5">
                How BuildGrid Runs End-to-End
              </h2>
            </HorizontalDrift>
            <HorizontalDrift direction="right">
              <Link
                to="/admin"
                className="px-3.5 py-2 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl transition-colors w-fit flex items-center gap-1.5 min-h-[36px]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>CTO Admin &amp; Architecture</span>
              </Link>
            </HorizontalDrift>
          </div>

          <StaggerGrid className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-3 md:gap-4 scrollbar-none">
            <StaggerItem className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none">
              <div className="h-full p-4 sm:p-5 rounded-2xl surface-sage-mineral space-y-2">
                <span className="text-xs font-bold text-[#16181D]">01 · Appflow</span>
                <h3 className="font-display font-bold text-sm sm:text-lg text-[#16181D]">
                  Plan, Match, Track &amp; Deliver
                </h3>
                <p className="text-xs text-[#4A505C] leading-relaxed">
                  Scope storeys and costs with AI, match verified professionals, order materials, and track schedules in one clean workspace.
                </p>
              </div>
            </StaggerItem>

            <StaggerItem className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none">
              <div className="h-full p-4 sm:p-5 rounded-2xl surface-card-stone space-y-2">
                <span className="text-xs font-bold text-[#DF551E]">02 · Payflow via Paystack</span>
                <h3 className="font-display font-bold text-sm sm:text-lg text-[#16181D]">
                  Direct Stage Payouts
                </h3>
                <p className="text-xs text-[#4A505C] leading-relaxed">
                  Stage milestones, machinery hires, material carts, and home holds settle cleanly via Paystack across M-Pesa, card, and bank transfer.
                </p>
              </div>
            </StaggerItem>

            <StaggerItem className="w-[74vw] max-w-[270px] shrink-0 snap-start md:w-auto md:max-w-none">
              <div className="h-full p-4 sm:p-5 rounded-2xl surface-basalt-gradient text-white space-y-2">
                <span className="text-xs font-bold text-[#E5EFE8] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#DF551E]" />
                  <span>03 · Security &amp; Access</span>
                </span>
                <h3 className="font-display font-bold text-sm sm:text-lg text-white">
                  Masked Contacts &amp; Rate Limits
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Pros stay protected with masked numbers until booked. AI, Paystack, and CTO Admin CRUD endpoints enforce sliding-window rate limits.
                </p>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* SLIDE-OVER DETAIL DRAWER */}
      <AnimatePresence>
        {drawerItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerItem(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: ARCH_EASE }}
              className="surface-marble w-full max-w-md h-full p-5 sm:p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-black/[0.06]">
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E]">
                      {drawerItem.kind === 'building'
                        ? drawerItem.data.kicker
                        : drawerItem.kind === 'pro'
                        ? `${drawerItem.data.county} · Verified Pro`
                        : `${drawerItem.data.areaNeighborhood}, ${drawerItem.data.county}`}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#16181D] mt-0.5">
                      {drawerItem.kind === 'building'
                        ? drawerItem.data.title
                        : drawerItem.kind === 'pro'
                        ? drawerItem.data.title
                        : drawerItem.data.propertyName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerItem(null)}
                    aria-label="Close detail drawer"
                    className="p-2 text-[#4A505C] hover:text-[#16181D] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="aspect-16/10 w-full rounded-2xl overflow-hidden bg-[#171A1F]">
                  <img
                    src={
                      drawerItem.kind === 'building' ? drawerItem.data.image : drawerItem.photo
                    }
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                {drawerItem.kind === 'building' && (
                  <div className="space-y-4 text-xs">
                    <p className="text-sm text-[#4A505C] leading-relaxed">
                      {drawerItem.data.description}
                    </p>
                    <div className="p-4 rounded-xl surface-card-stone space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Typical Storeys</span>
                        <strong className="text-[#16181D]">{drawerItem.data.floors}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Footprint Range</span>
                        <strong className="text-[#16181D]">{drawerItem.data.areaRange}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Guide Rate</span>
                        <strong className="text-[#DF551E] tabular-nums">
                          {api.formatMoney(drawerItem.data.benchmarkKesSqm * 100, currency)} / m²
                        </strong>
                      </div>
                    </div>
                    <ul className="space-y-1.5 text-[#4A505C]">
                      {drawerItem.data.specs.map((s) => (
                        <li key={s} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {drawerItem.kind === 'pro' && (
                  <div className="space-y-4 text-xs">
                    <p className="text-sm text-[#4A505C] leading-relaxed">{drawerItem.data.subtitle}</p>
                    <div className="p-4 rounded-xl surface-card-stone space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Verification</span>
                        <strong className="text-[#16A34A]">
                          {api.maskLicenseBadge(drawerItem.data.registrationBadge, drawerItem.data.contactMasked)}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Completed Projects</span>
                        <strong className="text-[#16181D] tabular-nums">
                          {drawerItem.data.completedProjectsCount}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Rating</span>
                        <strong className="text-[#16181D] tabular-nums">{drawerItem.data.rating} / 5</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Starting Rate</span>
                        <strong className="text-[#DF551E] tabular-nums">{drawerItem.data.rateDisplay}</strong>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#4A505C] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                      <span>Direct phone &amp; email stay masked until booked via Paystack.</span>
                    </p>
                  </div>
                )}

                {drawerItem.kind === 'home' && (
                  <div className="space-y-4 text-xs">
                    <p className="text-sm text-[#4A505C] leading-relaxed">
                      {drawerItem.data.summaryDescription || 'Verified residential listing with full inspection snapshot.'}
                    </p>
                    <div className="p-4 rounded-xl surface-card-stone space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Size &amp; Unit</span>
                        <strong className="text-[#16181D]">
                          {drawerItem.data.floorPlanSqm} m² · {drawerItem.data.unitNumber}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Water</span>
                        <strong className="text-[#16181D] truncate max-w-[200px]">
                          {drawerItem.data.amenities.waterReliability}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Power Backup</span>
                        <strong className="text-[#16181D]">{drawerItem.data.amenities.powerBackup}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-black/[0.06] flex items-center gap-2.5 mt-5">
                {drawerItem.kind === 'building' ? (
                  <button
                    type="button"
                    onClick={() => handleLoadTypologyInEstimator(drawerItem.data)}
                    className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer min-h-[44px]"
                  >
                    Load in Budget Calculator
                  </button>
                ) : drawerItem.kind === 'pro' ? (
                  <Link
                    to="/marketplace?tab=freelancers"
                    onClick={() => setDrawerItem(null)}
                    className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl transition-colors text-center min-h-[44px] flex items-center justify-center"
                  >
                    View Packages in Marketplace
                  </Link>
                ) : (
                  <Link
                    to="/homes"
                    onClick={() => setDrawerItem(null)}
                    className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl transition-colors text-center min-h-[44px] flex items-center justify-center"
                  >
                    Inspect &amp; Reserve in Homes
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
