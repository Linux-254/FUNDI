/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDGRID HOMES - Buy, Rent & Short-Let Property Marketplace
 * 2026 Bento UI: single-line search & horizontal pill filters, 4/3/2 paginated grid,
 * strict <=3 data points per card, AI Home Preference Finder, and slide-over inspection/Paystack drawer.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ShieldCheck,
  Check,
  X,
  SlidersHorizontal,
  Sparkles,
  CreditCard,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { api } from '../lib/api';
import { aiClient, AiHomeMatchResponse } from '../lib/ai';
import { APP_IMAGES } from '../lib/images';
import { FundiHomeUnit, HomeListingIntent, PropertyCategory } from '../types';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';
import { Pagination } from '../components/common/Pagination';

interface FundiHomesPageProps {
  currency: 'KES' | 'USD';
}

const INTENT_OPTIONS: Array<{ id: 'all' | HomeListingIntent; label: string }> = [
  { id: 'all', label: 'All Properties' },
  { id: 'buy', label: 'For Sale' },
  { id: 'rent', label: 'For Rent' },
  { id: 'short_let', label: 'Short Let' },
];

const CATEGORY_OPTIONS: Array<{ id: 'all' | PropertyCategory; label: string }> = [
  { id: 'all', label: 'All Types' },
  { id: 'apartment', label: 'Apartments' },
  { id: 'house_villa', label: 'Houses & Villas' },
  { id: 'townhouse', label: 'Townhouses' },
  { id: 'studio_bedsitter', label: 'Studios' },
  { id: 'commercial_space', label: 'Commercial' },
];

const PAGE_SIZE = 8;

export const FundiHomesPage: React.FC<FundiHomesPageProps> = ({ currency }) => {
  const [units, setUnits] = useState<FundiHomeUnit[]>([]);
  const [selectedIntent, setSelectedIntent] = useState<'all' | HomeListingIntent>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | PropertyCategory>('all');
  const [selectedCounty, setSelectedCounty] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [minPriceKes, setMinPriceKes] = useState<string>('');
  const [maxPriceKes, setMaxPriceKes] = useState<string>('');
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc'>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersSheetOpen, setFiltersSheetOpen] = useState(false);
  const [aiFinderOpen, setAiFinderOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // AI Home Finder State
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiHomeMatchResponse | null>(null);

  // Unified Slide-Over Drawer State
  const [drawerUnit, setDrawerUnit] = useState<FundiHomeUnit | null>(null);
  const [drawerMode, setDrawerMode] = useState<'inspect' | 'reserve'>('inspect');
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingReceipt, setBookingReceipt] = useState<{ reference: string; mode: string } | null>(null);

  useEffect(() => {
    api.getHomes().then(setUnits);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedIntent,
    selectedCategory,
    selectedCounty,
    verifiedOnly,
    minPriceKes,
    maxPriceKes,
    sortBy,
    searchQuery,
    aiResult,
  ]);

  const formatMoney = (minorUnits: number) => api.formatMoney(minorUnits, currency);

  const getPrimaryPriceMinor = (u: FundiHomeUnit): number => {
    if (u.intent === 'buy') return u.salePriceMinor || u.monthlyRentMinor;
    if (u.intent === 'short_let') return u.nightlyRateMinor || u.monthlyRentMinor;
    return u.monthlyRentMinor;
  };

  const getPriceUnitSuffix = (u: FundiHomeUnit): string => {
    if (u.intent === 'buy') return 'sale price';
    if (u.intent === 'short_let') return '/ night';
    return '/ month';
  };

  const getIntentLabel = (intent: HomeListingIntent): string => {
    if (intent === 'buy') return 'For Sale';
    if (intent === 'short_let') return 'Short Let';
    return 'For Rent';
  };

  const counties = useMemo(
    () => Array.from(new Set(units.map((u) => u.county))).sort(),
    [units]
  );

  const handleRunAiMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim() || units.length === 0) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const match = await aiClient.matchHomes({
        preferenceQuery: aiQuery.trim(),
        listings: units,
      });
      setAiResult(match);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'AI Home Finder could not run right now. Standard filters remain active.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const aiMatchMap = useMemo(() => {
    const map = new Map<string, { fitLabel: string; matchReason: string; rank: number }>();
    if (!aiResult?.matches) return map;
    aiResult.matches.forEach((m, idx) => {
      map.set(m.listingId, { fitLabel: m.fitLabel, matchReason: m.matchReason, rank: idx });
    });
    return map;
  }, [aiResult]);

  const filteredUnits = useMemo(() => {
    const minVal = minPriceKes ? Number(minPriceKes) : null;
    const maxVal = maxPriceKes ? Number(maxPriceKes) : null;

    const list = units.filter((u) => {
      if (selectedIntent !== 'all' && u.intent !== selectedIntent) return false;
      if (selectedCategory !== 'all' && u.propertyCategory !== selectedCategory) return false;
      if (selectedCounty !== 'all' && u.county !== selectedCounty) return false;
      if (verifiedOnly && !u.verifiedSeller) return false;

      const priceKes = getPrimaryPriceMinor(u) / 100;
      if (minVal !== null && !Number.isNaN(minVal) && priceKes < minVal) return false;
      if (maxVal !== null && !Number.isNaN(maxVal) && priceKes > maxVal) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${u.propertyName} ${u.areaNeighborhood} ${u.county} ${u.summaryDescription || ''} ${u.unitNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (aiResult && aiMatchMap.size > 0 && !aiMatchMap.has(u.id)) {
        return false;
      }
      return true;
    });

    if (aiResult && aiMatchMap.size > 0) {
      return [...list].sort(
        (a, b) => (aiMatchMap.get(a.id)?.rank ?? 99) - (aiMatchMap.get(b.id)?.rank ?? 99)
      );
    }

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => getPrimaryPriceMinor(a) - getPrimaryPriceMinor(b));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => getPrimaryPriceMinor(b) - getPrimaryPriceMinor(a));
    }
    return list;
  }, [
    units,
    selectedIntent,
    selectedCategory,
    selectedCounty,
    verifiedOnly,
    minPriceKes,
    maxPriceKes,
    searchQuery,
    sortBy,
    aiResult,
    aiMatchMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredUnits.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedUnits = filteredUnits.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleConfirmPaystackReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerUnit || !applicantName.trim() || !applicantEmail.trim()) return;

    setBookingSubmitting(true);
    setBookingError(null);
    try {
      const init = await aiClient.initializePaystack({
        email: applicantEmail.trim(),
        amountMinor: drawerUnit.holdingDepositMinor,
        currency,
        channel: 'mpesa_or_card',
        purpose: `Home Reservation: ${drawerUnit.propertyName} (${drawerUnit.unitNumber})`,
        metadata: {
          unitId: drawerUnit.id,
          applicantName: applicantName.trim(),
          intent: drawerUnit.intent,
        },
      });
      await aiClient.verifyPaystack(init.reference);
      await api.preBookHome(
        drawerUnit.id,
        applicantName.trim(),
        drawerUnit.holdingDepositMinor
      );
      setBookingReceipt({ reference: init.reference, mode: init.mode });
      const refreshed = await api.getHomes();
      setUnits(refreshed);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Unable to start Paystack reservation.'
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  const fallbackPhotos = [
    APP_IMAGES.heroHomesTwilight,
    APP_IMAGES.projectKarenVilla,
    APP_IMAGES.projectKilimaniApartments,
    APP_IMAGES.projectModernApartments,
  ];

  const resetAllFilters = () => {
    setSelectedIntent('all');
    setSelectedCategory('all');
    setSelectedCounty('all');
    setVerifiedOnly(false);
    setMinPriceKes('');
    setMaxPriceKes('');
    setSearchQuery('');
    setAiResult(null);
    setAiQuery('');
    setAiError(null);
  };

  const openUnitDrawer = (unit: FundiHomeUnit) => {
    setDrawerUnit(unit);
    setDrawerMode('inspect');
    setBookingReceipt(null);
    setBookingError(null);
  };

  return (
    <div className="min-h-screen surface-cement w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="BuildGrid Homes · Buy, Rent & Short Let"
        title="Verified Homes & Properties"
        subtitle="Browse apartments, houses, townhouses, and short stays. Filter cleanly and hold a viewing via Paystack."
        imageSrc={APP_IMAGES.heroHomesTwilight}
        imageAlt="Modern residential properties illuminated at dusk"
        metrics={[
          { label: 'Properties', value: `${units.length} Active`, hint: 'Buy · Rent · Short Let' },
          { label: 'Booking', value: 'Paystack', hint: 'M-Pesa & Card checkout', accent: 'orange' },
        ]}
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Single-Line Floating Filter Bar */}
        <div className="rounded-2xl bg-[#FBF9F5]/95 backdrop-blur-md border border-[#16181D]/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_20px_rgba(22,24,29,0.04)] p-2 flex flex-col lg:flex-row lg:items-center gap-2">
          {/* Compact Segmented Intent Tabs */}
          <div className="inline-flex items-center gap-1 bg-[#EFECE5] p-1 rounded-xl overflow-x-auto scrollbar-none shrink-0">
            {INTENT_OPTIONS.map((opt) => {
              const active = selectedIntent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedIntent(opt.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-[#171A1F] text-white'
                      : 'text-[#4A505C] hover:text-[#16181D]'
                  }`}
                >
                  {opt.id === 'all' ? 'All' : opt.label}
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
              placeholder="Search neighbourhood, estate, or house title..."
              className="w-full h-11 pl-10 pr-4 text-xs sm:text-sm bg-white border border-[#16181D]/[0.08] rounded-full focus:outline-hidden focus:border-[#DF551E]"
            />
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setAiFinderOpen((v) => !v)}
              className={`h-11 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap border ${
                aiFinderOpen || aiResult
                  ? 'bg-[#171A1F] text-white border-[#171A1F]'
                  : 'bg-white border-[#16181D]/[0.08] text-[#16181D] hover:border-[#DF551E]/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#DF551E]" />
              <span>AI Match</span>
            </button>

            <button
              type="button"
              onClick={() => setFiltersSheetOpen(true)}
              className="h-11 px-4 rounded-full bg-white border border-[#16181D]/[0.08] hover:border-[#16181D]/25 text-xs font-semibold text-[#16181D] flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DF551E]" />
              <span>All Filters</span>
              {(selectedCategory !== 'all' ||
                selectedCounty !== 'all' ||
                verifiedOnly ||
                minPriceKes ||
                maxPriceKes ||
                sortBy !== 'recommended') && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#DF551E]" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible AI Home Finder Bar */}
        <AnimatePresence>
          {(aiFinderOpen || aiResult || aiError) && (
            <motion.form
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleRunAiMatch}
              className="surface-basalt-gradient text-white rounded-2xl p-4 border border-white/10 space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Describe your ideal home (e.g. 2 bedroom apartment to buy under 15M, or short let in Ruaka)..."
                  className="flex-1 h-11 px-4 rounded-full bg-white/10 border border-white/10 text-xs sm:text-sm text-white placeholder:text-gray-400 focus:outline-hidden focus:border-[#DF551E]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    disabled={aiLoading || !aiQuery.trim()}
                    className="h-11 px-5 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-full transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{aiLoading ? 'Matching...' : 'Find Matches'}</span>
                  </button>
                  {aiResult && (
                    <button
                      type="button"
                      onClick={() => {
                        setAiResult(null);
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

              {aiResult && (
                <div className="p-2.5 rounded-xl bg-white/[0.06] text-xs text-gray-200">
                  <strong className="text-[#4ADE80]">AI Match Summary:</strong> {aiResult.summary}
                </div>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {/* ARCHITECTURAL 4/3/2/1 GRID (STRICT MAX 3 DATA POINTS PER CARD) */}
        {filteredUnits.length === 0 ? (
          <div className="arch-card rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#16181D]">
              No properties match those filters right now.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2.5 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer min-h-[44px]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
            {pagedUnits.map((unit, idx) => {
              const imgSrc = unit.photos[0] || fallbackPhotos[idx % fallbackPhotos.length];
              const primaryPriceMinor = getPrimaryPriceMinor(unit);
              const badgeLabel = unit.verifiedSeller
                ? `${getIntentLabel(unit.intent)} · Verified`
                : getIntentLabel(unit.intent);

              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => openUnitDrawer(unit)}
                  className="arch-card w-full h-full text-left rounded-2xl p-3 flex flex-col justify-between group cursor-pointer"
                >
                  {/* 1. Media Frame + Single Top-Left Glass Pill */}
                  <div>
                    <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                      <img
                        src={imgSrc}
                        alt={unit.propertyName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            fallbackPhotos[idx % fallbackPhotos.length];
                        }}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[11px] font-mono tracking-tight px-2.5 py-1 rounded-full border border-white/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                        <span>{badgeLabel}</span>
                      </span>
                    </div>

                    {/* 2. Editorial Title Block */}
                    <div className="pt-3.5 px-1">
                      <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                        {unit.propertyName}
                      </h3>
                      <p className="text-[13px] text-[#4A505C] line-clamp-1 mt-0.5">
                        {unit.areaNeighborhood}, {unit.county} ·{' '}
                        {unit.bedrooms ? `${unit.bedrooms} Bed` : `${unit.floorPlanSqm} m²`}
                      </p>
                    </div>
                  </div>

                  {/* 3. Monospace Action Footer */}
                  <div className="mt-3 pt-2.5 px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-2">
                    <span className="font-mono text-[13px] font-medium tabular-nums text-[#16181D]">
                      {formatMoney(primaryPriceMinor)}
                      {unit.intent === 'buy' ? '' : ` ${getPriceUnitSuffix(unit)}`}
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
          totalItems={filteredUnits.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />

        <p className="text-[11px] text-[#4A505C] text-center">
          Property details and viewing checklists are provided by verified owners and agents; BuildGrid is not liable for independent property defects.
        </p>
      </div>

      {/* Price, Region & Verified Filter Slide-Over Sheet */}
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
                    aria-label="Close property filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <span className="font-semibold text-[#16181D] block mb-2">Property Type</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#171A1F] text-white'
                              : 'bg-[#F4F3EF] text-[#4A505C] hover:text-[#16181D]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="homes-sort-select" className="font-semibold text-[#16181D] block mb-1.5">
                    Sort Order
                  </label>
                  <select
                    id="homes-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'recommended' | 'price_asc' | 'price_desc')}
                    className="w-full px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] text-xs font-medium text-[#16181D] min-h-[44px]"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="homes-county-select" className="font-semibold text-[#16181D] block mb-1.5">
                    Region
                  </label>
                  <select
                    id="homes-county-select"
                    value={selectedCounty}
                    onChange={(e) => setSelectedCounty(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] text-xs font-medium text-[#16181D] min-h-[44px]"
                  >
                    <option value="all">All Locations ({units.length})</option>
                    {counties.map((c) => (
                      <option key={c} value={c}>
                        {c} ({units.filter((u) => u.county === c).length})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="font-semibold text-[#16181D] block">Price Range (KES)</span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={minPriceKes}
                      onChange={(e) => setMinPriceKes(e.target.value)}
                      placeholder="Min"
                      className="w-full px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] text-xs min-h-[42px]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={maxPriceKes}
                      onChange={(e) => setMaxPriceKes(e.target.value)}
                      placeholder="Max"
                      className="w-full px-3 py-2.5 rounded-xl border border-black/10 bg-[#F4F3EF] text-xs min-h-[42px]"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F4F3EF] cursor-pointer min-h-[46px]">
                  <span className="flex items-center gap-2 font-semibold text-[#16181D]">
                    <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                    <span>Verified Sellers Only</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="accent-[#16A34A] w-4 h-4"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-black/[0.06] flex gap-2">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-3 border border-black/10 text-xs font-semibold rounded-xl cursor-pointer min-h-[44px]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersSheetOpen(false)}
                  className="flex-1 py-3 bg-[#DF551E] text-white text-xs font-bold rounded-xl cursor-pointer min-h-[44px]"
                >
                  Show {filteredUnits.length} Homes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UNIFIED PROPERTY INSPECTION & PAYSTACK RESERVATION SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {drawerUnit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerUnit(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="surface-marble w-full max-w-lg h-full p-5 sm:p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[#DF551E]">
                      {getIntentLabel(drawerUnit.intent)} · {drawerUnit.areaNeighborhood}, {drawerUnit.county}
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#16181D] mt-0.5">
                      {drawerUnit.propertyName} · {drawerUnit.unitNumber}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerUnit(null)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close property drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Mode Toggle */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4F3EF] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setDrawerMode('inspect')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer min-h-[40px] ${
                      drawerMode === 'inspect' ? 'bg-[#1A1D22] text-white' : 'text-[#4E5460]'
                    }`}
                  >
                    Inspection &amp; Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerMode('reserve')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer min-h-[40px] ${
                      drawerMode === 'reserve' ? 'bg-[#DF551E] text-white' : 'text-[#4E5460]'
                    }`}
                  >
                    Reserve via Paystack
                  </button>
                </div>

                {drawerMode === 'inspect' ? (
                  <div className="space-y-4">
                    <div className="aspect-16/10 rounded-2xl overflow-hidden bg-[#1A1D22]">
                      <img
                        src={drawerUnit.photos[0] || APP_IMAGES.heroHomesTwilight}
                        alt={drawerUnit.propertyName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="font-display font-extrabold text-2xl text-[#16A34A] tabular-nums">
                        {formatMoney(getPrimaryPriceMinor(drawerUnit))}
                      </span>
                      <span className="text-xs text-[#4E5460]">
                        {drawerUnit.bedrooms ? `${drawerUnit.bedrooms} Bed · ` : ''}
                        {drawerUnit.floorPlanSqm} m²
                      </span>
                    </div>

                    {aiMatchMap.has(drawerUnit.id) && (
                      <div className="p-3 rounded-xl bg-[#E6EFE9] text-xs text-[#16181D]">
                        <strong className="text-[#16A34A]">{aiMatchMap.get(drawerUnit.id)?.fitLabel}:</strong>{' '}
                        {aiMatchMap.get(drawerUnit.id)?.matchReason}
                      </div>
                    )}

                    {drawerUnit.summaryDescription && (
                      <p className="text-xs sm:text-sm text-[#4E5460] leading-relaxed">
                        {drawerUnit.summaryDescription}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F4F3EF] text-xs">
                      <div>
                        <span className="text-[#4E5460] block">Water</span>
                        <strong className="text-[#16181D]">{drawerUnit.amenities.waterReliability}</strong>
                      </div>
                      <div>
                        <span className="text-[#4E5460] block">Power Backup</span>
                        <strong className="text-[#16181D]">{drawerUnit.amenities.powerBackup}</strong>
                      </div>
                      <div>
                        <span className="text-[#4E5460] block">Parking</span>
                        <strong className="text-[#16181D]">{drawerUnit.amenities.parking}</strong>
                      </div>
                      <div>
                        <span className="text-[#4E5460] block">Seller Privacy</span>
                        <strong className="text-[#16A34A]">{drawerUnit.sellerDisplayName}</strong>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-[#16181D] block">
                        Property Inspection Checklist
                      </span>
                      {drawerUnit.inspectionChecklist.map((chk, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#F4F3EF] flex items-start justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#16181D] block">{chk.item}</span>
                            <span className="text-[11px] text-[#4E5460]">{chk.notes}</span>
                          </div>
                          <span className="text-[11px] font-bold text-[#16A34A] shrink-0">
                            {chk.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : bookingReceipt ? (
                  <div className="py-10 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center mx-auto">
                      <Check className="w-6 h-6" />
                    </div>
                    <h4 className="font-display font-bold text-xl text-[#16181D]">
                      Reservation Confirmed via Paystack
                    </h4>
                    <p className="text-xs text-[#4E5460] leading-relaxed">
                      Your Paystack hold ({formatMoney(drawerUnit.holdingDepositMinor)}) for{' '}
                      <strong>{drawerUnit.propertyName}</strong> is recorded under{' '}
                      <strong>{bookingReceipt.reference}</strong>. Direct seller contact details are unlocked.
                    </p>
                  </div>
                ) : (
                  <form id="home-reserve-form" onSubmit={handleConfirmPaystackReservation} className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[#F4F3EF] text-xs space-y-2">
                      <div className="flex justify-between font-semibold text-[#16181D]">
                        <span>Paystack Viewing Hold Deposit</span>
                        <span className="text-[#DF551E] tabular-nums">
                          {formatMoney(drawerUnit.holdingDepositMinor)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#4E5460]">
                        <span>Listed Price ({getIntentLabel(drawerUnit.intent)})</span>
                        <span className="tabular-nums">{formatMoney(getPrimaryPriceMinor(drawerUnit))}</span>
                      </div>
                    </div>

                    {bookingError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                        {bookingError}
                      </div>
                    )}

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#16181D] mb-1">
                          Your Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="e.g., Kevin Otieno"
                          className="w-full px-3.5 py-2.5 text-xs border border-black/10 bg-[#F4F3EF] rounded-xl min-h-[44px]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#16181D] mb-1">
                          Email for Paystack Receipt
                        </label>
                        <input
                          type="email"
                          required
                          value={applicantEmail}
                          onChange={(e) => setApplicantEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full px-3.5 py-2.5 text-xs border border-black/10 bg-[#F4F3EF] rounded-xl min-h-[44px]"
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>

              <div className="pt-5 border-t border-black/[0.06] mt-6">
                {drawerMode === 'inspect' ? (
                  <button
                    type="button"
                    onClick={() => setDrawerMode('reserve')}
                    className="w-full py-3 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {drawerUnit.intent === 'buy'
                        ? 'Hold Viewing via Paystack'
                        : drawerUnit.intent === 'short_let'
                        ? 'Book Stay via Paystack'
                        : 'Reserve Unit via Paystack'}
                    </span>
                  </button>
                ) : !bookingReceipt ? (
                  <button
                    type="submit"
                    form="home-reserve-form"
                    disabled={bookingSubmitting}
                    className="w-full py-3 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {bookingSubmitting ? 'Connecting to Paystack...' : 'Pay Hold Deposit via Paystack'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDrawerUnit(null)}
                    className="w-full py-3 bg-[#1A1D22] text-white text-xs font-bold rounded-xl cursor-pointer min-h-[46px]"
                  >
                    Done
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
