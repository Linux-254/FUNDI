/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI VAULTFLOW - Pure Basis-Point Waterfall & Sankey Visualization
 * Displays deterministic distribution of gross escrow tranches using Hamilton's largest remainder method.
 */

import React, { useState } from 'react';
import { ShieldCheck, Info, CheckCircle2, ChevronRight, Calculator, FileText } from 'lucide-react';
import { api } from '../../lib/api';
import { DEFAULT_KENYA_WATERFALL_RULES } from '../../../packages/escrow-core/src/index';

interface VaultFlowSankeyProps {
  grossMinorUnits: number;
  currency: 'KES' | 'USD';
  milestoneTitle: string;
}

export const VaultFlowSankey: React.FC<VaultFlowSankeyProps> = ({
  grossMinorUnits,
  currency,
  milestoneTitle
}) => {
  const [showExplanation, setShowExplanation] = useState(false);

  const waterfall = api.calculateWaterfall(grossMinorUnits, DEFAULT_KENYA_WATERFALL_RULES);

  const formatMoney = (minorUnits: number) => {
    return api.formatMoney(minorUnits, currency);
  };

  const sliceColors: Record<string, { bar: string; badge: string; bg: string }> = {
    contractor_main: { bar: 'bg-[#1F6FEB]', badge: 'text-[#1F6FEB] bg-[#1F6FEB]/10', bg: 'border-[#1F6FEB]/30' },
    verifier_fee: { bar: 'bg-[#C8A24A]', badge: 'text-[#C8A24A] bg-[#C8A24A]/10', bg: 'border-[#C8A24A]/30' },
    material_reserve: { bar: 'bg-[#FF6B2C]', badge: 'text-[#FF6B2C] bg-[#FF6B2C]/10', bg: 'border-[#FF6B2C]/30' },
    platform_fee: { bar: 'bg-[#2B4560]', badge: 'text-[#2B4560] bg-[#2B4560]/10', bg: 'border-[#2B4560]/30' },
    statutory_retention: { bar: 'bg-[#1E9E6A]', badge: 'text-[#1E9E6A] bg-[#1E9E6A]/10', bg: 'border-[#1E9E6A]/30' },
  };

  return (
    <div className="bg-white rounded-2xl border border-[#2B4560]/15 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2B4560]/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C8A24A] bg-[#C8A24A]/10 px-2 py-0.5 rounded">
              VAULTFLOW WATERFALL ENGINE
            </span>
            <span className="text-[10px] font-mono font-semibold text-[#1E9E6A] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Zero-Leakage Balanced
            </span>
          </div>
          <h3 className="font-display font-bold text-base sm:text-lg text-[#0B1B2B] mt-1">
            Deterministic Payout Split for {milestoneTitle}
          </h3>
        </div>

        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2B4560]/20 text-xs font-semibold text-[#0B1B2B] hover:bg-[#F4F1EA] transition-colors cursor-pointer self-start sm:self-center"
        >
          <Info className="w-3.5 h-3.5 text-[#1F6FEB]" />
          <span>Explain this payment</span>
        </button>
      </div>

      {/* Proportional Segment Bar (Sankey Flow Strip) */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono font-semibold text-[#2B4560]">
          <span>Gross Tranche: {formatMoney(waterfall.grossMinorUnits)}</span>
          <span>10,000 Basis Points (100.00%)</span>
        </div>
        <div className="h-5 w-full bg-[#F4F1EA] rounded-lg overflow-hidden flex shadow-inner border border-[#2B4560]/10">
          {waterfall.slices.map((slice) => {
            const widthPct = slice.basisPoints / 100;
            const style = sliceColors[slice.key] || { bar: 'bg-gray-500' };
            return (
              <div
                key={slice.key}
                style={{ width: `${widthPct}%` }}
                className={`${style.bar} h-full transition-all hover:opacity-85 relative group`}
                title={`${slice.label}: ${widthPct}% (${formatMoney(slice.adjustedShareMinorUnits)})`}
              />
            );
          })}
        </div>
      </div>

      {/* Slices Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {waterfall.slices.map((slice) => {
          const style = sliceColors[slice.key] || { badge: 'text-gray-700 bg-gray-100', bg: 'border-gray-200' };
          const bpsPct = (slice.basisPoints / 100).toFixed(2);

          return (
            <div
              key={slice.key}
              className={`p-3.5 rounded-xl border ${style.bg} bg-[#F4F1EA]/40 space-y-1.5 flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${style.badge}`}>
                  {bpsPct}% ({slice.basisPoints} bps)
                </span>
                <span className="text-[10px] font-mono text-[#2B4560]/60">Priority #{slice.key === 'contractor_main' ? 1 : 2}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-[#0B1B2B] block">
                  {slice.label}
                </span>
                <div className="font-display font-extrabold text-sm text-[#0B1B2B] mt-0.5">
                  {formatMoney(slice.adjustedShareMinorUnits)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* "Explain This Payment" Interactive Drawer */}
      {showExplanation && (
        <div className="p-4 sm:p-5 rounded-xl bg-[#0B1B2B] text-white border border-[#C8A24A]/30 text-xs space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-[#2B4560]/50 pb-2">
            <span className="font-mono font-bold text-[#C8A24A] text-xs uppercase flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[#1F6FEB]" /> Fiduciary & Statutory Basis Breakdown
            </span>
            <button
              onClick={() => setShowExplanation(false)}
              className="text-[#D9DEE3]/60 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 leading-relaxed text-[#D9DEE3]/85 text-xs">
            <div className="space-y-1">
              <strong className="text-white block">1. Main Contractor (80.00%):</strong>
              Directly disburses verified materials installed and subcontracted trade works certified by on-site photo evidence.
            </div>
            <div className="space-y-1">
              <strong className="text-white block">2. Professional Verifier (10.00%):</strong>
              Independent BORAQS Quantity Surveyor or EBK Engineer fee for physical inspection, cube crushing tests, and signoff.
            </div>
            <div className="space-y-1">
              <strong className="text-white block">3. Direct Material Vault (5.00%):</strong>
              Pre-funded ringfence paid directly to verified suppliers (cement, rebar, quarry stone) so works never halt for lack of inputs.
            </div>
            <div className="space-y-1">
              <strong className="text-white block">4. Defects Retention Pool (2.00%):</strong>
              Held in interest-bearing vault custody for 6 months after practical completion (Defects Liability Period per JBC 1999).
            </div>
          </div>
          <div className="text-[11px] font-mono text-[#C8A24A] pt-2 border-t border-[#2B4560]/50">
            * Mathematical formula: Hamilton Largest-Remainder Distribution ensures unallocated cents = 0.
          </div>
        </div>
      )}
    </div>
  );
};
