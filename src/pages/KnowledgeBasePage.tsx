/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDGRID DOCUMENTATION & BUILD GUIDE
 * Apple Developer Documentation-inspired anatomy:
 * Sticky left topic index on desktop + scannable horizontal strip on mobile,
 * clean breadcrumb header, 4/3/2 paginated documentation cards on textured stone,
 * and structured slide-over specification & interactive calculator drawer.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ShieldCheck,
  FileText,
  Scale,
  HardHat,
  Truck,
  Layers,
  Calculator,
  AlertTriangle,
  X,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { api } from '../lib/api';
import { KnowledgeBaseData, SectorPack } from '../types';
import { IndicativeBadge } from '../components/common/IndicativeBadge';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, StaggerGrid, StaggerItem, TiltCard } from '../components/motion/ScrollPrimitives';
import { Pagination } from '../components/common/Pagination';

type DocFieldFilter =
  | 'all'
  | 'buildings'
  | 'permits'
  | 'materials'
  | 'machinery'
  | 'safety'
  | 'agencies';

interface DocCardItem {
  id: string;
  field: Exclude<DocFieldFilter, 'all'>;
  categoryLabel: string;
  title: string;
  preview: string;
  kind:
    | 'sector'
    | 'nca_calc'
    | 'rebar_calc'
    | 'fees'
    | 'checklist'
    | 'cement'
    | 'aggregates'
    | 'machinery_rates'
    | 'safety_signs'
    | 'safety_ppe'
    | 'agencies_dir';
  sectorData?: SectorPack;
}

const PAGE_SIZE = 6;

export const KnowledgeBasePage: React.FC = () => {
  const [kb, setKb] = useState<KnowledgeBaseData | null>(null);
  const [activeField, setActiveField] = useState<DocFieldFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDoc, setActiveDoc] = useState<DocCardItem | null>(null);
  const [checklistStageFilter, setChecklistStageFilter] = useState<
    'all' | 'before' | 'during' | 'after' | 'lifecycle'
  >('all');

  const [rebarDiameter, setRebarDiameter] = useState<number>(12);
  const [rebarLengthM, setRebarLengthM] = useState<number>(12);
  const [rebarQuantity, setRebarQuantity] = useState<number>(50);
  const [projectValueInput, setProjectValueInput] = useState<number>(18500000);

  useEffect(() => {
    api.getKnowledgeBase().then(setKb);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeField, searchQuery]);

  const docCards = useMemo<DocCardItem[]>(() => {
    if (!kb) return [];

    return [
      {
        id: 'tool-nca-calc',
        field: 'permits',
        categoryLabel: 'Permits & NCA',
        title: 'NCA Class & 0.5% Levy Calculator',
        preview: 'Check required NCA contractor tier and statutory 0.5% levy by project budget.',
        kind: 'nca_calc',
      },
      {
        id: 'tool-rebar-calc',
        field: 'materials',
        categoryLabel: 'Materials & Steel',
        title: 'BS 4449 Steel Rebar Calculator',
        preview: 'Calculate bar tonnage and market cost for D8 to D32 reinforcement steel.',
        kind: 'rebar_calc',
      },
      {
        id: 'doc-statutory-fees',
        field: 'permits',
        categoryLabel: 'Permits & NCA',
        title: 'County, NEMA & NCA Fee Benchmarks',
        preview: 'Reference rates for county plan submission, NEMA EIA, and statutory approvals.',
        kind: 'fees',
      },
      {
        id: 'doc-lifecycle-checklist',
        field: 'permits',
        categoryLabel: 'Permits & NCA',
        title: 'Before, During & Handover Checklists',
        preview: 'Every blocking permit and occupation sign-off across the full build lifecycle.',
        kind: 'checklist',
      },
      {
        id: 'doc-cement-grades',
        field: 'materials',
        categoryLabel: 'Materials & Steel',
        title: 'Cement Grades (22.5, 32.5 & 42.5)',
        preview: 'Which cement strength belongs in mortar, slabs, columns, and foundations.',
        kind: 'cement',
      },
      {
        id: 'doc-stone-sand',
        field: 'materials',
        categoryLabel: 'Materials & Steel',
        title: 'Quarry Stone, Sand & Ballast Rates',
        preview: 'Machine-cut Ndarugo stone, washed river sand, and 20mm ballast guides.',
        kind: 'aggregates',
      },
      {
        id: 'doc-machinery-rates',
        field: 'machinery',
        categoryLabel: 'Machinery Rates',
        title: 'Plant & Equipment Hire Benchmarks',
        preview: 'Daily/hourly guide rates and DOSHS safety certificates for heavy equipment.',
        kind: 'machinery_rates',
      },
      {
        id: 'doc-safety-signs',
        field: 'safety',
        categoryLabel: 'Site Safety',
        title: 'OSHA Bilingual Site Signage (EN/SW)',
        preview: 'Mandatory English & Kiswahili hazard notices and site demarcation rules.',
        kind: 'safety_signs',
      },
      {
        id: 'doc-safety-ppe',
        field: 'safety',
        categoryLabel: 'Site Safety',
        title: 'PPE Matrix & Critical Hazard Controls',
        preview: 'DOSHS protective gear standards and trench, scaffold, and electrical protocols.',
        kind: 'safety_ppe',
      },
      {
        id: 'doc-agencies-dir',
        field: 'agencies',
        categoryLabel: 'Agencies',
        title: '24 Statutory Agencies Directory',
        preview: 'Who issues each building permit, environmental license, and utility clearance.',
        kind: 'agencies_dir',
      },
      ...kb.sectorPacks.map((sector) => ({
        id: sector.id,
        field: 'buildings' as const,
        categoryLabel: 'Building Types',
        title: sector.label,
        preview: `${sector.types.slice(0, 3).join(', ')} · ${(sector.milestoneTemplate || []).length} stage gates.`,
        kind: 'sector' as const,
        sectorData: sector,
      })),
    ];
  }, [kb]);

  const filteredDocs = useMemo(() => {
    return docCards.filter((doc) => {
      if (activeField !== 'all' && doc.field !== activeField) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.preview.toLowerCase().includes(q) ||
          doc.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [docCards, activeField, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedDocs = filteredDocs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (!kb) {
    return (
      <div className="min-h-screen surface-cement flex items-center justify-center p-8">
        <div className="flex items-center gap-3 text-xs font-semibold text-[#16181D]">
          <div className="w-4 h-4 border-2 border-[#DF551E] border-t-transparent rounded-full animate-spin" />
          <span>Loading Build Documentation...</span>
        </div>
      </div>
    );
  }

  const rebarCalc = api.calculateSteelWeight(rebarDiameter, rebarLengthM);
  const totalRebarWeightKg = Number((rebarCalc.kgPerMetre * rebarLengthM * rebarQuantity).toFixed(2));
  const totalRebarTonnes = Number((totalRebarWeightKg / 1000).toFixed(3));
  const estRebarPriceMinKes = Math.round(totalRebarTonnes * kb.reinforcementSteel.bulkKesPerTonne.min);
  const estRebarPriceMaxKes = Math.round(totalRebarTonnes * kb.reinforcementSteel.bulkKesPerTonne.max);

  const ncaLevyCalc = api.calculateNcaLevy(projectValueInput);
  const requiredNcaClass =
    kb.ncaClassLimits
      .slice()
      .reverse()
      .find((lim) => {
        if (lim.contractValueLimitKes === 'Unlimited') return true;
        return projectValueInput <= lim.contractValueLimitKes;
      }) || kb.ncaClassLimits[0];

  const filteredChecklist = kb.documentChecklist.filter(
    (item) => checklistStageFilter === 'all' || item.stage === checklistStageFilter
  );

  const topicGroups: Array<{
    groupTitle: string;
    topics: Array<{ id: DocFieldFilter; label: string; icon: React.ComponentType<{ className?: string }> }>;
  }> = [
    {
      groupTitle: 'Overview',
      topics: [{ id: 'all', label: 'All Documentation', icon: Layers }],
    },
    {
      groupTitle: 'Building & Permits',
      topics: [
        { id: 'buildings', label: 'Building Typologies', icon: Layers },
        { id: 'permits', label: 'Permits & NCA Levy', icon: Scale },
        { id: 'agencies', label: 'Statutory Agencies', icon: FileText },
      ],
    },
    {
      groupTitle: 'Materials, Plant & Safety',
      topics: [
        { id: 'materials', label: 'Materials & Steel', icon: Calculator },
        { id: 'machinery', label: 'Machinery Rates', icon: Truck },
        { id: 'safety', label: 'Site Safety (OSHA)', icon: HardHat },
      ],
    },
  ];

  const allTopics = topicGroups.flatMap((g) => g.topics);
  const activeTopicLabel = allTopics.find((t) => t.id === activeField)?.label || 'All Documentation';

  return (
    <div className="min-h-screen surface-cement text-[#16181D] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="BuildGrid Documentation"
        title="Construction Guides, Permits & Rates"
        subtitle="Apple-style structured reference for building specs, NCA levy calculators, material benchmarks, and site safety."
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="Architectural planning and regulatory documentation"
        metrics={[
          { label: 'Topics', value: `${docCards.length} Specs`, hint: 'Interactive guides' },
          { label: 'Agencies', value: '24 Listed', hint: 'BORAQS · EBK · NCA', accent: 'orange' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Apple-Style Sticky Left Sidebar Index (Desktop) */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 surface-card-stone rounded-2xl p-4 space-y-5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#4A505C] absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter docs..."
                className="w-full pl-8 pr-3 py-2 text-xs surface-travertine border border-black/[0.08] rounded-xl focus:outline-hidden focus:border-[#DF551E]"
              />
            </div>

            {topicGroups.map((group) => (
              <div key={group.groupTitle} className="space-y-1">
                <div className="text-[11px] font-semibold text-[#4A505C] px-2.5 pb-1">
                  {group.groupTitle}
                </div>
                {group.topics.map((topic) => {
                  const Icon = topic.icon;
                  const active = activeField === topic.id;
                  const count =
                    topic.id === 'all'
                      ? docCards.length
                      : docCards.filter((d) => d.field === topic.id).length;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setActiveField(topic.id)}
                      className={`w-full px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#171A1F] text-white font-semibold'
                          : 'text-[#16181D] hover:bg-black/[0.04]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#DF551E]' : 'text-[#4A505C]'}`} />
                        <span className="truncate">{topic.label}</span>
                      </span>
                      <span className={`text-[11px] tabular-nums ${active ? 'text-gray-300' : 'text-[#4A505C]'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>

          {/* Right Documentation Canvas */}
          <div className="lg:col-span-9 space-y-5">
            {/* Mobile Search + Horizontal Topic Pills */}
            <div className="lg:hidden space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4A505C] absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search permits, steel, cement, safety..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs surface-card-stone rounded-xl focus:outline-hidden focus:border-[#DF551E] min-h-[42px]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
                {allTopics.map((topic) => {
                  const active = activeField === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setActiveField(topic.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[36px] ${
                        active
                          ? 'bg-[#171A1F] text-white'
                          : 'surface-sage-mineral text-[#4A505C] hover:text-[#16181D]'
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Apple-Style Breadcrumb & Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-black/[0.07]">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs text-[#4A505C]">
                  <span>Documentation</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span className="text-[#DF551E] font-semibold">{activeTopicLabel}</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#16181D]">
                  {activeTopicLabel} ({filteredDocs.length})
                </h2>
              </div>

              <p className="text-[11px] text-[#4A505C] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                <span>Planning benchmarks only — confirm fees with licensed consultants.</span>
              </p>
            </div>

            {/* Clean 2 Mobile / 2 Tablet / 3 Desktop Bento Doc Grid */}
            {filteredDocs.length === 0 ? (
              <div className="surface-card-stone rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#16181D]">No documentation cards match that search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveField('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-[#171A1F] text-white text-xs font-semibold rounded-xl cursor-pointer min-h-[40px]"
                >
                  Show All Documentation
                </button>
              </div>
            ) : (
              <StaggerGrid
                key={`${activeField}-${safePage}`}
                className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4"
              >
                {pagedDocs.map((doc) => (
                  <StaggerItem key={doc.id}>
                    <TiltCard tiltMaxAngle={3.5} scaleHover={1.015} className="h-full">
                      <button
                        type="button"
                        onClick={() => setActiveDoc(doc)}
                        className="w-full h-full text-left surface-card-stone rounded-2xl hover:border-[#DF551E]/50 p-3.5 sm:p-5 hover:shadow-md transition-all flex flex-col justify-between gap-3 group cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-semibold text-[#DF551E] block">
                            {doc.categoryLabel}
                          </span>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#16181D] group-hover:text-[#DF551E] transition-colors line-clamp-2 leading-snug">
                            {doc.title}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#4A505C] line-clamp-2 leading-relaxed">
                            {doc.preview}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between text-[11px] sm:text-xs font-semibold text-[#16181D] group-hover:text-[#DF551E]">
                          <span>Open Spec</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}

            <Pagination
              currentPage={safePage}
              totalItems={filteredDocs.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>

      {/* SLIDE-OVER DOCUMENTATION & CALCULATOR DRAWER */}
      <AnimatePresence>
        {activeDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setActiveDoc(null)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="surface-marble w-full max-w-2xl h-full p-5 sm:p-7 overflow-y-auto shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-black/[0.07] pb-4">
                <div>
                  <span className="text-xs font-semibold text-[#DF551E] block">
                    Documentation · {activeDoc.categoryLabel}
                  </span>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[#16181D] mt-0.5">
                    {activeDoc.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  aria-label="Close guide drawer"
                  className="p-2 text-[#4A505C] hover:text-[#16181D] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {activeDoc.kind === 'sector' && activeDoc.sectorData && (
                <div className="space-y-5 text-xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[#4A505C]">{activeDoc.sectorData.types.join(' · ')}</span>
                    <IndicativeBadge record={activeDoc.sectorData} size="sm" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl surface-card-stone space-y-2">
                      <span className="font-bold text-[#16181D] block">Required Specialists</span>
                      <ul className="space-y-1 text-[#4A505C]">
                        {(activeDoc.sectorData.extraProfessionals?.length
                          ? activeDoc.sectorData.extraProfessionals
                          : [
                              'Principal Architect (BORAQS)',
                              'Structural Engineer (EBK)',
                              'Quantity Surveyor (BORAQS)',
                              'Site Supervisor (NCA)',
                            ]
                        ).map((d, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-2xl surface-sage-mineral space-y-2">
                      <span className="font-bold text-[#16181D] block">Key Approvals</span>
                      <ul className="space-y-1 text-[#4A505C]">
                        {activeDoc.sectorData.keyApprovals.map((app, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                            <span>{app}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-bold text-[#16181D] block">
                      Paystack Stage Delivery Sequence
                    </span>
                    <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl">
                      {(activeDoc.sectorData.milestoneTemplate || []).map((ms, i) => (
                        <div key={i} className="p-3.5 flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#16181D]">
                            {i + 1}. {ms}
                          </span>
                          <span className="text-[11px] text-[#4A505C] shrink-0">Stage {i + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeDoc.kind === 'nca_calc' && (
                <div className="space-y-5 text-xs">
                  <div className="p-5 rounded-2xl surface-basalt-gradient text-white space-y-4">
                    <label className="block font-semibold text-gray-300">
                      Total Contract Value (KES)
                    </label>
                    <input
                      type="number"
                      step={500000}
                      value={projectValueInput}
                      onChange={(e) => setProjectValueInput(Number(e.target.value) || 0)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-base tabular-nums min-h-[44px]"
                    />
                    <div className="flex flex-wrap gap-2">
                      {[3500000, 18500000, 45000000, 150000000].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setProjectValueInput(v)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#DF551E] text-xs font-semibold cursor-pointer tabular-nums"
                        >
                          KES {(v / 1000000).toFixed(1)}M
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3.5 rounded-xl bg-white/[0.06]">
                        <span className="text-gray-400 block">Minimum Contractor Class</span>
                        <strong className="text-lg text-[#DF551E] block mt-0.5">
                          {requiredNcaClass.ncaClass}
                        </strong>
                        <span className="text-[11px] text-gray-300">
                          Up to {requiredNcaClass.displayLimit}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/[0.06]">
                        <span className="text-gray-400 block">NCA Levy (0.5% &gt; KES 5M)</span>
                        <strong className="text-lg text-[#4ADE80] block mt-0.5 tabular-nums">
                          KES {ncaLevyCalc.levyKes.toLocaleString()}
                        </strong>
                        <span className="text-[11px] text-gray-300">
                          {ncaLevyCalc.isApplicable ? 'Payable within 30 days' : 'Exempt under KES 5M'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl overflow-hidden">
                    {kb.ncaClassLimits.map((row) => (
                      <div
                        key={row.ncaClass}
                        className={`p-3 flex items-center justify-between gap-3 ${
                          requiredNcaClass.ncaClass === row.ncaClass ? 'bg-[#E5EFE8]' : ''
                        }`}
                      >
                        <div>
                          <strong className="text-[#16181D]">{row.ncaClass}</strong> ·{' '}
                          <span className="text-[#4A505C]">{row.category}</span>
                        </div>
                        <strong className="text-[#16181D] tabular-nums shrink-0">{row.displayLimit}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeDoc.kind === 'rebar_calc' && (
                <div className="space-y-5 text-xs">
                  <div className="p-5 rounded-2xl surface-basalt-gradient text-white space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-gray-300 mb-1">Diameter</label>
                        <select
                          value={rebarDiameter}
                          onChange={(e) => setRebarDiameter(Number(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#22262E] border border-white/15 text-white font-semibold min-h-[42px]"
                        >
                          {[8, 10, 12, 16, 20, 25, 32].map((d) => (
                            <option key={d} value={d}>
                              D{d} ({d}mm)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-300 mb-1">Length (m)</label>
                        <input
                          type="number"
                          value={rebarLengthM}
                          onChange={(e) => setRebarLengthM(Number(e.target.value) || 12)}
                          className="w-full p-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-semibold min-h-[42px] tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 mb-1">Bars</label>
                        <input
                          type="number"
                          value={rebarQuantity}
                          onChange={(e) => setRebarQuantity(Number(e.target.value) || 1)}
                          className="w-full p-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-semibold min-h-[42px] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div className="p-3 rounded-xl bg-white/[0.06]">
                        <span className="text-gray-400 block">Unit Weight</span>
                        <strong className="text-sm text-white tabular-nums">{rebarCalc.kgPerMetre} kg/m</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.06]">
                        <span className="text-gray-400 block">Total Weight</span>
                        <strong className="text-sm text-[#DF551E] tabular-nums">{totalRebarWeightKg} kg</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.06]">
                        <span className="text-gray-400 block">Est. Cost</span>
                        <strong className="text-sm text-[#4ADE80] tabular-nums">
                          KES {estRebarPriceMinKes.toLocaleString()}–{estRebarPriceMaxKes.toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl">
                    {kb.reinforcementSteel.retail12mBars.map((bar) => (
                      <div key={bar.size} className="p-3 flex items-center justify-between gap-3">
                        <div>
                          <strong className="text-[#16181D]">{bar.size}</strong> ·{' '}
                          <span className="text-[#4A505C]">{bar.use}</span>
                        </div>
                        <strong className="text-[#16181D] tabular-nums shrink-0">
                          KES {bar.kesMin.toLocaleString()}–{bar.kesMax.toLocaleString()}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeDoc.kind === 'fees' && (
                <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl text-xs">
                  {kb.feeSeeds.map((f) => (
                    <div key={f.id} className="p-3.5 flex items-start justify-between gap-3">
                      <div>
                        <strong className="text-[#16181D] block">{f.item}</strong>
                        <span className="text-[#4A505C]">{f.source}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <strong className="text-[#DF551E] block tabular-nums">{f.indicative}</strong>
                        <IndicativeBadge record={f} size="xs" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeDoc.kind === 'checklist' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['all', 'before', 'during', 'after', 'lifecycle'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setChecklistStageFilter(st)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                          checklistStageFilter === st
                            ? 'bg-[#171A1F] text-white'
                            : 'surface-sage-mineral text-[#4A505C]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl">
                    {filteredChecklist.map((item) => (
                      <div key={item.id} className="p-3.5 flex items-start justify-between gap-3">
                        <div>
                          <strong className="text-[#16181D] block">{item.doc}</strong>
                          <span className="text-[#4A505C]">
                            {item.agency} · {item.appliesTo}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            item.blocking ? 'text-[#DF551E]' : 'text-[#4A505C]'
                          }`}
                        >
                          {item.blocking ? 'Blocking' : 'Supporting'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeDoc.kind === 'cement' && (
                <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl text-xs">
                  {kb.cement.map((c) => (
                    <div key={c.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <strong className="text-[#16181D] block">
                          {c.brand} {c.product} (Grade {c.grade})
                        </strong>
                        <span className="text-[#4A505C]">{c.use}</span>
                      </div>
                      <strong className="text-[#16181D] tabular-nums shrink-0">
                        KES {c.priceKesMin}–{c.priceKesMax}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              {activeDoc.kind === 'aggregates' && (
                <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl text-xs">
                  {kb.aggregatesAndWalling.map((ag) => (
                    <div key={ag.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <strong className="text-[#16181D] block">{ag.item}</strong>
                        <span className="text-[#4A505C]">
                          {ag.origin || 'Regional Quarry'} · {ag.unit}
                        </span>
                      </div>
                      <strong className="text-[#16181D] tabular-nums shrink-0">
                        KES {ag.kesMin.toLocaleString()}–{ag.kesMax.toLocaleString()}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              {activeDoc.kind === 'machinery_rates' && (
                <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl text-xs">
                  {kb.machinery.map((m) => (
                    <div key={m.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div>
                        <strong className="text-[#16181D] block">{m.equipment}</strong>
                        <span className="text-[#4A505C]">
                          {m.tier} · {m.use}
                        </span>
                      </div>
                      <strong className="text-[#DF551E] tabular-nums shrink-0">
                        KES {m.rateKes} / {m.unit}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              {activeDoc.kind === 'safety_signs' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {kb.safety.siteDemarcation.signage.map((sign, i) => (
                    <div key={i} className="p-4 rounded-2xl surface-card-stone space-y-1">
                      <strong className="text-[#16181D] block">{sign.en}</strong>
                      <span className="text-[#DF551E] italic block">&ldquo;{sign.sw}&rdquo;</span>
                    </div>
                  ))}
                </div>
              )}

              {activeDoc.kind === 'safety_ppe' && (
                <div className="space-y-4 text-xs">
                  <div className="divide-y divide-black/[0.06] surface-card-stone rounded-2xl">
                    {kb.safety.ppeMatrix.map((ppe, i) => (
                      <div key={i} className="p-3.5 flex items-start justify-between gap-3">
                        <div>
                          <strong className="text-[#16181D] block">{ppe.item}</strong>
                          <span className="text-[#4A505C]">{ppe.when}</span>
                        </div>
                        <span className="text-[#DF551E] font-semibold shrink-0">{ppe.spec}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {kb.safety.protocols.map((proto, i) => (
                      <div key={i} className="p-4 rounded-2xl surface-card-stone space-y-1.5">
                        <strong className="text-[#16181D] block">{proto.hazard}</strong>
                        <ul className="space-y-1 text-[#4A505C]">
                          {proto.controls.map((c, idx) => (
                            <li key={idx}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeDoc.kind === 'agencies_dir' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {kb.agencies.map((agency) => (
                    <div key={agency.id} className="p-4 rounded-2xl surface-card-stone space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <strong className="text-[#16181D]">{agency.name}</strong>
                        <span className="text-[11px] font-semibold text-[#DF551E] capitalize shrink-0">
                          {agency.stage}
                        </span>
                      </div>
                      <ul className="space-y-0.5 text-[#4A505C]">
                        {agency.issues.map((issue, idx) => (
                          <li key={idx}>• {issue}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
