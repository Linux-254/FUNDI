import React, { useState } from 'react';
import { Project } from '../../types';
import {
  Lightbulb,
  CheckCircle2,
  Coins,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../lib/api';
import { RatioWheel } from '../common/RatioWheel';

interface CostAnalyticsPanelProps {
  project?: Project | null;
  currency?: 'KES' | 'USD';
  className?: string;
}

interface CostCategory {
  id: string;
  name: string;
  shortName: string;
  estimatedKes: number;
  actualSpendKes: number;
  variancePct: number;
  status: 'On Budget' | 'Potential Overrun' | 'Savings Identified';
  recommendation: string;
  color: string;
}

export const CostAnalyticsPanel: React.FC<CostAnalyticsPanelProps> = ({
  currency = 'KES',
  className = '',
}) => {
  const [activeView, setActiveView] = useState<'categories' | 'recommendations'>('categories');
  const [appliedTips, setAppliedTips] = useState<Record<string, boolean>>({});

  const categories: CostCategory[] = [
    {
      id: 'substructure',
      name: 'Substructure, Excavation & Foundation',
      shortName: 'Foundation',
      estimatedKes: 4200000,
      actualSpendKes: 4120000,
      variancePct: -1.9,
      status: 'On Budget',
      recommendation: 'Excavation finished 2 days ahead of schedule with transport savings.',
      color: '#DF551E',
    },
    {
      id: 'superstructure',
      name: 'Superstructure Frame & Suspended Slabs',
      shortName: 'Superstructure',
      estimatedKes: 7800000,
      actualSpendKes: 8350000,
      variancePct: +7.1,
      status: 'Potential Overrun',
      recommendation: 'Rebar prices rose 4%. Consider direct mill sourcing for remaining floors.',
      color: '#171A1F',
    },
    {
      id: 'mep',
      name: 'MEP (Electrical, Plumbing & Solar PV)',
      shortName: 'MEP & Solar',
      estimatedKes: 3500000,
      actualSpendKes: 3420000,
      variancePct: -2.3,
      status: 'On Budget',
      recommendation: 'PPR pipe and copper cable bundled via BuildGrid Supply.',
      color: '#16A34A',
    },
    {
      id: 'roofing',
      name: 'Roofing, Trusses & Insulation',
      shortName: 'Roofing',
      estimatedKes: 4500000,
      actualSpendKes: 4500000,
      variancePct: 0.0,
      status: 'On Budget',
      recommendation: 'Box profile sheets locked at guaranteed price via Paystack.',
      color: '#64748B',
    },
    {
      id: 'finishes',
      name: 'Finishes, Tiles & Joinery',
      shortName: 'Finishes',
      estimatedKes: 6800000,
      actualSpendKes: 6100000,
      variancePct: -10.3,
      status: 'Savings Identified',
      recommendation: 'Direct porcelain tile sourcing saved KES 700,000 vs. retail.',
      color: '#94A3B8',
    },
    {
      id: 'permits',
      name: 'Professional Fees & Regulatory Permits',
      shortName: 'Permits & Fees',
      estimatedKes: 1800000,
      actualSpendKes: 1800000,
      variancePct: 0.0,
      status: 'On Budget',
      recommendation: 'NCA levy and county approvals settled cleanly.',
      color: '#CBD5E1',
    },
  ];

  const totalEstimatedKes = categories.reduce((acc, c) => acc + c.estimatedKes, 0);
  const totalActualKes = categories.reduce((acc, c) => acc + c.actualSpendKes, 0);
  const totalVarianceKes = totalActualKes - totalEstimatedKes;
  const totalVariancePct = Number(((totalVarianceKes / totalEstimatedKes) * 100).toFixed(1));

  const wheelSegments = categories.map((c) => ({
    id: c.id,
    label: c.shortName,
    pct: Math.round((c.actualSpendKes / totalActualKes) * 100),
    valueLabel: api.formatMoney(c.actualSpendKes, currency),
    color: c.color,
  }));

  const costSavingTips = [
    {
      title: 'Bulk Cement Sourcing via Direct Plant Depots',
      impactKes: 350000,
      description:
        'Phased bulk deliveries directly from plant bypass retail distributor markups and include transport.',
      category: 'Materials',
    },
    {
      title: 'Optimized Rebar Cut-List Scheduling',
      impactKes: 220000,
      description:
        'Standardized bar-bending schedules reduce off-cut steel waste from 8% down to 2.5%.',
      category: 'Structural',
    },
    {
      title: 'Bundled Excavator Hire Agreement',
      impactKes: 180000,
      description:
        'Weekly wet-hire rate locks operator output and fuel efficiency across trenching works.',
      category: 'Plant Hire',
    },
  ];

  return (
    <div className={`surface-card-stone rounded-3xl p-5 sm:p-7 space-y-5 ${className}`}>
      {/* Header & View Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-black/[0.06]">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#DF551E]">
            <Coins className="w-3.5 h-3.5" />
            <span>Cost Analytics &amp; Spend Ratios</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#16181D] mt-0.5">
            Budget vs. Actual Spend Breakdown
          </h2>
        </div>

        <div className="inline-flex items-center surface-sage-mineral p-1 rounded-xl text-xs self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveView('categories')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeView === 'categories' ? 'bg-[#171A1F] text-white' : 'text-[#4A505C] hover:text-[#16181D]'
            }`}
          >
            Spend Ratio &amp; Breakdown
          </button>
          <button
            type="button"
            onClick={() => setActiveView('recommendations')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeView === 'recommendations' ? 'bg-[#171A1F] text-white' : 'text-[#4A505C] hover:text-[#16181D]'
            }`}
          >
            AI Saving Tips (3)
          </button>
        </div>
      </div>

      {/* Top Symmetric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl surface-travertine space-y-1">
          <span className="text-[11px] font-medium text-[#4A505C] block">Estimated Baseline</span>
          <span className="font-display text-lg sm:text-xl font-bold text-[#16181D] tabular-nums">
            {api.formatMoney(totalEstimatedKes, currency)}
          </span>
        </div>

        <div className="p-4 rounded-2xl surface-travertine space-y-1">
          <span className="text-[11px] font-medium text-[#4A505C] block">Verified Spend</span>
          <span className="font-display text-lg sm:text-xl font-bold text-[#DF551E] tabular-nums">
            {api.formatMoney(totalActualKes, currency)}
          </span>
          <span className="text-[11px] text-[#16A34A] font-semibold block tabular-nums">
            {Math.round((totalActualKes / totalEstimatedKes) * 100)}% of budget utilized
          </span>
        </div>

        <div className="p-4 rounded-2xl surface-sage-mineral space-y-1">
          <span className="text-[11px] font-medium text-[#4A505C] block">Net Financial Variance</span>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg sm:text-xl font-bold text-[#16181D] tabular-nums">
              {totalVarianceKes <= 0
                ? `- ${api.formatMoney(Math.abs(totalVarianceKes), currency)}`
                : `+ ${api.formatMoney(totalVarianceKes, currency)}`}
            </span>
            <span className="text-xs font-bold text-[#16A34A] tabular-nums">{totalVariancePct}%</span>
          </div>
          <span className="text-[11px] text-[#4A505C] block">
            {totalVarianceKes <= 0 ? 'Under baseline target' : 'Variance flagged'}
          </span>
        </div>
      </div>

      {/* View 1: Interactive Ratio Wheel + Compact Tabular Variance */}
      {activeView === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-1">
          <div className="lg:col-span-6 surface-travertine rounded-2xl p-4 sm:p-5">
            <RatioWheel
              segments={wheelSegments}
              centerTitle="Spend Split"
              centerValue={`${Math.round((totalActualKes / totalEstimatedKes) * 100)}%`}
              centerHint={api.formatMoney(totalActualKes, currency)}
              theme="light"
              size={182}
            />
          </div>

          <div className="lg:col-span-6 divide-y divide-black/[0.06] text-xs">
            {categories.map((cat) => {
              const isOverrun = cat.status === 'Potential Overrun';
              const isSavings = cat.status === 'Savings Identified';
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#16181D] truncate">{cat.name}</div>
                    <div className="text-[11px] text-[#4A505C] truncate">{cat.recommendation}</div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-bold text-[#16181D]">{api.formatMoney(cat.actualSpendKes, currency)}</div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isOverrun ? 'text-[#DF551E]' : isSavings ? 'text-[#16A34A]' : 'text-[#4A505C]'
                      }`}
                    >
                      {cat.variancePct > 0 ? `+${cat.variancePct}%` : `${cat.variancePct}%`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View 2: AI Cost-Saving Recommendations */}
      {activeView === 'recommendations' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl surface-sage-mineral flex items-start gap-3 text-xs text-[#16181D]">
            <Lightbulb className="w-5 h-5 text-[#DF551E] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-sm block">AI Cost Optimization Guide</span>
              <p className="text-[#4A505C] mt-0.5 leading-relaxed">
                Regional wholesale indexes highlight direct savings without reducing structural grade.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {costSavingTips.map((tip) => (
              <div
                key={tip.title}
                className="surface-travertine rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#DF551E]">{tip.category}</span>
                    <span className="font-bold text-[#16A34A] tabular-nums">
                      Save ~{api.formatMoney(tip.impactKes, currency)}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[#16181D]">{tip.title}</h3>
                  <p className="text-xs text-[#4A505C] leading-relaxed">{tip.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setAppliedTips((prev) => ({ ...prev, [tip.title]: true }))}
                  className={`w-full py-2.5 font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
                    appliedTips[tip.title]
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#171A1F] hover:bg-[#DF551E] text-white'
                  }`}
                >
                  <span>{appliedTips[tip.title] ? 'Applied' : 'Apply Recommendation'}</span>
                  {appliedTips[tip.title] ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
