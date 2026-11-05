/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI VAULT & ESCROW TRUST FRAMEWORK
 * Interactive basis-point waterfall, 11-state milestone machine, and CBK-regulated escrow architecture.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  FileCheck, 
  Scale, 
  Building2, 
  CheckCircle2, 
  ArrowRight,
  AlertCircle,
  Sliders,
  RefreshCw,
  Landmark
} from 'lucide-react';
import { VaultFlowSankey } from '../components/escrow/VaultFlowSankey';
import { api } from '../lib/api';

export const TrustEscrowPage: React.FC = () => {
  const [interactiveAmountKes, setInteractiveAmountKes] = useState<number>(2500000); // KES 2.5M

  const grossMinorUnits = interactiveAmountKes * 100;

  return (
    <div className="min-h-screen bg-[#F4F1EA] py-10 sm:py-16 w-full max-w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A24A]/20 text-[#0B1B2B] text-xs font-mono font-bold">
            <Lock className="w-3.5 h-3.5 text-[#C8A24A]" />
            <span>STATUTORY CUSTODY & FIDUCIARY ESCROW ARCHITECTURE</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0B1B2B] tracking-tight">
            FUNDI Vault: Where Trust is Programmed in Code.
          </h1>
          <p className="text-sm sm:text-base text-[#2B4560]/80">
            Construction in Kenya is burdened by two mutual anxieties: owners fear disappearing advances, and contractors fear completed work going unpaid. FUNDI solves both through programmatic basis-point milestone locks.
          </p>
        </div>

        {/* 4 Pillars of Protection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-[#2B4560]/15 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C8A24A]/20 text-[#C8A24A] flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1B2B]">
              CBK-Authorised Custody
            </h3>
            <p className="text-xs text-[#2B4560] leading-relaxed">
              FUNDI never touches customer deposits. Funds are held in independent trust accounts managed by licensed Kenyan banking partners under the National Payment System Act.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#2B4560]/15 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1F6FEB]/20 text-[#1F6FEB] flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1B2B]">
              Evidence-First Releases
            </h3>
            <p className="text-xs text-[#2B4560] leading-relaxed">
              Tranches are unlocked only when the contractor submits geotagged site inspection photography, laboratory material tests, and consultant certificates.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#2B4560]/15 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E9E6A]/20 text-[#1E9E6A] flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1B2B]">
              Automatic Payout Splits
            </h3>
            <p className="text-xs text-[#2B4560] leading-relaxed">
              Upon approval, the vault automatically distributes the tranche: 80% to contractor, 10% to verifier, 5% to direct materials, 3% platform custody, 2% defects retention.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#2B4560]/15 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B2C]/20 text-[#FF6B2C] flex items-center justify-center font-bold">
              4
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1B2B]">
              48-Hour ADR Mediation
            </h3>
            <p className="text-xs text-[#2B4560] leading-relaxed">
              Disputes freeze only the disputed tranche rather than halting the entire project. An independent registered QS conducts an on-site audit within 48 hours.
            </p>
          </div>
        </div>

        {/* Live Interactive VaultFlow Simulator */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono font-bold text-[#1F6FEB] uppercase">
                INTERACTIVE VAULT CALCULATOR
              </span>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0B1B2B]">
                Simulate Milestone Waterfall Distribution
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#2B4560]">Milestone Value:</span>
              <span className="font-display font-extrabold text-base text-[#1F6FEB] bg-white px-3 py-1 rounded-lg border border-[#2B4560]/15">
                KES {interactiveAmountKes.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#2B4560]/15 flex items-center gap-4">
            <span className="text-xs font-mono text-[#2B4560]/70">KES 200K</span>
            <input
              type="range"
              min={200000}
              max={20000000}
              step={100000}
              value={interactiveAmountKes}
              onChange={(e) => setInteractiveAmountKes(Number(e.target.value))}
              className="w-full accent-[#1F6FEB] cursor-pointer"
            />
            <span className="text-xs font-mono text-[#2B4560]/70">KES 20M</span>
          </div>

          {/* Pure VaultFlow Sankey Component */}
          <VaultFlowSankey
            grossMinorUnits={grossMinorUnits}
            currency="KES"
            milestoneTitle={`Sample Milestone (KES ${interactiveAmountKes.toLocaleString()})`}
          />
        </div>

        {/* 11-State Formal State Machine Visualizer */}
        <div className="bg-[#0B1B2B] text-white rounded-3xl p-6 sm:p-10 border border-[#2B4560]/50 shadow-xl space-y-6">
          <div className="border-b border-[#2B4560]/40 pb-4">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C8A24A]">
              DETERMINISTIC FINITE STATE MACHINE (11 STATES)
            </span>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-1">
              Milestone Escrow Lifecycle Matrix
            </h3>
            <p className="text-xs text-[#D9DEE3]/70">
              Guaranteed cryptographic transitions. No money can move without prerequisite evidence and dual verification.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 text-center text-xs font-mono">
            {[
              { state: 'DRAFT', desc: 'Milestone Created', color: 'border-white/10 text-white/70' },
              { state: 'DEPOSITED', desc: 'M-Pesa STK In Vault', color: 'border-[#1F6FEB]/40 text-[#1F6FEB]' },
              { state: 'LOCKED', desc: 'Contract Executed', color: 'border-[#C8A24A]/40 text-[#C8A24A]' },
              { state: 'SUBMITTED', desc: 'Photos & GPS Uploaded', color: 'border-[#1E9E6A]/40 text-[#1E9E6A]' },
              { state: 'IN_INSPECTION', desc: 'QS On-Site Audit', color: 'border-[#FF6B2C]/40 text-[#FF6B2C]' },
              { state: 'APPROVED', desc: 'Dual Control Sign-Off', color: 'border-[#1E9E6A]/40 text-[#1E9E6A]' },
              { state: 'RELEASED', desc: 'Disbursed via B2C', color: 'border-[#1E9E6A] text-[#1E9E6A] font-bold' },
              { state: 'DISPUTED', desc: 'Quality Non-Compliance', color: 'border-[#D64545]/40 text-[#D64545]' },
              { state: 'FROZEN', desc: 'Emergency Admin Hold', color: 'border-[#D64545] text-[#D64545] font-bold' },
              { state: 'REFUNDED', desc: 'Returned to Owner', color: 'border-white/20 text-white/80' },
              { state: 'CANCELLED', desc: 'Mutual Agreement', color: 'border-white/10 text-white/40' },
            ].map((step, idx) => (
              <div key={step.state} className={`p-3 rounded-xl bg-white/5 border ${step.color} space-y-1`}>
                <span className="text-[10px] text-[#C8A24A]">State 0{idx + 1}</span>
                <div className="font-bold text-xs">{step.state}</div>
                <div className="text-[10px] text-[#D9DEE3]/60">{step.desc}</div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-xs text-[#D9DEE3]/80 leading-relaxed">
            <strong className="text-white">Statutory Fiduciary Guarantee:</strong> In accordance with the Kenya Data Protection Act 2019 and Central Bank payment guidelines, transaction audit records are immutable and backed by double-entry ledger bookkeeping.
          </div>
        </div>

        {/* Call to action */}
        <div className="text-center pt-4">
          <Link
            to="/app/projects/proj-karen-villa"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md transition-colors"
          >
            <span>Inspect Live Escrow Vault on Karen Sanctuary Villa</span>
            <ArrowRight className="w-4 h-4 text-[#C8A24A]" />
          </Link>
        </div>

      </div>
    </div>
  );
};
