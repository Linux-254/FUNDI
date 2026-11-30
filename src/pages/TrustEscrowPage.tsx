/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDGRID PAYSTACK STAGE SETTLEMENTS
 * Transparent milestone payout split and stage-by-stage verification guide powered by Paystack.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { VaultFlowSankey } from '../components/escrow/VaultFlowSankey';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

export const TrustEscrowPage: React.FC = () => {
  const [interactiveAmountKes, setInteractiveAmountKes] = useState<number>(2500000);
  const grossMinorUnits = interactiveAmountKes * 100;

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Powered by Paystack · Staged Milestone Payouts"
        title="BuildGrid Payments: Pay Only As Work Is Verified"
        subtitle="Paystage-by-stage with M-Pesa, card, or bank transfer through Paystack checkout—no risky lump sums upfront and no custom custody delays."
        imageSrc={APP_IMAGES.heroWorkspaceTower}
        imageAlt="Active construction project milestones and site progress"
        metrics={[
          { label: 'Checkout Rail', value: 'Paystack', hint: 'M-Pesa · Card · Bank' },
          { label: 'Settlement Flow', value: 'Stage-Gated', hint: 'Photos + Owner Sign-Off', accent: 'orange' },
        ]}
        actions={
          <Link
            to="/app/projects/new"
            className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2"
          >
            <span>Create Project Stage Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Simple Layman Paystack Notice Banner */}
        <RevealSection className="p-4 glass-panel-light border border-[#16A34A]/35 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 text-[#111827]">
            <Info className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5 sm:mt-0" />
            <p>
              <strong>Simple &amp; Transparent:</strong> Every project stage, marketplace order, and property viewing reservation is processed via Paystack. You only pay the next tranche after reviewing timestamped progress photos and inspection notes.
            </p>
          </div>
          <Link
            to="/app/projects/new"
            className="text-[#EA580C] font-semibold hover:underline shrink-0"
          >
            Start a Build →
          </Link>
        </RevealSection>

        {/* 4 Simple Pillars */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Clear Stage Schedule',
              body: 'Break total build budgets into plain steps: Foundation, Floor Slabs, Roofing, and Finishing.',
            },
            {
              step: '02',
              title: 'Paystack Receipts',
              body: 'Settle stages using M-Pesa, Visa/Mastercard, or bank transfer with downloadable transaction references.',
            },
            {
              step: '03',
              title: 'Transparent Payout Splits',
              body: 'Allocate each stage clearly across contractor delivery, crew labour, materials, and optional retention.',
            },
            {
              step: '04',
              title: 'Privacy-First Contact',
              body: 'Verified builders and sellers stay anonymous until you formally confirm an engagement or reservation.',
            },
          ].map((pillar) => (
            <StaggerItem key={pillar.step}>
              <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] space-y-2.5 h-full">
                <span className="text-xs font-mono font-bold text-[#EA580C] block">{pillar.step}</span>
                <h3 className="font-display font-bold text-base text-[#111827]">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Interactive Simulator */}
        <RevealSection className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display font-bold text-xl text-[#111827]">
              Stage Payout Split Calculator
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#4B5563]">Sample Stage Amount:</span>
              <span className="font-mono font-bold text-base text-[#EA580C] bg-white px-3 py-1 rounded-lg border border-[#E5E7EB] tabular-nums">
                KES {interactiveAmountKes.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] flex items-center gap-4">
            <span className="text-xs font-mono text-[#4B5563]">KES 200K</span>
            <input
              type="range"
              min={200000}
              max={20000000}
              step={100000}
              value={interactiveAmountKes}
              onChange={(e) => setInteractiveAmountKes(Number(e.target.value))}
              className="w-full accent-[#EA580C] cursor-pointer"
            />
            <span className="text-xs font-mono text-[#4B5563]">KES 20M</span>
          </div>

          <VaultFlowSankey
            grossMinorUnits={grossMinorUnits}
            currency="KES"
            milestoneTitle={`Sample Stage Payout (KES ${interactiveAmountKes.toLocaleString()})`}
          />
        </RevealSection>

        {/* Simple 4-Step Verification Flow */}
        <RevealSection className="relative bg-[#121417] text-white rounded-3xl p-6 sm:p-10 space-y-6 overflow-hidden">
          <div className="absolute inset-0 bg-arch-grid opacity-35 pointer-events-none" />
          <div className="relative border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#EA580C]">
                Plain-Language Flow
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-1">
                How every Paystack stage release works
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#4ADE80] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Owner Always Approves First</span>
            </div>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {[
              { step: '01', title: 'Site Photos Uploaded', desc: 'Builder submits progress photos & notes (platform hosts images without engineering liability).' },
              { step: '02', title: 'Schedule & Quality Check', desc: 'Your assigned consultant or site checklist confirms the stage matches agreed scope.' },
              { step: '03', title: 'Paystack Checkout', desc: 'Pay via M-Pesa STK Push, Visa/Mastercard, or bank transfer with instant receipt.' },
              { step: '04', title: 'Updated Progress Bar', desc: 'Project timeline, completion %, and payment record update automatically.' },
            ].map((item) => (
              <div key={item.step} className="p-4 rounded-xl glass-panel-dark space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#EA580C]">STEP {item.step}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
                </div>
                <div className="font-bold text-sm text-white">{item.title}</div>
                <p className="text-[11px] text-gray-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </RevealSection>

        <div className="text-center pt-2">
          <Link
            to="/app/projects/proj-karen-villa"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs sm:text-sm rounded-lg transition-colors"
          >
            <span>Open Project Payment Schedule</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

