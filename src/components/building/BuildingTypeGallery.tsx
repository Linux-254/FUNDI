/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDING TYPE GALLERY
 * Horizontally scrollable, glassmorphic gallery of high-quality construction category cards
 * with architectural overlay gradients, 3D tilt effects, and direct scoping triggers.
 */

import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Calculator, Layers, Building2, Home, Store, Shield } from 'lucide-react';
import { APP_IMAGES } from '../../lib/images';
import { TiltCard, RevealSection } from '../motion/ScrollPrimitives';
import { BuildingType } from '../../types';

export interface ConstructionCategory {
  id: string;
  buildingTypeId: BuildingType;
  title: string;
  kicker: string;
  image: string;
  floors: string;
  areaRange: string;
  benchmarkKesSqm: number;
  description: string;
  specs: string[];
}

export const CONSTRUCTION_CATEGORIES: ConstructionCategory[] = [
  {
    id: 'mansion-villa',
    buildingTypeId: 'Mansion or villa',
    title: 'Luxury Villas & Mansions',
    kicker: 'Bespoke Residential',
    image: APP_IMAGES.projectKarenVilla,
    floors: '1–4 Storeys',
    areaRange: '320–850 m²',
    benchmarkKesSqm: 72000,
    description: 'Reinforced concrete frame, cantilevered verandas, double-height voids, and luxury MEP solar integration.',
    specs: ['Substructure Raft/Pad', 'High-Spec Finishes', 'NCA Class 4+'],
  },
  {
    id: 'apartment-block',
    buildingTypeId: 'Apartment block',
    title: 'Multi-Storey Apartments',
    kicker: 'Urban Residential / Mixed',
    image: APP_IMAGES.projectModernApartments,
    floors: '4–24+ Storeys',
    areaRange: '1,200–8,500 m²',
    benchmarkKesSqm: 54000,
    description: 'Reinforced concrete shear walls, lift shafts, tailored per-floor 1BR, 2BR & 3BR mixes, and basement parking.',
    specs: ['Lift Core Engineering', 'Per-Floor Unit Mixes', 'NEMA & NCA Certified'],
  },
  {
    id: 'maisonette',
    buildingTypeId: 'Maisonette',
    title: 'Contemporary Maisonettes',
    kicker: 'Modern Family Living',
    image: APP_IMAGES.heroHomesTwilight,
    floors: '2 Storeys',
    areaRange: '200–380 m²',
    benchmarkKesSqm: 58000,
    description: 'Suspended first-floor slab, concealed pitched roof, ensuite bedrooms, open-plan kitchen, and integrated DSQ.',
    specs: ['Suspended RC Slab', 'Double Story Spatial', 'Fast Turnaround'],
  },
  {
    id: 'commercial-office',
    buildingTypeId: 'Office',
    title: 'Commercial & Mixed-Use',
    kicker: 'Business & Retail Hubs',
    image: APP_IMAGES.heroWorkspaceTower,
    floors: '4–50+ Storeys',
    areaRange: '2,500–18,000 m²',
    benchmarkKesSqm: 68000,
    description: 'Post-tensioned slabs, glass curtain walls, centralized HVAC, heavy plant, and dedicated generator vaults.',
    specs: ['Post-Tensioned Slabs', 'Curtain Wall Facade', 'Enterprise MEP'],
  },
  {
    id: 'rental-bedsitters',
    buildingTypeId: 'Rental units or bedsitters',
    title: 'Rental Bedsitters & High-Density',
    kicker: 'Maximum Yield Development',
    image: APP_IMAGES.projectKilimaniApartments,
    floors: '3–8 Storeys',
    areaRange: '450–2,800 m²',
    benchmarkKesSqm: 38000,
    description: 'Optimized vertical plumbing wet cores, hardwearing ceramic finishes, and multi-tenant sub-metering infrastructure.',
    specs: ['Plumbing Wet Cores', 'High Rental ROI', 'Direct Stage Funding'],
  },
  {
    id: 'bungalow',
    buildingTypeId: 'Bungalow',
    title: 'Contemporary Bungalows',
    kicker: 'Accessible Single-Level',
    image: APP_IMAGES.heroBlueprint,
    floors: '1 Storey',
    areaRange: '140–280 m²',
    benchmarkKesSqm: 48000,
    description: 'Continuous reinforced strip footing, wide wrap-around porches, zero stair bulkheads, and efficient roof trusses.',
    specs: ['Strip Foundation', 'Rapid Construction', 'Spacious Single-Story'],
  },
  {
    id: 'townhouse',
    buildingTypeId: 'Townhouse',
    title: 'Townhouse Gated Clusters',
    kicker: 'Gated Masterplans',
    image: APP_IMAGES.siteInspectionFoundation,
    floors: '2–3 Storeys',
    areaRange: '240–420 m²',
    benchmarkKesSqm: 62000,
    description: 'Acoustic party wall damping, uniform architectural facade, shared infrastructure, and paved stormwater drainage.',
    specs: ['Acoustic Party Walls', 'Masterplanned Scheme', 'Shared Utilities'],
  },
];

interface BuildingTypeGalleryProps {
  currency: 'KES' | 'USD';
  onSelectCategory?: (category: ConstructionCategory) => void;
}

export const BuildingTypeGallery: React.FC<BuildingTypeGalleryProps> = ({
  currency,
  onSelectCategory,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 380;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleSelect = (category: ConstructionCategory) => {
    if (onSelectCategory) {
      onSelectCategory(category);
    }
    // Smoothly scroll down to cost estimator if present on page
    const estimator = document.getElementById('cost-estimator');
    if (estimator) {
      estimator.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-14 sm:py-18 relative bg-[#121417] text-white overflow-hidden border-t border-b border-white/10">
      {/* Background Architectural Grid & Subtle Accent Glow */}
      <div className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-[500px] h-[350px] bg-gradient-accent-glow pointer-events-none rounded-full blur-3xl opacity-40" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Controls */}
        <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#EA580C] font-semibold">
              <Layers className="w-4 h-4" />
              <span>Project Typologies · Kenya &amp; Global Ready</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mt-1.5 tracking-tight">
              Engineered for every building scale
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-1.5 max-w-2xl leading-relaxed">
              Explore bespoke villas, multi-floor apartment mixes, or commercial towers. Select any category to view instant quantity-surveyor trade breakdowns.
            </p>
          </div>

          {/* Carousel Left/Right Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono text-gray-400 hidden sm:inline-block">
              Scroll gallery (7 categories)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-xl glass-panel-dark hover:bg-white/20 text-white border border-white/15 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('right')}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-xl glass-panel-dark hover:bg-white/20 text-white border border-white/15 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </RevealSection>

        {/* Horizontally Scrollable Glassmorphic Cards Gallery */}
        <div
          ref={scrollContainerRef}
          className="flex gap-5 overflow-x-auto pb-4 pt-2 scrollbar-none snap-x snap-mandatory scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {CONSTRUCTION_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="w-[300px] sm:w-[350px] shrink-0 snap-start h-full"
            >
              <TiltCard tiltMaxAngle={7} scaleHover={1.02} className="h-full">
                <div className="group h-full flex flex-col justify-between rounded-2xl glass-panel-dark border border-white/15 hover:border-[#EA580C]/80 transition-all duration-300 overflow-hidden shadow-xl shadow-black/40">
                  {/* Image & Architectural Gradient Overlay */}
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-[#0A0C0E]">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
                    />
                    {/* Multi-stop fade gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121417] via-[#121417]/70 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#121417]/60 via-transparent to-transparent" />
                    
                    {/* Top kicker and floors indicator */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono">
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[#EA580C] font-semibold border border-white/10">
                        {cat.kicker}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white font-semibold border border-white/10 tabular-nums">
                        {cat.floors}
                      </span>
                    </div>

                    {/* Bottom overlay benchmark rate */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-baseline justify-between text-xs font-mono">
                      <span className="text-gray-300 text-[11px] font-sans">Planning Benchmark</span>
                      <span className="text-white font-bold tabular-nums">
                        {currency === 'USD'
                          ? `$${Math.round(cat.benchmarkKesSqm / 130).toLocaleString()} / m²`
                          : `KES ${cat.benchmarkKesSqm.toLocaleString()} / m²`}
                      </span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white group-hover:text-[#EA580C] transition-colors line-clamp-1">
                        {cat.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mt-1">
                        <span>{cat.areaRange}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cat.floors}</span>
                      </div>
                      <p className="text-xs text-gray-300 mt-2.5 leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>

                    {/* Specs List without pill badges (clean editorial bullets) */}
                    <div className="pt-3 border-t border-white/10 space-y-1.5 text-[11px] text-gray-300">
                      {cat.specs.map((spec, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0" />
                          <span className="truncate">{spec}</span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Action Row */}
                    <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelect(cat)}
                        className="flex-1 py-2 px-3 bg-white/10 hover:bg-[#EA580C] text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Calculator className="w-3.5 h-3.5 text-[#EA580C] group-hover:text-white" />
                        <span>Estimate Cost</span>
                      </button>

                      <Link
                        to="/app/projects/new"
                        className="py-2 px-3 glass-panel-dark hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1 shrink-0"
                        title="Configure full project scope"
                      >
                        <span>Scope</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
