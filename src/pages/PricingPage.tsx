import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Building2, Users, Briefcase } from 'lucide-react';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

export const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Transparent Revenue Model"
        title="Free for Owners. Performance-based for builders."
        subtitle="Project owners configure floors, generate budgets, hire talent, and track compliance at zero software fee. Transparent settlement terms across every milestone."
        imageSrc={APP_IMAGES.projectModernApartments}
        imageAlt="Modern concrete and timber apartment building facade"
        metrics={[
          { label: 'Project Owners', value: 'KES 0', hint: 'Free scope & tracking', accent: 'emerald' },
          { label: 'Builder Fee', value: '2.0% – 3.5%', hint: 'Only on paid milestones', accent: 'orange' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tier 1: Owners */}
          <StaggerItem>
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] flex flex-col justify-between h-full">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EA580C]/10 text-[#EA580C] flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-[#16A34A] font-bold uppercase">
                    Zero Platform Fee
                  </span>
                </div>

                <h3 className="font-display font-bold text-xl text-[#111827]">
                  Owners &amp; Diaspora
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 mb-6">
                  For individuals and diaspora building homes or multi-storey apartment blocks in Kenya.
                </p>

                <div className="mb-6">
                  <span className="font-display font-bold text-3xl text-[#111827] tabular-nums">KES 0</span>
                  <span className="text-xs text-[#6B7280] block font-mono mt-0.5">Free forever to plan, hire and manage</span>
                </div>

                <ul className="space-y-3 text-xs text-[#4B5563]">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Unlimited storeys &amp; per-floor room scoping</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Instant cost schedules &amp; BoQ variance alerts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Kenya Statutory Compliance checklist engine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Paystack stage receipts via M-Pesa, Card &amp; Bank</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8 mt-6 border-t border-[#E5E7EB]">
                <Link
                  to="/app/projects/new"
                  className="w-full py-2.5 px-4 bg-[#121417] hover:bg-[#EA580C] text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Post Your Project Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Tier 2: Contractors & Crews */}
          <StaggerItem>
            <div className="relative bg-[#121417] text-white rounded-2xl p-6 sm:p-8 border border-[#EA580C]/40 shadow-xl flex flex-col justify-between h-full overflow-hidden">
              <div className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none" />
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EA580C]/20 text-[#EA580C] flex items-center justify-center font-bold">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-[#EA580C] font-bold uppercase">
                    Most Active
                  </span>
                </div>

                <h3 className="font-display font-bold text-xl text-white">
                  Contractors &amp; Crews
                </h3>
                <p className="text-xs text-gray-300 mt-1 mb-6">
                  NCA registered building firms, gang leads, and craftspersons.
                </p>

                <div className="mb-6">
                  <span className="font-display font-bold text-3xl text-white tabular-nums">2.0% – 3.5%</span>
                  <span className="text-xs text-gray-400 block font-mono mt-0.5">Success fee only upon settled stage</span>
                </div>

                <ul className="space-y-3 text-xs text-gray-200">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>Clear milestone schedules before site mobilization</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>Direct M-Pesa crew attendance &amp; wage ledger</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>Builds verified construction track record</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>Structured Fiverr-style package storefront</span>
                  </li>
                </ul>
              </div>

              <div className="relative pt-8 mt-6 border-t border-white/10">
                <Link
                  to="/marketplace?tab=freelancers"
                  className="w-full py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Browse Talent Marketplace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Tier 3: Enterprise Developers */}
          <StaggerItem>
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F7F7F5] text-[#111827] border border-[#E5E7EB] flex items-center justify-center font-bold mb-4">
                  <Briefcase className="w-5 h-5" />
                </div>

                <h3 className="font-display font-bold text-xl text-[#111827]">
                  Enterprise &amp; Commercial
                </h3>
                <p className="text-xs text-[#4B5563] mt-1 mb-6">
                  Property developers, REITs, institutions and SACCO housing projects.
                </p>

                <div className="mb-6">
                  <span className="font-display font-bold text-3xl text-[#111827]">Custom</span>
                  <span className="text-xs text-[#6B7280] block font-mono mt-0.5">Annual SLA &amp; dedicated reporting</span>
                </div>

                <ul className="space-y-3 text-xs text-[#4B5563]">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Multi-site Portfolio Command Centre dashboard</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>One-click board report PDF &amp; CSV audit export</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Dedicated clerk of works on-site verification</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Custom stage approval &amp; Paystack payout workflows</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8 mt-6 border-t border-[#E5E7EB]">
                <Link
                  to="/investors"
                  className="w-full py-2.5 px-4 bg-[#F7F7F5] border border-[#E5E7EB] hover:border-[#121417] text-[#111827] font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Inquire for Corporate License</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </div>
  );
};
