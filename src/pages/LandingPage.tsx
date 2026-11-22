/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * LANDING PAGE
 * Production-grade construction platform entry with atmospheric architectural hero,
 * horizontally scrollable glassmorphic building typologies gallery,
 * staggered Framer Motion animations, and 3D hover-tilt data dashboard cards.
 */

import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import {
  Building2,
  ArrowRight,
  Users,
  Truck,
  Package,
  Star,
  CheckCircle2,
  ShieldCheck,
  Calculator,
  Activity,
  Radio,
  FileCheck,
  Thermometer,
  Droplets,
  DollarSign,
  Layers,
} from 'lucide-react';
import { InstantEstimator } from '../components/estimator/InstantEstimator';
import { BuildingTypeGallery } from '../components/building/BuildingTypeGallery';
import { SEED_MARKETPLACE_ENTITIES, SEED_PROJECTS } from '../data/seedData';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { UserRole, BuildingType } from '../types';
import { RevealSection, StaggerGrid, StaggerItem, TiltCard } from '../components/motion/ScrollPrimitives';

interface LandingPageProps {
  currency: 'KES' | 'USD';
  onSelectRole: (role: UserRole) => void;
}

const ARCH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const LandingPage: React.FC<LandingPageProps> = ({ currency, onSelectRole }) => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [selectedTypology, setSelectedTypology] = useState<BuildingType>('Mansion or villa');

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroBgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  const handleDoorClick = (role: UserRole, targetPath: string) => {
    onSelectRole(role);
    navigate(targetPath);
  };

  return (
    <div className="w-full max-w-full overflow-x-clip bg-gradient-fade-subtle">
      {/* 1. ATMOSPHERIC ARCHITECTURAL HERO */}
      <section ref={heroRef} className="relative bg-[#121417] text-white overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={shouldReduceMotion ? undefined : { y: heroBgY, scale: heroBgScale }}
        >
          <img
            src={APP_IMAGES.heroCranes}
            alt="Active multi-storey construction site with tower cranes at sunset"
            className="w-full h-full object-cover object-center opacity-55"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#121417] via-[#121417]/88 to-[#121417]/40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121417] via-transparent to-[#121417]/45 pointer-events-none" />
        <div className="absolute inset-0 bg-arch-grid opacity-55 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: ARCH_EASE }}
              className="max-w-2xl space-y-6"
            >
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#EA580C] font-semibold">
                <span>Construction Platform · Kenya</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.07] text-white">
                Plan your build.
                <br />
                Hire verified pros.
                <br />
                <span className="text-[#EA580C]">Source direct.</span>
              </h1>

              <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed max-w-xl">
                Scope single-storey homes or multi-floor apartment blocks room by room, hire vetted architects, contractors, and fundis, and order cement, steel, and heavy machinery directly to your site.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to="/app/projects/new"
                  className="px-6 py-3.5 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#EA580C]/20 cursor-pointer"
                >
                  <span>Start a Project Scope</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/marketplace?tab=freelancers"
                  className="px-6 py-3.5 glass-panel-dark hover:bg-white/15 text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Browse Talent &amp; Supply</span>
                </Link>
              </div>
            </motion.div>

            {/* Hero Frosted Glass Summary Stack with 3D Hover Tilt */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: ARCH_EASE }}
              className="hidden lg:grid grid-cols-1 gap-3 w-[330px] shrink-0"
            >
              <TiltCard tiltMaxAngle={5} scaleHover={1.02}>
                <Link
                  to="/app/projects/new"
                  className="glass-panel-dark rounded-xl p-4 hover:border-[#EA580C]/60 transition-colors group block"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#EA580C]">
                    <span>01 · SCOPE &amp; BOQ</span>
                    <Calculator className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="font-display font-bold text-sm text-white mt-1.5">
                    Multi-Storey Unit &amp; Room Modeler
                  </div>
                  <div className="text-[11px] text-gray-300 mt-1">
                    1–60+ storeys · Per-floor house mixes &amp; m² costing
                  </div>
                </Link>
              </TiltCard>

              <TiltCard tiltMaxAngle={5} scaleHover={1.02}>
                <Link
                  to="/marketplace?tab=materials"
                  className="glass-panel-dark rounded-xl p-4 hover:border-white/30 transition-colors group block"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#4ADE80]">
                    <span>02 · DIRECT SUPPLY</span>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="font-display font-bold text-sm text-white mt-1.5">
                    Vetted Contractors &amp; Plant Hire
                  </div>
                  <div className="text-[11px] text-gray-300 mt-1">
                    NCA / BORAQS / EBK checks · Direct M-Pesa &amp; RTGS
                  </div>
                </Link>
              </TiltCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. ORANGE BENCHMARK STRIP */}
      <section className="bg-[#EA580C] text-white border-y border-[#C2410C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <StaggerItem>
              <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">1–50+ Floors</div>
              <div className="text-xs text-white/90 mt-0.5">Custom per-floor unit &amp; room sizing</div>
            </StaggerItem>
            <StaggerItem>
              <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">Stage Tranches</div>
              <div className="text-xs text-white/90 mt-0.5">Direct M-Pesa &amp; bank milestone schedules</div>
            </StaggerItem>
            <StaggerItem>
              <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">Fiverr-Style Pros</div>
              <div className="text-xs text-white/90 mt-0.5">Transparent packages &amp; verified profiles</div>
            </StaggerItem>
            <StaggerItem>
              <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">Direct Depot</div>
              <div className="text-xs text-white/90 mt-0.5">E-commerce materials &amp; plant hire</div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 3. HORIZONTALLY SCROLLABLE GLASSMORPHIC BUILDING TYPE GALLERY */}
      <BuildingTypeGallery
        currency={currency}
        onSelectCategory={(cat) => setSelectedTypology(cat.buildingTypeId)}
      />

      {/* 4. DATA DASHBOARD CARDS WITH STAGGERED FRAMER MOTION & HOVER-TILT */}
      <section className="relative py-16 bg-[#121417] text-white overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-arch-grid opacity-35 pointer-events-none" />
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#EA580C]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#EA580C] font-semibold">
                <Activity className="w-4 h-4 text-[#EA580C]" />
                <span>Live Site Telemetry &amp; Operations Dashboard</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-1">
                Real-time construction intelligence &amp; site data
              </h2>
              <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1 max-w-2xl leading-relaxed">
                Track active milestone tranches, concrete curing telemetry, biometric site muster rolls, and statutory certifications in Karen, Kilimani, and across Kenya.
              </p>
            </div>
            <Link
              to="/dashboard"
              className="px-4 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap w-fit flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#EA580C]/20"
            >
              <span>Open Role Dashboards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </RevealSection>

          {/* Staggered Grid of 4 Interactive Data Dashboard Cards with Hover Tilt */}
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Active Build 1 (Karen Luxury Residence) */}
            <StaggerItem>
              <TiltCard tiltMaxAngle={7} scaleHover={1.02} className="h-full">
                <Link
                  to="/app/projects/proj-karen-villa"
                  className="group rounded-2xl overflow-hidden glass-panel-dark border border-white/15 hover:border-[#EA580C]/80 transition-all flex flex-col justify-between h-full p-5 block"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#EA580C] font-semibold">SITE ACTIVE · KAREN</span>
                      <span className="text-[#4ADE80] font-bold">68% VERIFIED</span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base text-white group-hover:text-[#EA580C] transition-colors line-clamp-1">
                        Karen Villa (LR 330/512)
                      </h3>
                      <p className="text-xs text-gray-300 mt-0.5">2 Storeys · 480 m² · RC Columns</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#EA580C] to-[#16A34A] rounded-full w-[68%]" />
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5 text-xs font-mono">
                      <div className="flex justify-between text-gray-300">
                        <span>Baseline:</span>
                        <strong className="text-white">{api.formatMoney(4850000000, currency)}</strong>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span>Disbursed:</span>
                        <strong className="text-[#4ADE80]">{api.formatMoney(3298000000, currency)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-gray-400 font-mono text-[11px]">
                      <Thermometer className="w-3.5 h-3.5 text-[#EA580C]" />
                      <span>34.2°C Hydration</span>
                    </div>
                    <span className="text-[#EA580C] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Inspect →
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>

            {/* Card 2: Active Build 2 (Kilimani Heights Apartments) */}
            <StaggerItem>
              <TiltCard tiltMaxAngle={7} scaleHover={1.02} className="h-full">
                <Link
                  to="/app/projects/proj-karen-villa"
                  className="group rounded-2xl overflow-hidden glass-panel-dark border border-white/15 hover:border-[#EA580C]/80 transition-all flex flex-col justify-between h-full p-5 block"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#00E5FF] font-semibold">TOWER SLAB · KILIMANI</span>
                      <span className="text-[#EA580C] font-bold">34% VERIFIED</span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base text-white group-hover:text-[#EA580C] transition-colors line-clamp-1">
                        Kilimani Heights (LR 209/118)
                      </h3>
                      <p className="text-xs text-gray-300 mt-0.5">8 Storeys · 1,840 m² · Level 4</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#EA580C] rounded-full w-[34%]" />
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5 text-xs font-mono">
                      <div className="flex justify-between text-gray-300">
                        <span>Baseline:</span>
                        <strong className="text-white">{api.formatMoney(11200000000, currency)}</strong>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span>Disbursed:</span>
                        <strong className="text-[#00E5FF]">{api.formatMoney(3808000000, currency)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-gray-400 font-mono text-[11px]">
                      <Users className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>28 Crew On Site</span>
                    </div>
                    <span className="text-[#EA580C] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Inspect →
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>

            {/* Card 3: Direct Stage Milestone Payout Rail */}
            <StaggerItem>
              <TiltCard tiltMaxAngle={7} scaleHover={1.02} className="h-full">
                <div className="group rounded-2xl overflow-hidden glass-panel-dark border border-white/15 hover:border-[#EA580C]/80 transition-all flex flex-col justify-between h-full p-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#4ADE80] font-semibold">STAGE PAYMENT TRANCHE</span>
                      <span className="px-2 py-0.5 rounded bg-[#16A34A]/20 text-[#4ADE80] font-bold">READY</span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base text-white line-clamp-1">
                        Direct Milestone Payout Rail
                      </h3>
                      <p className="text-xs text-gray-300 mt-0.5">Ground Floor Columns &amp; Plinth Beam</p>
                    </div>

                    <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1.5 text-xs font-mono">
                      <div className="text-xs text-gray-400">Tranche Valuation:</div>
                      <div className="font-display font-bold text-xl text-white">
                        {api.formatMoney(320000000, currency)}
                      </div>
                      <div className="text-[10px] text-gray-400 pt-1 border-t border-white/10 flex justify-between">
                        <span>Contractor 85%</span>
                        <span>Fundi Pool 10%</span>
                        <span>Retention 5%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-gray-400">Direct M-Pesa / RTGS</span>
                    <Link
                      to="/trust"
                      className="text-[#EA580C] font-semibold hover:underline flex items-center gap-1"
                    >
                      <span>Security Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </TiltCard>
            </StaggerItem>

            {/* Card 4: Statutory Compliance & Quality Radar */}
            <StaggerItem>
              <TiltCard tiltMaxAngle={7} scaleHover={1.02} className="h-full">
                <div className="group rounded-2xl overflow-hidden glass-panel-dark border border-white/15 hover:border-[#EA580C]/80 transition-all flex flex-col justify-between h-full p-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#EA580C] font-semibold">STATUTORY RADAR</span>
                      <span className="text-[#4ADE80] font-bold">100% COMPLIANT</span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base text-white line-clamp-1">
                        Permits &amp; QA Compliance
                      </h3>
                      <p className="text-xs text-gray-300 mt-0.5">Independent Verifier Sign-off</p>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
                        <span className="text-gray-300 truncate text-[11px]">Nairobi County Approval</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
                      </div>
                      <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
                        <span className="text-gray-300 truncate text-[11px]">NEMA EIA License</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
                      </div>
                      <div className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between">
                        <span className="text-gray-300 truncate text-[11px]">NCA Registered Contractor</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-gray-400">BORAQS &amp; EBK Audited</span>
                    <Link
                      to="/safety"
                      className="text-[#EA580C] font-semibold hover:underline flex items-center gap-1"
                    >
                      <span>Audits</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </TiltCard>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 5. QUICK COST ESTIMATOR (CONNECTED TO BUILDING TYPE GALLERY) */}
      <RevealSection className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <InstantEstimator currency={currency} selectedBuildingType={selectedTypology} />
      </RevealSection>

      {/* 6. CORE PLATFORM PATHWAYS (FOUR DOORS WITH TILT CARDS) */}
      <RevealSection className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EA580C]">
              Built for every site role
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] mt-1">
              What do you need to get done?
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="text-xs font-semibold text-[#111827] hover:text-[#EA580C] flex items-center gap-1.5"
          >
            <span>Open role dashboards</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StaggerItem>
            <TiltCard tiltMaxAngle={5} scaleHover={1.02} className="h-full">
              <button
                type="button"
                onClick={() => handleDoorClick('owner', '/app/projects/new')}
                className="w-full h-full p-6 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#EA580C] hover:shadow-lg transition-all text-left flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EA580C]/10 text-[#EA580C] flex items-center justify-center mb-4">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Scope &amp; Build a Project
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                    Configure any number of storeys, unit mixes, and room dimensions to generate a cost schedule and hire your team.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold text-[#EA580C]">
                  <span>Open Project Builder</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard tiltMaxAngle={5} scaleHover={1.02} className="h-full">
              <button
                type="button"
                onClick={() => handleDoorClick('expert', '/marketplace?tab=freelancers')}
                className="w-full h-full p-6 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#121417] hover:shadow-lg transition-all text-left flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#121417] text-white flex items-center justify-center mb-4">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Hire Construction Talent
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                    Browse clear service packages from architects, structural engineers, contractors, and specialist fundis.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold text-[#111827]">
                  <span>Explore Talent Packages</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard tiltMaxAngle={5} scaleHover={1.02} className="h-full">
              <button
                type="button"
                onClick={() => handleDoorClick('supplier', '/marketplace?tab=machinery')}
                className="w-full h-full p-6 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#121417] hover:shadow-lg transition-all text-left flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#F7F7F5] text-[#111827] border border-[#E5E7EB] flex items-center justify-center mb-4">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Rent Heavy Machinery
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                    Reserve excavators, concrete mixers, cranes, compactors, and scaffolding with operator options and transparent daily rates.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold text-[#111827]">
                  <span>View Equipment Catalog</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard tiltMaxAngle={5} scaleHover={1.02} className="h-full">
              <button
                type="button"
                onClick={() => handleDoorClick('supplier', '/marketplace?tab=materials')}
                className="w-full h-full p-6 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#121417] hover:shadow-lg transition-all text-left flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#F7F7F5] text-[#111827] border border-[#E5E7EB] flex items-center justify-center mb-4">
                    <Package className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Order Building Materials
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">
                    Direct e-commerce ordering for structural cement, high-tensile rebar, machine-cut stone, river sand, and roofing.
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold text-[#111827]">
                  <span>Shop Materials Store</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </TiltCard>
          </StaggerItem>
        </StaggerGrid>
      </RevealSection>

      {/* 7. FREELANCE TALENT PREVIEW (FIVERR-STYLE) WITH TILT CARDS */}
      <section className="pb-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-3">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EA580C]">
              Service Packages
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] mt-1">
              Featured verified construction pros
            </h2>
          </div>
          <Link
            to="/marketplace?tab=freelancers"
            className="text-xs font-semibold text-[#111827] hover:text-[#EA580C] flex items-center gap-1"
          >
            <span>Browse all service gigs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </RevealSection>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SEED_MARKETPLACE_ENTITIES.slice(0, 4).map((entity, idx) => {
            const fallbackImgs = [
              APP_IMAGES.heroBlueprint,
              APP_IMAGES.proContractorPortrait,
              APP_IMAGES.heroSkillsCraft,
              APP_IMAGES.siteInspectionFoundation,
            ];
            return (
              <StaggerItem key={entity.id}>
                <TiltCard tiltMaxAngle={6} scaleHover={1.02} className="h-full">
                  <Link
                    to="/marketplace?tab=freelancers"
                    className="bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#EA580C] hover:shadow-lg overflow-hidden transition-all flex flex-col justify-between group h-full block"
                  >
                    <div>
                      <div className="aspect-4/3 w-full bg-[#121417] overflow-hidden">
                        <img
                          src={fallbackImgs[idx] || entity.photo}
                          alt={entity.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#111827] truncate">{entity.title}</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                        </div>
                        <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                          {entity.subtitle}
                        </p>
                        <div className="text-[11px] text-[#6B7280] flex items-center gap-1.5">
                          <Star className="w-3 h-3 text-[#EA580C] fill-[#EA580C]" />
                          <span className="font-mono font-semibold text-[#111827] tabular-nums">{entity.rating}</span>
                          <span>({entity.completedProjectsCount})</span>
                          <span>·</span>
                          <span className="truncate">{entity.county}</span>
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-3 border-t border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between text-xs">
                      <span className="text-[#6B7280]">Starting rate</span>
                      <span className="font-mono font-semibold text-[#111827] truncate max-w-[140px] tabular-nums">
                        {entity.rateDisplay.split('or')[0]}
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* 8. PAYMENT STRUCTURE TRANSPARENCY NOTE */}
      <RevealSection className="pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-[#121417] text-white rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/15 overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-arch-grid opacity-40 pointer-events-none" />
          <div className="relative space-y-2 max-w-2xl">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EA580C]">
              Direct Stage Payments · Flexible Terms
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Pay per verified construction milestone or material delivery
            </h3>
            <p className="text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
              Structure direct M-Pesa, bank RTGS, or pay-on-delivery schedules aligned with foundation, slab, roofing, and finishing stages. Optional escrow custody remains maintained in the platform architecture for future enterprise activation.
            </p>
          </div>
          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/app/projects/new"
              className="px-5 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs rounded-xl transition-colors text-center shadow-lg shadow-[#EA580C]/20"
            >
              Build Project Budget
            </Link>
            <Link
              to="/trust"
              className="px-5 py-3 glass-panel-dark hover:bg-white/15 text-white font-semibold text-xs rounded-xl transition-colors text-center"
            >
              Escrow Preview (Future)
            </Link>
          </div>
        </div>
      </RevealSection>
    </div>
  );
};
