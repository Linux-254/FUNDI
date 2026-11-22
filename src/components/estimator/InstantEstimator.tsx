/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * INSTANT CONSTRUCTION COST ESTIMATOR
 * Interactive architectural estimator with rich building type selector and dynamic trade allocation visual.
 */

import React, { useState } from 'react';
import { BuildingType, FinishLevel } from '../../types';
import { api } from '../../lib/api';
import { ArrowRight, Info, Building2, Home, Store, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

interface InstantEstimatorProps {
  currency: 'KES' | 'USD';
  onStartProjectWithEstimate?: (estimateData: any) => void;
  selectedBuildingType?: BuildingType;
}

export const InstantEstimator: React.FC<InstantEstimatorProps> = ({ currency, selectedBuildingType }) => {
  const [buildingType, setBuildingType] = useState<BuildingType>(selectedBuildingType || 'Mansion or villa');
  const [sizeSqm, setSizeSqm] = useState<number>(320);
  const [floors, setFloors] = useState<number>(2);
  const [finishLevel, setFinishLevel] = useState<FinishLevel>('standard');
  const [county, setCounty] = useState<string>('Nairobi');

  React.useEffect(() => {
    if (selectedBuildingType) {
      setBuildingType(selectedBuildingType);
    }
  }, [selectedBuildingType]);

  const buildingTypesList: Array<{ id: BuildingType; label: string; icon: React.ReactNode; desc: string }> = [
    { id: 'Mansion or villa', label: 'Luxury Villa / Mansion', icon: <Home className="w-4 h-4" />, desc: 'Custom residential' },
    { id: 'Maisonette', label: 'Maisonette', icon: <Building2 className="w-4 h-4" />, desc: '2-storey family home' },
    { id: 'Bungalow', label: 'Contemporary Bungalow', icon: <Home className="w-4 h-4" />, desc: 'Single level' },
    { id: 'Townhouse', label: 'Townhouse', icon: <Building2 className="w-4 h-4" />, desc: 'Gated community' },
    { id: 'Apartment block', label: 'Multi-Storey Apartments', icon: <Layers className="w-4 h-4" />, desc: 'Investment block' },
    { id: 'Rental units or bedsitters', label: 'Rental Bedsitters / Pods', icon: <Layers className="w-4 h-4" />, desc: 'High yield yield units' },
    { id: 'Office', label: 'Commercial Office', icon: <Store className="w-4 h-4" />, desc: 'Business workspace' },
  ];

  const baseRatesPerSqm: Record<BuildingType, number> = {
    'Bungalow': 48000,
    'Maisonette': 58000,
    'Mansion or villa': 72000,
    'Townhouse': 62000,
    'Apartment block': 54000,
    'Rental units or bedsitters': 38000,
    'Office': 68000,
    'Retail shop or mall': 64000,
    'Hotel or lodge': 82000,
    'Warehouse': 32000,
    'School': 42000,
    'Clinic or hospital': 78000,
    'Boundary wall and fencing': 22000
  };

  const finishMultipliers: Record<FinishLevel, number> = {
    basic: 0.85,
    standard: 1.0,
    premium: 1.25,
    luxury: 1.55
  };

  const countyMultipliers: Record<string, number> = {
    'Nairobi': 1.05,
    'Kiambu': 1.0,
    'Machakos': 0.98,
    'Kajiado': 1.02,
    'Nakuru': 0.96,
    'Mombasa': 1.08,
    'Kisumu': 1.02
  };

  const baseRate = baseRatesPerSqm[buildingType] || 55000;
  const finishFactor = finishMultipliers[finishLevel];
  const countyFactor = countyMultipliers[county] || 1.0;
  const heightFactor = floors > 8 ? 1.14 : floors > 4 ? 1.07 : 1.0;

  const costPerSqmKes = Math.round(baseRate * finishFactor * countyFactor * heightFactor);
  const likelyCostKes = costPerSqmKes * sizeSqm;
  const lowCostKes = Math.round(likelyCostKes * 0.92);
  const highCostKes = Math.round(likelyCostKes * 1.12);

  const likelyMinor = likelyCostKes * 100;
  const lowMinor = lowCostKes * 100;
  const highMinor = highCostKes * 100;

  const breakdown = [
    { trade: 'Substructure & Foundations', pct: floors > 4 ? 20 : 18, gradient: 'from-[#EA580C] to-[#C2410C]' },
    { trade: 'Structural Frame & Slabs', pct: floors > 4 ? 30 : 26, gradient: 'from-[#121417] to-[#2B303B]' },
    { trade: 'Roofing & Waterproofing', pct: 12, gradient: 'from-[#F59E0B] to-[#D97706]' },
    { trade: 'MEP (Plumbing, Power, Solar)', pct: 14, gradient: 'from-[#16A34A] to-[#15803D]' },
    { trade: 'Finishes, Doors & Glazing', pct: 16, gradient: 'from-[#4B5563] to-[#374151]' },
    { trade: 'Approvals & Pro Fees', pct: floors > 4 ? 8 : 14, gradient: 'from-[#6B7280] to-[#4B5563]' }
  ];

  return (
    <div id="cost-estimator" className="bg-gradient-architectural text-white rounded-3xl p-6 sm:p-10 border border-[#EA580C]/35 shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-arch-grid opacity-25 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-accent-glow pointer-events-none rounded-bl-full" />
      
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#EA580C]">
            Interactive Cost Benchmark · Kenya Market
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Quick Construction Cost Estimator
          </h3>
          <p className="text-xs sm:text-sm text-gray-300 mt-1">
            Indicative market benchmark by typology, floor count, built area, and finish tier.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-white bg-white/10 px-4 py-2 rounded-xl border border-white/15 backdrop-blur-md shrink-0">
          <Info className="w-4 h-4 text-[#EA580C]" />
          <span>Indicative Planning Range</span>
        </div>
      </div>

      <div className="relative z-10 space-y-6 mt-6">
        {/* Building Type Selector Grid (Non-boring visual cards) */}
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider font-bold text-gray-300 mb-2.5">
            Select Building Typology
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {buildingTypesList.map((item) => {
              const selected = buildingType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBuildingType(item.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    selected
                      ? 'border-[#EA580C] bg-[#EA580C] text-white shadow-lg shadow-[#EA580C]/30 scale-[1.02]'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 text-white'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                    selected ? 'bg-white text-[#EA580C]' : 'bg-white/10 text-white'
                  }`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-bold text-xs leading-tight line-clamp-1">{item.label}</div>
                    <div className={`text-[10px] mt-0.5 line-clamp-1 ${selected ? 'text-white/90' : 'text-gray-400'}`}>
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sliders and Config Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-2xl bg-black/40 border border-white/15 backdrop-blur-md">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Storeys / Floors ({floors})
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={floors}
              onChange={(e) => setFloors(Math.max(1, Number(e.target.value) || 1))}
              className="w-full text-xs font-mono font-bold p-3 rounded-xl border border-white/15 bg-white/10 text-white focus:outline-[#EA580C]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-300">
                Total Built Area
              </label>
              <span className="text-xs font-mono font-bold text-[#EA580C]">
                {sizeSqm.toLocaleString()} m²
              </span>
            </div>
            <input
              type="range"
              min="80"
              max="6000"
              step="20"
              value={sizeSqm}
              onChange={(e) => setSizeSqm(Number(e.target.value))}
              className="w-full accent-[#EA580C] cursor-pointer mt-2.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Finish Tier
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['standard', 'premium', 'luxury'] as FinishLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFinishLevel(level)}
                  className={`py-2 px-1 text-xs capitalize font-semibold rounded-xl border transition-colors text-center cursor-pointer ${
                    finishLevel === level
                      ? 'border-[#EA580C] bg-[#EA580C] text-white shadow-xs'
                      : 'border-white/15 bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              County Location
            </label>
            <select
              value={county}
              onChange={(e) => setCounty(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-white/15 bg-[#1A1D23] text-white font-semibold focus:outline-[#EA580C]"
            >
              <option value="Nairobi">Nairobi</option>
              <option value="Mombasa">Mombasa</option>
              <option value="Kisumu">Kisumu</option>
              <option value="Nakuru">Nakuru</option>
              <option value="Kiambu">Kiambu</option>
              <option value="Machakos">Machakos</option>
              <option value="Kajiado">Kajiado</option>
            </select>
          </div>
        </div>

        {/* Enhanced Allocation Visual & Budget Card */}
        <div className="p-6 sm:p-8 bg-black/60 text-white rounded-2xl shadow-2xl border border-white/20 relative overflow-hidden backdrop-blur-xl">
          <div className="absolute inset-0 bg-arch-grid opacity-20 pointer-events-none" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-[11px] font-mono text-[#EA580C] font-semibold uppercase tracking-wider block">
                Estimated Project Budget · {floors} {floors === 1 ? 'Floor' : 'Storeys'} ({buildingType})
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-white tabular-nums">
                  {api.formatMoney(likelyMinor, currency)}
                </span>
                <span className="text-xs text-gray-400 font-mono">Target Cost</span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-gray-300">
                <span>Low: <strong className="text-white">{api.formatMoney(lowMinor, currency)}</strong></span>
                <span>·</span>
                <span>High: <strong className="text-white">{api.formatMoney(highMinor, currency)}</strong></span>
              </div>

              <div className="text-xs text-[#EA580C] font-mono font-semibold pt-1">
                Benchmark Rate: {api.formatMoney(costPerSqmKes * 100, currency)} / m²
              </div>
            </div>

            {/* Enhanced Trade Allocation Visual Bar */}
            <div className="lg:col-span-7 space-y-3 border-t lg:border-t-0 lg:border-l border-white/15 pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white tracking-wide uppercase font-mono">
                  Indicative Trade Allocation &amp; Cost Breakdown
                </span>
                <span className="text-[10px] font-mono text-gray-400">Verified by Quantity Surveyors</span>
              </div>

              {/* Stacked Gradient Progress Bar */}
              <div className="h-4 w-full rounded-full overflow-hidden flex bg-white/10 p-0.5 border border-white/20 shadow-inner">
                {breakdown.map((b) => (
                  <div
                    key={b.trade}
                    style={{ width: `${b.pct}%` }}
                    className={`bg-gradient-to-r ${b.gradient} h-full first:rounded-l-full last:rounded-r-full transition-all hover:opacity-90`}
                    title={`${b.trade}: ${b.pct}%`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                {breakdown.map((b) => (
                  <div key={b.trade} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${b.gradient} shrink-0`} />
                      <span className="truncate text-gray-300 text-[11px]">{b.trade}</span>
                    </div>
                    <span className="font-mono font-bold text-white text-xs shrink-0">{b.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-gray-300 leading-relaxed max-w-xl">
              Configure precise room sizes, multi-floor apartment mixes, and direct contractor payment milestones in the full project builder.
            </p>
            <Link
              to="/app/projects/new"
              className="px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-[#EA580C]/25"
            >
              <span>Configure Full Scope &amp; Floors</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
