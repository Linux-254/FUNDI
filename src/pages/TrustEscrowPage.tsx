/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * FUNDI VAULT & ESCROW TRUST FRAMEWORK (PRESERVED UNDER CONSIDERATION)
 * Interactive milestone split architecture & 11-state lifecycle reference.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { VaultFlowSankey } from '../components/escrow/VaultFlowSankey';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

export const TrustEscrowPage: React.FC = () => {
  const [interactiveAmountKes, setInteractiveAmountKes] = useState<number>(2500000);
  const grossMinorUnits = interactiveAmountKes * 100;

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Escrow Architecture Preview · Future Consideration"
        title="FUNDI Vault: Programmatic Milestone Custody"
        subtitle="Designed to protect owners and contractors using verifiable stage splits and retention holdbacks whenever regulated trust custody is activated."
        imageSrc={APP_IMAGES.heroWorkspaceTower}
        imageAlt="Multi-storey concrete residential tower under construction"
        metrics={[
          { label: 'Active Mode', value: 'Direct Pay', hint: 'M-Pesa · Bank · PoD' },
          { label: 'Escrow State Machine', value: '11 States', hint: 'Preserved in core ledger', accent: 'orange' },
        ]}
        actions={
          <Link
            to="/app/projects/new"
            className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2"
          >
            <span>Build with Direct Payments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Future Consideration Notice Banner */}
        <RevealSection className="p-4 glass-panel-light border border-[#EA580C]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 text-[#111827]">
            <Info className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5 sm:mt-0" />
            <p>
              <strong>Architecture Status — Under Future Consideration:</strong> Active projects currently settle directly by milestone via M-Pesa, Bank RTGS, or Pay-on-Delivery. Automated Escrow Custody below is maintained in the build for phased rollout.
            </p>
          </div>
          <Link
            to="/app/projects/new"
            className="text-[#EA580C] font-semibold hover:underline shrink-0"
          >
            Build with Direct Payments →
          </Link>
        </RevealSection>

        {/* 4 Pillars */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Regulated Custody Design',
              body: 'Designed so funds sit in segregated bank trust accounts rather than mixing with operating balances.',
            },
            {
              step: '02',
              title: 'Evidence-First Releases',
              body: 'Tranches unlock after submitted site progress photos, concrete cube results, or engineer sign-off.',
            },
            {
              step: '03',
              title: 'Automated Stage Splits',
              body: 'Each released tranche allocates 80% to contractor, 10% verifier, 5% materials, 3% fee, 2% retention.',
            },
            {
              step: '04',
              title: 'Tranche-Level Disputes',
              body: 'Disputes freeze only the affected stage while an independent Quantity Surveyor audits on site.',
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
              Milestone Split Waterfall Simulator
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#4B5563]">Sample Stage Value:</span>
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
            milestoneTitle={`Sample Milestone (KES ${interactiveAmountKes.toLocaleString()})`}
          />
        </RevealSection>

        {/* 11-State Lifecycle Reference */}
        <RevealSection className="relative bg-[#121417] text-white rounded-3xl p-6 sm:p-10 space-y-6 overflow-hidden">
          <div className="absolute inset-0 bg-arch-grid opacity-35 pointer-events-none" />
          <div className="relative border-b border-white/10 pb-4">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#EA580C]">
              Lifecycle Reference (11 States)
            </span>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-1">
              Milestone State Machine (Kept for Future Activation)
            </h3>
            <p className="text-xs text-gray-300">
              Deterministic transition flow preserved inside packages/escrow-core.
            </p>
          </div>

          <div className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 text-center text-xs font-mono">
            {[
              { state: 'DRAFT', desc: 'Stage Created' },
              { state: 'DEPOSITED', desc: 'Funds Logged' },
              { state: 'LOCKED', desc: 'Contract Signed' },
              { state: 'SUBMITTED', desc: 'Photos Uploaded' },
              { state: 'IN_INSPECTION', desc: 'Site Audit' },
              { state: 'APPROVED', desc: 'Owner Sign-Off' },
              { state: 'RELEASED', desc: 'Payout Disbursed' },
              { state: 'DISPUTED', desc: 'Quality Review' },
              { state: 'FROZEN', desc: 'Admin Hold' },
              { state: 'REFUNDED', desc: 'Returned' },
              { state: 'CANCELLED', desc: 'Mutual Close' },
            ].map((step, idx) => (
              <div key={step.state} className="p-3 rounded-xl glass-panel-dark space-y-1">
                <span className="text-[10px] text-[#EA580C]">State {String(idx + 1).padStart(2, '0')}</span>
                <div className="font-bold text-xs text-white">{step.state}</div>
                <div className="text-[10px] text-gray-300">{step.desc}</div>
              </div>
            ))}
          </div>
        </RevealSection>

        <div className="text-center pt-2">
          <Link
            to="/app/projects/proj-karen-villa"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs sm:text-sm rounded-lg transition-colors"
          >
            <span>Open Project Payment Schedule &amp; Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
