import React, { useState } from 'react';
import { Project } from '../../types';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ShieldCheck, 
  Lightbulb, 
  CheckCircle2, 
  BarChart3, 
  Coins, 
  ArrowRight,
  PieChart
} from 'lucide-react';
import { api } from '../../lib/api';

interface CostAnalyticsPanelProps {
  project?: Project | null;
  currency?: 'KES' | 'USD';
  className?: string;
}

interface CostCategory {
  name: string;
  estimatedKes: number;
  actualSpendKes: number;
  variancePct: number;
  status: 'On Budget' | 'Potential Overrun' | 'Savings Identified';
  recommendation: string;
}

export const CostAnalyticsPanel: React.FC<CostAnalyticsPanelProps> = ({
  project,
  currency = 'KES',
  className = ''
}) => {
  const [activeView, setActiveView] = useState<'categories' | 'recommendations' | 'forecast'>('categories');
  const [appliedTips, setAppliedTips] = useState<Record<string, boolean>>({});

  // Baseline vs Actual Spend Categories
  const categories: CostCategory[] = [
    {
      name: 'Substructure, Excavation & Foundation',
      estimatedKes: 4200000,
      actualSpendKes: 4120000,
      variancePct: -1.9,
      status: 'On Budget',
      recommendation: 'Excavation completed 2 days ahead of schedule. Minor savings on stone hardcore transport.'
    },
    {
      name: 'Superstructure Frame & Suspended Slabs',
      estimatedKes: 7800000,
      actualSpendKes: 8350000,
      variancePct: +7.1,
      status: 'Potential Overrun',
      recommendation: 'Steel rebar prices increased by 4% globally. Recommend sourcing alternative TMT bars from local Kisumu mills.'
    },
    {
      name: 'MEP (Electrical, Plumbing & Solar PV)',
      estimatedKes: 3500000,
      actualSpendKes: 3420000,
      variancePct: -2.3,
      status: 'On Budget',
      recommendation: 'PPR pipe and copper wiring bulk bundled through FUNDI marketplace cooperative.'
    },
    {
      name: 'Roofing, Trusses & Insulation',
      estimatedKes: 4500000,
      actualSpendKes: 4500000,
      variancePct: 0.0,
      status: 'On Budget',
      recommendation: 'MRM box profile sheets locked in at guaranteed price via escrow milestone lock.'
    },
    {
      name: 'Finishes, Tiles & Joinery',
      estimatedKes: 6800000,
      actualSpendKes: 6100000,
      variancePct: -10.3,
      status: 'Savings Identified',
      recommendation: 'Direct sourcing of porcelain tiles from Mombasa port clearance saved KES 700,000 against retail.'
    },
    {
      name: 'Professional Fees & Regulatory Permits',
      estimatedKes: 1800000,
      actualSpendKes: 1800000,
      variancePct: 0.0,
      status: 'On Budget',
      recommendation: 'NCA 0.5% statutory levy and county architectural plan approvals fully paid and cleared.'
    }
  ];

  const totalEstimatedKes = categories.reduce((acc, c) => acc + c.estimatedKes, 0);
  const totalActualKes = categories.reduce((acc, c) => acc + c.actualSpendKes, 0);
  const totalVarianceKes = totalActualKes - totalEstimatedKes;
  const totalVariancePct = Number(((totalVarianceKes / totalEstimatedKes) * 100).toFixed(1));

  const costSavingTips = [
    {
      title: 'Bulk Cement Sourcing via Bamburi Direct Depots',
      impactKes: 350000,
      description: 'By purchasing 1,200 bags of Bamburi 42.5N cement in 3 bulk phased deliveries directly from the Athi River plant, you bypass retail distributor markups and secure free freight.',
      category: 'Materials'
    },
    {
      title: 'Optimized Rebar Cut-List Scheduling',
      impactKes: 220000,
      description: 'Using BIM-optimized bar bending schedules reduces off-cut scrap waste from 8% down to 2.5%, saving over 400kg of high-tensile TMT steel.',
      category: 'Structural'
    },
    {
      title: 'Wet-Hire Heavy Excavator Rental Agreement',
      impactKes: 180000,
      description: 'Switching from daily dry-hire with unpredictable fuel billing to a bundled wet-hire contract for the 20-ton CAT excavator guarantees operator efficiency and fixed hourly output.',
      category: 'Plant Hire'
    }
  ];

  return (
    <div className={`bg-white rounded-3xl p-6 sm:p-8 border border-[#2B4560]/15 shadow-sm space-y-6 ${className}`}>
      
      {/* Header & Metric Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#2B4560]/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E9E6A]/10 text-[#1E9E6A] text-xs font-mono font-bold mb-2">
            <Coins className="w-3.5 h-3.5 text-[#C8A24A]" />
            <span>REAL-TIME COST ANALYTICS & BUDGET GUARD</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1B2B]">
            Cost Analytics & Financial Variance Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-[#2B4560]/75 mt-1">
            Comparing live escrow disbursements and verified invoice spends against baseline architectural estimates.
          </p>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center bg-[#F4F1EA] p-1 rounded-xl border border-[#2B4560]/15 text-xs">
          <button
            onClick={() => setActiveView('categories')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeView === 'categories' ? 'bg-[#0B1B2B] text-white shadow-xs' : 'text-[#2B4560] hover:text-[#0B1B2B]'
            }`}
          >
            Category Breakdown
          </button>
          <button
            onClick={() => setActiveView('recommendations')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeView === 'recommendations' ? 'bg-[#0B1B2B] text-white shadow-xs' : 'text-[#2B4560] hover:text-[#0B1B2B]'
            }`}
          >
            AI Cost-Saving Tips (3)
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#F4F1EA]/60 border border-[#2B4560]/10 space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#2B4560]/70 font-bold block">
            Baseline Estimated Budget
          </span>
          <span className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1B2B]">
            {api.formatMoney(totalEstimatedKes, currency)}
          </span>
          <span className="text-[11px] text-[#2B4560]/70 font-mono block">
            Approved BoQ for Karen Eco-Villa
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-[#F4F1EA]/60 border border-[#2B4560]/10 space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#2B4560]/70 font-bold block">
            Real-Time Verified Spend
          </span>
          <span className="font-display text-xl sm:text-2xl font-extrabold text-[#1F6FEB]">
            {api.formatMoney(totalActualKes, currency)}
          </span>
          <span className="text-[11px] text-[#1E9E6A] font-mono font-bold block">
            {Math.round((totalActualKes / totalEstimatedKes) * 100)}% of Budget Disbursed
          </span>
        </div>

        <div className={`p-5 rounded-2xl border space-y-1 ${
          totalVarianceKes <= 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <span className="text-[10px] font-mono uppercase font-bold block opacity-75">
            Net Financial Variance
          </span>
          <div className="flex items-center gap-2">
            <span className="font-display text-xl sm:text-2xl font-extrabold">
              {totalVarianceKes <= 0 ? `- ${api.formatMoney(Math.abs(totalVarianceKes), currency)}` : `+ ${api.formatMoney(totalVarianceKes, currency)}`}
            </span>
            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
              totalVarianceKes <= 0 ? 'bg-emerald-200 text-emerald-800' : 'bg-amber-200 text-amber-800'
            }`}>
              {totalVariancePct}%
            </span>
          </div>
          <span className="text-[11px] font-mono block opacity-80">
            {totalVarianceKes <= 0 ? 'Under Baseline Budget (Net Savings)' : 'Slight Variance Highlighted'}
          </span>
        </div>
      </div>

      {/* View 1: Category Breakdown */}
      {activeView === 'categories' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs font-mono font-bold text-[#2B4560]/60 pb-2 border-b border-[#2B4560]/10 px-3">
            <div className="md:col-span-4">Construction Category</div>
            <div className="md:col-span-2 text-right">Estimated Budget</div>
            <div className="md:col-span-2 text-right">Actual Spend</div>
            <div className="md:col-span-1 text-center">Variance</div>
            <div className="md:col-span-3 text-right">AI Recommendation & Status</div>
          </div>

          <div className="space-y-3">
            {categories.map((cat, idx) => {
              const isOverrun = cat.status === 'Potential Overrun';
              const isSavings = cat.status === 'Savings Identified';

              return (
                <div key={idx} className="p-4 rounded-2xl bg-[#F4F1EA]/40 border border-[#2B4560]/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
                  <div className="md:col-span-4 font-bold text-[#0B1B2B]">
                    {cat.name}
                  </div>
                  <div className="md:col-span-2 text-right font-mono text-[#2B4560]">
                    {api.formatMoney(cat.estimatedKes, currency)}
                  </div>
                  <div className="md:col-span-2 text-right font-mono font-bold text-[#0B1B2B]">
                    {api.formatMoney(cat.actualSpendKes, currency)}
                  </div>
                  <div className="md:col-span-1 text-center font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      isOverrun ? 'bg-amber-100 text-amber-800' :
                      isSavings ? 'bg-emerald-100 text-emerald-800' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {cat.variancePct > 0 ? `+${cat.variancePct}%` : `${cat.variancePct}%`}
                    </span>
                  </div>
                  <div className="md:col-span-3 text-right">
                    <span className="font-semibold text-[#0B1B2B] block truncate">
                      {cat.status}
                    </span>
                    <span className="text-[11px] text-[#2B4560]/70 block truncate">
                      {cat.recommendation}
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
          <div className="p-4 rounded-2xl bg-[#1F6FEB]/10 border border-[#1F6FEB]/20 flex items-start gap-3 text-xs text-[#0B1B2B]">
            <Lightbulb className="w-5 h-5 text-[#C8A24A] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-sm block">FUNDI AI Cost Optimization Engine</span>
              <p className="text-[#2B4560]/80 mt-0.5 leading-relaxed">
                By analyzing current Nairobi wholesale material indexes and labor outputs, our AI recommendations protect your project from market price volatility without sacrificing structural integrity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {costSavingTips.map((tip, idx) => (
              <div key={idx} className="bg-[#F4F1EA]/60 rounded-2xl p-5 border border-[#2B4560]/15 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1F6FEB] text-white font-bold">
                      {tip.category}
                    </span>
                    <span className="text-xs font-mono font-extrabold text-[#1E9E6A]">
                      Save ~{api.formatMoney(tip.impactKes, currency)}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#0B1B2B]">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-[#2B4560]/80 leading-relaxed">
                    {tip.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAppliedTips(prev => ({ ...prev, [tip.title]: true }))}
                  className={`w-full py-2 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    appliedTips[tip.title]
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#121417] hover:bg-[#EA580C] text-white'
                  }`}
                >
                  <span>{appliedTips[tip.title] ? 'Recommendation Applied' : 'Apply Recommendation'}</span>
                  {appliedTips[tip.title] ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" />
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
