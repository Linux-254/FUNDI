import React, { useState } from 'react';
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  Download,
  AlertCircle
} from 'lucide-react';
import { APP_IMAGES } from '../lib/images';
import {
  AtmosphericSubHero,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/ScrollPrimitives';

export const InvestorDemoPage: React.FC = () => {
  const [inviteCode, setInviteCode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const handleUnlock = (codeToTest?: string) => {
    const code = (codeToTest || inviteCode).trim().toUpperCase();
    if (code === 'BUILDGRID-2026' || code === 'FUNDI-2026' || code === 'DEMO' || code === 'INVESTOR') {
      setIsUnlocked(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Invalid invite code. Try sample demo code: BUILDGRID-2026');
    }
  };

  const handleDownloadOnePager = () => {
    setDownloadNotice(
      'Executive Overview queued: KES 494M Illustrative Volume, 14.2% Overrun Reduction, Direct Milestone & Optional Custody Roadmap.'
    );
    setTimeout(() => setDownloadNotice(null), 5000);
  };

  if (!isUnlocked) {
    return (
      <div className="relative min-h-[85vh] bg-[#121417] text-white flex items-center justify-center p-4 overflow-hidden">
        <img
          src={APP_IMAGES.heroWorkspaceTower}
          alt="Construction skyline background"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#121417]/80 via-[#121417]/85 to-[#121417]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none"
        />

        <div className="relative z-10 glass-panel-dark rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-5 text-center">
          <div className="w-14 h-14 bg-[#EA580C] text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-6 h-6" />
          </div>

          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#EA580C]">
              INSTITUTIONAL INVESTOR PORTAL
            </span>
            <h1 className="font-display text-2xl font-bold text-white mt-1.5">
              BuildGrid Partner Overview
            </h1>
            <p className="text-xs text-white/70 mt-2 leading-relaxed">
              Enter the partner invite code to inspect illustrative platform economics, unit cohorts, and Kenya-to-global construction benchmarks.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <input
              type="text"
              placeholder="Enter code (e.g. BUILDGRID-2026)"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              className="w-full text-center font-mono text-sm tracking-wider uppercase p-3.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/40 focus:outline-hidden focus:border-[#EA580C]"
            />

            {errorMsg && (
              <p className="text-xs text-[#F87171] font-medium">{errorMsg}</p>
            )}

            <button
              type="button"
              onClick={() => handleUnlock()}
              className="w-full py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Verify Access Code
            </button>

            <button
              type="button"
              onClick={() => handleUnlock('BUILDGRID-2026')}
              className="text-xs text-white/75 hover:text-[#EA580C] hover:underline font-semibold block mx-auto pt-1 cursor-pointer transition-colors"
            >
              Quick-unlock with partner demo code: BUILDGRID-2026
            </button>
          </div>

          <div className="pt-4 border-t border-white/10 text-[11px] text-white/50 font-mono">
            Investor relations: partners@buildgrid.africa
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#121417]">
      <AtmosphericSubHero
        imageSrc={APP_IMAGES.heroWorkspaceTower}
        imageAlt="Commercial construction overview"
        kicker="Illustrative Investor Overview"
        title="BuildGrid Traction, Unit Economics & Expansion"
        subtitle="Capturing construction project visibility across homeowner scoping, freelance trades hiring, direct material logistics, and payment schedules."
        rightSlot={
          <button
            type="button"
            onClick={handleDownloadOnePager}
            className="px-5 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Brief Summary</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {downloadNotice && (
          <div className="p-4 rounded-2xl bg-[#121417] text-white text-xs flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>{downloadNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setDownloadNotice(null)}
              className="text-white/70 hover:text-white font-mono cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="glass-panel-light rounded-2xl p-4 border border-[#E5E7EB] text-xs text-[#4B5563] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#EA580C] shrink-0" />
          <span>Illustrative pilot model data shown for architectural &amp; partner demonstration.</span>
        </div>

        {/* Top 4 KPI Metrics Cards */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Illustrative Annual GMV', val: 'KES 494.0M', sub: '$3.80M USD equivalent', color: 'text-[#121417]', subColor: 'text-[#16A34A]' },
            { label: 'Active Milestone Volume', val: 'KES 106.6M', sub: '$820,000 USD scheduled works', color: 'text-[#EA580C]', subColor: 'text-[#4B5563]' },
            { label: 'Budget Overrun Reduction', val: '14.2% Saved', sub: 'vs 32% regional benchmark', color: 'text-[#16A34A]', subColor: 'text-[#4B5563]' },
            { label: 'Dispute Resolution Rate', val: '0.4% Rate', sub: 'Avg 48hr stage mediation', color: 'text-[#121417]', subColor: 'text-[#4B5563]' },
          ].map((m) => (
            <StaggerItem key={m.label}>
              <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs space-y-1.5 h-full">
                <span className="text-[10px] font-mono text-[#4B5563] font-semibold uppercase tracking-wider block">
                  {m.label}
                </span>
                <div className={`font-display font-bold text-2xl sm:text-3xl tabular-nums ${m.color}`}>
                  {m.val}
                </div>
                <span className={`text-[11px] font-mono ${m.subColor} block`}>
                  {m.sub}
                </span>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Business Model & Take Rates Breakdown */}
        <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Revenue Streams Table */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#E5E7EB] space-y-4">
            <div className="border-b border-[#E5E7EB] pb-4">
              <h2 className="font-display font-bold text-lg text-[#121417]">
                Monetization Streams &amp; Take Rate Structure
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Property owners scope builds and manage schedules at zero platform fee. Commission applies to commercial service providers and suppliers.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              {[
                { title: 'Contractor Milestone Success Fee', desc: 'Applies on verified commercial & residential builds', rate: '2.0% - 4.0%' },
                { title: 'Freelance Pro Service Fee (Fiverr Model)', desc: 'Applied to architectural, QS & engineering packages', rate: '6.0% - 10.0%' },
                { title: 'Materials & Machinery E-Commerce Margin', desc: 'Fulfillment margin on cement, rebar & heavy plant hire', rate: '2.5% - 5.0%' },
                { title: 'Fundi M-Pesa Payroll Processing', desc: 'Flat disbursement processing fee per site muster run', rate: 'KES 30 / wage' },
              ].map((stream) => (
                <div
                  key={stream.title}
                  className="p-4 rounded-2xl bg-[#F7F7F5] border border-[#E5E7EB] flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-[#121417] text-sm">{stream.title}</h3>
                    <p className="text-[11px] text-[#4B5563] mt-0.5">{stream.desc}</p>
                  </div>
                  <span className="font-mono font-bold text-sm text-[#EA580C] tabular-nums shrink-0">
                    {stream.rate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Moats & Expansion Roadmap */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#E5E7EB] space-y-5">
            <div className="border-b border-[#E5E7EB] pb-4">
              <h2 className="font-display font-bold text-lg text-[#121417]">
                Strategic Moats &amp; Network Effects
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Defensible construction supply chain &amp; verified artisan ledger.
              </p>
            </div>

            <ul className="space-y-3.5 text-xs text-[#4B5563] leading-relaxed">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#121417]">Verified Construction Credit Graph:</strong> Completed milestones and depot orders create verifiable delivery records for contractors and fundis.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#121417]">Regulatory Jurisdiction Packs:</strong> County permitting checklists, NCA levy calculators, and bilingual OSHA compliance workflows.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#121417]">Two-Sided Market Liquidity:</strong> Fiverr-style pro services paired directly with transparent plant hire and wholesale depots.
                </span>
              </li>
            </ul>

            <div className="p-4 bg-[#121417] text-white rounded-2xl text-xs space-y-1.5 border border-white/10">
              <div className="flex items-center gap-2 text-[10px] font-mono text-[#EA580C] uppercase font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Regional Rollout Roadmap</span>
              </div>
              <p className="text-white/75 leading-relaxed">
                Phase 1: Kenya (Nairobi, Kiambu, Nakuru, Mombasa) → Phase 2: Regional Hubs (East &amp; West Africa) → Phase 3: Global Emerging Markets (KES, USD, EUR &amp; GBP ready).
              </p>
            </div>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
