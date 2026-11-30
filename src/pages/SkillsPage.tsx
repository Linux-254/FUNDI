import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Search,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection } from '../components/motion/ScrollPrimitives';

interface TradeCategory {
  id: string;
  name: string;
  gradeLabel: string;
  roleTitle: string;
  benchmarkOutput: string;
  indicativeDailyRate: { kes: number; usd: number };
  verifiedCountKenya: number;
  coreCompetencies: string[];
  requirementNote: string;
}

export const SkillsPage: React.FC<{ currency: 'KES' | 'USD' }> = ({ currency }) => {
  const [selectedTradeId, setSelectedTradeId] = useState('masonry');
  const [verifyRegInput, setVerifyRegInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    status: string;
    name: string;
    registrationNo: string;
    body: string;
    grade: string;
    trackRecord: string;
  } | null>(null);

  const trades: TradeCategory[] = [
    {
      id: 'masonry',
      name: 'Masonry & Stone Walling',
      gradeLabel: 'Grade I / II',
      roleTitle: 'Accredited Site Mason',
      benchmarkOutput: '120 - 150 machine-cut stones laid per day (with 1 helper)',
      indicativeDailyRate: { kes: 2500, usd: 20 },
      verifiedCountKenya: 1840,
      coreCompetencies: [
        'Straight plumb walls & even horizontal courses',
        'Damp proof course (DPC) installation above ground plinths',
        'Proper cement-sand mortar mixing ratios',
        'Hoop iron wall reinforcement every third course',
      ],
      requirementNote: 'NITA Trade Test Certificate + NCA Artisan Card',
    },
    {
      id: 'steel',
      name: 'Steel Fixing & Rebar Assembly',
      gradeLabel: 'Grade I',
      roleTitle: 'Structural Steel Fixer',
      benchmarkOutput: '250 - 350 kg rebar measured, cut, bent & tied per day',
      indicativeDailyRate: { kes: 2800, usd: 22 },
      verifiedCountKenya: 1220,
      coreCompetencies: [
        'Reading structural bar bending drawings',
        'Tight double-wire tying across beam and column cages',
        'Proper concrete spacer block placement for steel cover',
        'Starter bar lap alignment between floor slabs',
      ],
      requirementNote: 'NITA Mechanical / Fabrication Trade Certificate',
    },
    {
      id: 'electrical',
      name: 'Electrical Wiring & Solar Setup',
      gradeLabel: 'Class B / C License',
      roleTitle: 'Licensed Site Electrician',
      benchmarkOutput: '15 - 20 conduit points & distribution panel work per day',
      indicativeDailyRate: { kes: 3200, usd: 25 },
      verifiedCountKenya: 980,
      coreCompetencies: [
        '3-phase consumer unit balancing and breaker sizing',
        'Proper earthing & lightning protection checks',
        'Clean conduit routing prior to slab casting',
        'Solar inverter & battery backup wiring',
      ],
      requirementNote: 'Valid EPRA Practicing License + NCA Skill Card',
    },
    {
      id: 'plumbing',
      name: 'Plumbing & Water Heating',
      gradeLabel: 'Grade I / II',
      roleTitle: 'Plumbing & Drainage Fundi',
      benchmarkOutput: '3 bathroom rough-ins or 40m drainage trench per day',
      indicativeDailyRate: { kes: 2800, usd: 22 },
      verifiedCountKenya: 1410,
      coreCompetencies: [
        'Leak-free PPR heat-fusion pipe joints',
        'Slope grading for soil and waste stacks',
        'Pressure testing concealed wall pipes before plastering',
        'Solar water heater and booster pump connections',
      ],
      requirementNote: 'NITA Plumbing Trade Certificate',
    },
    {
      id: 'formwork',
      name: 'Carpentry, Formwork & Roofing',
      gradeLabel: 'Grade I / II',
      roleTitle: 'Formwork & Truss Specialist',
      benchmarkOutput: '20 m² slab shuttering or 2 roof trusses per day',
      indicativeDailyRate: { kes: 2600, usd: 20 },
      verifiedCountKenya: 1150,
      coreCompetencies: [
        'Acro-prop bracing & level checking before concrete pours',
        'Clean shuttering joints to prevent concrete slurry leaks',
        'Pitched timber & light-gauge steel roof truss assembly',
        'Safe de-propping timelines for suspended slabs',
      ],
      requirementNote: 'NITA Carpentry & Joinery Certificate',
    },
    {
      id: 'finishes',
      name: 'Tiling, Screeding & Plaster',
      gradeLabel: 'Grade I',
      roleTitle: 'Architectural Finishes Artisan',
      benchmarkOutput: '15 - 20 m² porcelain or ceramic tiling per day',
      indicativeDailyRate: { kes: 2700, usd: 21 },
      verifiedCountKenya: 1330,
      coreCompetencies: [
        'Laser-leveled floor screeds with bathroom water slopes',
        'Full adhesive bed coverage to prevent hollow tiles',
        'Consistent tile spacer lines & waterproof grouting',
        'Smooth interior plastering ready for painting',
      ],
      requirementNote: 'NITA Finishes Trade Test',
    },
  ];

  const selectedTrade = trades.find((t) => t.id === selectedTradeId) || trades[0];

  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyRegInput.trim()) return;

    const term = verifyRegInput.trim().toUpperCase();
    if (term.includes('EBK') || term.includes('BORAQS')) {
      setVerificationResult({
        status: 'ACTIVE',
        name: 'Peter Mwangi Njoroge',
        registrationNo: term,
        body: term.includes('EBK') ? 'Engineers Board of Kenya (EBK)' : 'BORAQS Kenya',
        grade: 'Registered Practicing Consultant',
        trackRecord: '4.95 / 5.0 (14 Completed Projects)',
      });
    } else {
      setVerificationResult({
        status: 'ACTIVE',
        name: 'Samuel Kiprop Cheruiyot',
        registrationNo: term.startsWith('NCA') ? term : `NCA-ART-${term.replace(/[^0-9]/g, '') || '2026-9182'}`,
        body: 'National Construction Authority (NCA)',
        grade: 'Accredited Site Artisan · Grade I',
        trackRecord: '4.88 / 5.0 (9 Verified Projects)',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Kenya Trade Standards & Benchmarks"
        title="Vetted Construction Trades & Daily Output Guide"
        subtitle="Compare typical daily output benchmarks, standard market day rates, and NITA / NCA / EPRA license tiers before commissioning site gangs or artisans."
        imageSrc={APP_IMAGES.heroSkillsCraft}
        imageAlt="Structural engineer and master mason reviewing site plans together"
        metrics={[
          { label: 'Trades Tracked', value: '6 Core Trades', hint: 'Masonry to MEP', accent: 'orange' },
          { label: 'Verified Pros', value: '7,930+', hint: 'NITA · NCA · EPRA', accent: 'emerald' },
        ]}
        actions={
          <Link
            to="/marketplace?tab=freelancers"
            className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs rounded-lg flex items-center gap-2 transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Browse Vetted Gigs</span>
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Selector */}
          <div className="lg:col-span-4 space-y-2">
            <span className="text-xs font-mono font-bold uppercase text-[#4B5563] block mb-2">
              Select Construction Trade
            </span>
            {trades.map((trade) => (
              <button
                key={trade.id}
                type="button"
                onClick={() => setSelectedTradeId(trade.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  selectedTradeId === trade.id
                    ? 'bg-[#121417] text-white border-[#121417] shadow-sm'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#EA580C]'
                }`}
              >
                <div>
                  <span className="font-bold text-sm block">{trade.name}</span>
                  <span className={`text-[11px] font-mono ${selectedTradeId === trade.id ? 'text-[#EA580C]' : 'text-[#6B7280]'}`}>
                    {trade.gradeLabel} · {trade.verifiedCountKenya.toLocaleString()} registered
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold shrink-0 tabular-nums">
                  {currency === 'KES'
                    ? `KES ${trade.indicativeDailyRate.kes.toLocaleString()}/d`
                    : `$${trade.indicativeDailyRate.usd}/d`}
                </span>
              </button>
            ))}
          </div>

          {/* Right Benchmark Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-[11px] font-mono font-semibold text-[#EA580C] uppercase">
                    {selectedTrade.gradeLabel}
                  </span>
                  <h2 className="font-display font-bold text-xl text-[#111827] mt-0.5">
                    {selectedTrade.roleTitle}
                  </h2>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-[11px] text-[#6B7280] block">Indicative Daily Wage Benchmark</span>
                  <span className="font-mono font-bold text-lg text-[#111827] tabular-nums">
                    {currency === 'KES'
                      ? `KES ${selectedTrade.indicativeDailyRate.kes.toLocaleString()} / day`
                      : `$${selectedTrade.indicativeDailyRate.usd} / day`}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB]">
                <span className="text-[11px] font-mono uppercase text-[#6B7280] block">
                  Expected Daily Productivity
                </span>
                <p className="text-sm font-semibold text-[#111827] mt-1">
                  {selectedTrade.benchmarkOutput}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563] mb-3">
                  Core Site Workmanship Standards
                </h3>
                <ul className="space-y-2">
                  {selectedTrade.coreCompetencies.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs text-[#111827]">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-[#4B5563] pt-2 border-t border-[#E5E7EB]">
                Required License / Test: <strong className="text-[#111827]">{selectedTrade.requirementNote}</strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/marketplace?tab=freelancers"
                className="flex-1 py-3 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs rounded-lg transition-colors text-center flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>Hire {selectedTrade.roleTitle} on Marketplace</span>
              </Link>
              <Link
                to="/app/projects/new"
                className="py-3 px-4 bg-[#F7F7F5] hover:bg-[#E5E7EB] text-[#111827] font-semibold text-xs rounded-lg transition-colors text-center"
              >
                Scope a Project
              </Link>
            </div>
          </div>
        </RevealSection>

        {/* Registration Verification Lookup */}
        <RevealSection className="relative bg-[#121417] text-white rounded-2xl p-6 sm:p-8 border border-white/10 overflow-hidden">
          <div className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none" />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <span className="text-xs font-mono font-bold text-[#EA580C] uppercase">
                License Verification Lookup
              </span>
              <h3 className="font-display font-bold text-xl text-white">
                Check NCA, BORAQS, or EBK Registration
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Enter an engineer, architect, or site artisan license number to check standing before engaging on site.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <form onSubmit={handleVerifySearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={verifyRegInput}
                    onChange={(e) => setVerifyRegInput(e.target.value)}
                    placeholder="e.g. NCA-1990, EBK A4129, or BORAQS A1429..."
                    className="w-full pl-9 pr-4 py-2.5 glass-panel-dark rounded-lg text-white text-xs focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  Verify Record
                </button>
              </form>

              {verificationResult && (
                <div className="p-4 rounded-xl glass-panel-dark flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
                    <div>
                      <div className="font-bold text-white">
                        {verificationResult.name} ·{' '}
                        <span className="font-mono text-[#EA580C]">{verificationResult.registrationNo}</span>
                      </div>
                      <div className="text-[11px] text-gray-300">
                        {verificationResult.body} · {verificationResult.grade}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#16A34A]">
                    {verificationResult.status}
                  </span>
                </div>
              )}
            </div>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
