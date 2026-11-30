/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * INSTANT CONSTRUCTION COST ESTIMATOR
 * Compact, mobile-first basalt-textured budget estimator featuring
 * Rule-of-Thirds output balance, interactive RatioWheel stage split,
 * and plain-language AI construction budget estimation.
 */

import React, { useState } from 'react';
import { BuildingType, FinishLevel } from '../../types';
import { api } from '../../lib/api';
import { aiClient, AiBudgetEstimateResponse } from '../../lib/ai';
import { RatioWheel } from '../common/RatioWheel';
import {
  ArrowRight,
  Building2,
  Home,
  Store,
  Layers,
  Sparkles,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface InstantEstimatorProps {
  currency: 'KES' | 'USD';
  onStartProjectWithEstimate?: (estimateData: unknown) => void;
  selectedBuildingType?: BuildingType;
}

export const InstantEstimator: React.FC<InstantEstimatorProps> = ({
  currency,
  selectedBuildingType,
}) => {
  const [buildingType, setBuildingType] = useState<BuildingType>(
    selectedBuildingType || 'Mansion or villa'
  );
  const [sizeSqm, setSizeSqm] = useState<number>(320);
  const [floors, setFloors] = useState<number>(2);
  const [finishLevel, setFinishLevel] = useState<FinishLevel>('standard');
  const [county, setCounty] = useState<string>('Nairobi');

  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiEstimate, setAiEstimate] = useState<AiBudgetEstimateResponse | null>(null);

  React.useEffect(() => {
    if (selectedBuildingType) {
      setBuildingType(selectedBuildingType);
    }
  }, [selectedBuildingType]);

  const buildingTypesList: Array<{
    id: BuildingType;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'Mansion or villa', label: 'Villa', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'Maisonette', label: 'Maisonette', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'Bungalow', label: 'Bungalow', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'Townhouse', label: 'Townhouse', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'Apartment block', label: 'Apartments', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'Rental units or bedsitters', label: 'Rentals', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'Office', label: 'Commercial', icon: <Store className="w-3.5 h-3.5" /> },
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
    'Boundary wall and fencing': 22000,
  };

  const finishMultipliers: Record<FinishLevel, number> = {
    basic: 0.85,
    standard: 1.0,
    premium: 1.25,
    luxury: 1.55,
  };

  const countyMultipliers: Record<string, number> = {
    'Nairobi': 1.05,
    'Kiambu': 1.0,
    'Machakos': 0.98,
    'Kajiado': 1.02,
    'Nakuru': 0.96,
    'Mombasa': 1.08,
    'Kisumu': 1.02,
    'International (USD Benchmark)': 1.15,
  };

  const baseRate = baseRatesPerSqm[buildingType] || 55000;
  const finishFactor = finishMultipliers[finishLevel];
  const countyFactor = countyMultipliers[county] || 1.0;
  const heightFactor = floors > 8 ? 1.14 : floors > 4 ? 1.07 : 1.0;

  const costPerSqmKes = Math.round(baseRate * finishFactor * countyFactor * heightFactor);
  const likelyCostKes = costPerSqmKes * sizeSqm;
  const lowCostKes = Math.round(likelyCostKes * 0.92);
  const highCostKes = Math.round(likelyCostKes * 1.12);
  const estimatedDurationWeeks = Math.max(12, Math.round(floors * 6 + sizeSqm / 35));

  const likelyMinor = likelyCostKes * 100;
  const lowMinor = lowCostKes * 100;
  const highMinor = highCostKes * 100;

  const breakdown = [
    { id: 'foundation', label: 'Foundation & Groundwork', pct: floors > 4 ? 20 : 18, color: '#DF551E' },
    { id: 'structure', label: 'Main Structure & Slabs', pct: floors > 4 ? 30 : 26, color: '#E5EFE8' },
    { id: 'roofing', label: 'Roofing & Waterproofing', pct: 12, color: '#94A3B8' },
    { id: 'mep', label: 'Plumbing, Power & Solar', pct: 14, color: '#16A34A' },
    { id: 'finishes', label: 'Finishes & Joinery', pct: 16, color: '#CBD5E1' },
    { id: 'permits', label: 'Permits & Pro Fees', pct: floors > 4 ? 8 : 14, color: '#64748B' },
  ];

  const wheelSegments = breakdown.map((b) => ({
    id: b.id,
    label: b.label,
    pct: b.pct,
    color: b.color,
    valueLabel: api.formatMoney(Math.round((likelyMinor * b.pct) / 100), currency),
  }));

  const handleRunAiEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await aiClient.estimateBudget({
        description: aiQuery.trim(),
        buildingType,
        country: county.includes('International') ? 'International' : 'Kenya',
        region: county,
        currency,
        floors,
        areaSqm: sizeSqm,
        finishLevel,
      });
      setAiEstimate(res);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI estimate.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      id="cost-estimator"
      className="surface-basalt-gradient text-white rounded-2xl p-3.5 sm:p-5 border border-white/10 shadow-lg"
    >
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div>
          <span className="text-[11px] font-semibold text-[#DF551E] uppercase tracking-wide">
            Quick Budget Showcase
          </span>
          <h3 className="font-display text-base sm:text-xl font-bold text-white leading-tight">
            Estimate Your Build Cost
          </h3>
        </div>
        <Link
          to="/app/projects/new"
          className="text-xs font-semibold text-[#E5EFE8] hover:text-[#DF551E] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
        >
          <span>Full Project Scope</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </div>

      <div className="space-y-2.5 sm:space-y-3 mt-2.5 sm:mt-3">
        {/* Single-Row Typology Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {buildingTypesList.map((item) => {
            const selected = buildingType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setBuildingType(item.id)}
                className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#DF551E] text-white'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-gray-200'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Compact Config Row — 2-col tight layout on mobile, 12-col on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3 py-2.5 border-y border-white/10 items-end">
          <div className="col-span-1 lg:col-span-2">
            <label className="block text-[11px] font-medium text-gray-300 mb-1">
              Storeys
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={floors}
              onChange={(e) => setFloors(Math.max(1, Number(e.target.value) || 1))}
              className="w-full h-9 text-xs sm:text-sm font-semibold px-2.5 rounded-xl border border-white/10 bg-white/[0.06] text-white focus:outline-hidden focus:border-[#DF551E] tabular-nums"
            />
          </div>

          <div className="col-span-1 lg:col-span-3 lg:order-4">
            <label className="block text-[11px] font-medium text-gray-300 mb-1">
              Market Region
            </label>
            <select
              value={county}
              onChange={(e) => setCounty(e.target.value)}
              className="w-full h-9 text-xs px-2.5 rounded-xl border border-white/10 bg-[#20242C] text-white font-semibold focus:outline-hidden focus:border-[#DF551E]"
            >
              <option value="Nairobi">Nairobi, Kenya</option>
              <option value="Mombasa">Mombasa, Kenya</option>
              <option value="Kisumu">Kisumu, Kenya</option>
              <option value="Nakuru">Nakuru, Kenya</option>
              <option value="Kiambu">Kiambu, Kenya</option>
              <option value="Machakos">Machakos, Kenya</option>
              <option value="Kajiado">Kajiado, Kenya</option>
              <option value="International (USD Benchmark)">Global Benchmark</option>
            </select>
          </div>

          <div className="col-span-2 lg:col-span-3 lg:order-2">
            <div className="flex items-center justify-between mb-1 text-[11px]">
              <label className="font-medium text-gray-300">Built Area</label>
              <span className="font-bold text-[#DF551E] tabular-nums">
                {sizeSqm.toLocaleString()} m²
              </span>
            </div>
            <div className="h-7 sm:h-9 flex items-center px-0.5">
              <input
                type="range"
                min="80"
                max="6000"
                step="20"
                value={sizeSqm}
                onChange={(e) => setSizeSqm(Number(e.target.value))}
                className="w-full accent-[#DF551E] cursor-pointer"
              />
            </div>
          </div>

          <div className="col-span-2 lg:col-span-4 lg:order-3">
            <label className="block text-[11px] font-medium text-gray-300 mb-1">
              Finish Tier
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['standard', 'premium', 'luxury'] as FinishLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFinishLevel(level)}
                  className={`h-9 px-2 text-xs capitalize font-semibold rounded-xl transition-colors flex items-center justify-center whitespace-nowrap cursor-pointer ${
                    finishLevel === level
                      ? 'bg-[#DF551E] text-white'
                      : 'bg-white/[0.06] text-gray-300 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Showcase Output + Ratio Wheel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs font-semibold text-[#DF551E] block">
              {floors} {floors === 1 ? 'Storey' : 'Storeys'} · {buildingType}
            </span>
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight tabular-nums leading-none">
              {api.formatMoney(likelyMinor, currency)}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-300 tabular-nums">
              <span>
                Range: <strong className="text-white">{api.formatMoney(lowMinor, currency)}</strong> –{' '}
                <strong className="text-white">{api.formatMoney(highMinor, currency)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#E5EFE8] font-semibold">
                {api.formatMoney(costPerSqmKes * 100, currency)} / m²
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#4ADE80]" />
                <span>~{estimatedDurationWeeks} wks</span>
              </span>
            </div>

            {/* Compact Single-Line AI Prompt */}
            <form onSubmit={handleRunAiEstimate} className="flex items-center gap-1.5 pt-0.5">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder='Ask AI: e.g. "3-bed bungalow in Ruiru"'
                className="flex-1 min-w-0 h-9 text-xs px-3 rounded-full bg-black/30 border border-white/10 text-white placeholder:text-gray-400 focus:outline-hidden focus:border-[#DF551E]"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="h-9 px-3 rounded-full bg-white/[0.1] hover:bg-[#DF551E] disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#DF551E]" />
                <span>{aiLoading ? 'Estimating...' : 'AI Check'}</span>
              </button>
            </form>

            {aiError && <p className="text-xs text-rose-300">{aiError}</p>}

            {aiEstimate && (
              <div className="p-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs flex items-center justify-between gap-2">
                <span className="text-gray-200 line-clamp-2">{aiEstimate.summary}</span>
                <strong className="text-[#4ADE80] tabular-nums shrink-0">
                  {api.formatMoney(aiEstimate.estimatedTarget * 100, currency)}
                </strong>
              </div>
            )}

            <div>
              <Link
                to="/app/projects/new"
                className="inline-flex items-center justify-center gap-2 h-9 px-4 bg-[#DF551E] hover:bg-[#C24515] text-white font-semibold text-xs rounded-xl transition-colors whitespace-nowrap"
              >
                <span>Start Project Scope</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 pt-2.5 border-t border-white/10 lg:pt-0 lg:border-t-0 lg:border-l lg:border-white/10 lg:pl-5">
            <RatioWheel
              segments={wheelSegments}
              centerTitle="Estimate"
              centerValue="100%"
              centerHint={api.formatMoney(likelyMinor, currency)}
              theme="dark"
              size={148}
            />
          </div>
        </div>

        <p className="text-[11px] text-gray-400 flex items-center gap-2 pt-2 border-t border-white/10">
          <ShieldAlert className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
          <span>Indicative showcase only; verify soil tests and stamped drawings before committing funds.</span>
        </p>
      </div>
    </div>
  );
};
