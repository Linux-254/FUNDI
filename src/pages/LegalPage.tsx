import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection } from '../components/motion/ScrollPrimitives';

type LegalTab = 'terms' | 'privacy' | 'payments' | 'safety';

const pathToTab = (pathname: string): LegalTab => {
  if (pathname.endsWith('/privacy')) return 'privacy';
  if (pathname.endsWith('/payments')) return 'payments';
  if (pathname.endsWith('/safety')) return 'safety';
  return 'terms';
};

export const LegalPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<LegalTab>(() => pathToTab(location.pathname));

  useEffect(() => {
    setActiveTab(pathToTab(location.pathname));
  }, [location.pathname]);

  const handleSelectTab = (tab: LegalTab) => {
    setActiveTab(tab);
    navigate(`/legal/${tab}`, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="Statutory Legal & Governance"
        title="Legal Agreements & Platform Disclaimers"
        subtitle="Terms of service, Kenya Data Protection Act (2019) privacy standards, Paystack stage payment policies, and construction non-liability disclosures."
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="Architectural contracts and compliance agreements"
        metrics={[
          { label: 'Launch Jurisdiction', value: 'Kenya Law', hint: 'KDPA 2019 · Global Ready' },
          { label: 'Last Revised', value: 'Q4 2026', hint: 'Production standard', accent: 'orange' },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        {/* Frosted Navigation Tabs */}
        <div className="glass-panel-light rounded-2xl p-2 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'terms', label: 'Terms & Non-Liability' },
            { id: 'privacy', label: 'Privacy & Data Notice (KDPA 2019)' },
            { id: 'payments', label: 'Paystack & Stage Terms' },
            { id: 'safety', label: 'Safety & OSHA Policies' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id as LegalTab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#121417] text-white shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Panel */}
        <RevealSection className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] max-w-none text-xs sm:text-sm leading-relaxed text-[#4B5563] space-y-4">
          <div className="flex items-center gap-2 pb-4 border-b border-[#E5E7EB]">
            <Scale className="w-4 h-4 text-[#EA580C]" />
            <span className="font-mono text-xs font-semibold text-[#111827] uppercase">
              BuildGrid Governance Repository
            </span>
          </div>

          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">1. Terms of Service</h2>
              <p>
                Welcome to BuildGrid (&ldquo;Platform&rdquo;), a construction marketplace, project tracking, and property platform launching in Kenya and designed for international markets. By using BuildGrid as a Project Owner, Contractor, Professional, Supplier, or Home Seeker, you agree to these Terms.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">2. Platform Non-Liability &amp; Site Photos</h3>
              <p>
                BuildGrid provides estimation tools, verified talent discovery, e-commerce logistics, and project dashboards. Architectural designs, structural sign-offs, property titles, and physical building works are executed independently by licensed third parties. Progress photos uploaded to project dashboards are supplied by project participants for visual tracking only; BuildGrid does not warrant workmanship, structural safety, or budget finality and assumes no construction liability.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">3. AI &amp; Cost Estimates Disclaimer</h3>
              <p>
                AI-generated budget ranges, timeline estimates, and property matches are indicative planning guides. Users must confirm quantities and pricing with registered Quantity Surveyors and contractors prior to entering binding contracts.
              </p>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Privacy &amp; Contact Protection Notice (KDPA 2019)
              </h2>
              <p>
                BuildGrid complies with the Kenya Data Protection Act 2019 and international data protection best practices.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">1. Public Profile Privacy Masking</h3>
              <p>
                While professionals and property sellers undergo credential and registration checks (e.g., BORAQS, EBK, NCA, NITA), BuildGrid masks direct license numbers, personal phone numbers, and private contact identifiers on public cards until an inquiry or booking is formally confirmed.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">2. Access &amp; Deletion Rights</h3>
              <p>
                Users may request export, correction, or deletion of personal account records at any time through support@buildgrid.africa.
              </p>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Paystack Stage Settlement &amp; Checkout Framework
              </h2>
              <p>
                Project stage payouts, material purchases, heavy machinery leases, and home viewing deposits are processed via Paystack (supporting M-Pesa, debit/credit cards, and bank transfers). BuildGrid does not hold unregulated escrow custody balances; payments settle directly upon owner approval or checkout confirmation with verifiable Paystack transaction references.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">1. Defects Liability Retention</h3>
              <p>
                Where agreed between an Owner and Contractor, a percentage retention line item can be tracked on the project milestone ledger until snag inspection clearance.
              </p>
            </div>
          )}

          {activeTab === 'safety' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Occupational Safety &amp; Health (OSHA 2007) Policy
              </h2>
              <p>
                All active construction sites managed on BuildGrid in Kenya must observe the Occupational Safety and Health Act 2007 (OSHA) enforced by the Directorate of Occupational Safety and Health Services (DOSHS).
              </p>
              <p>
                Mandatory site safety practices include compliant personal protective equipment (PPE), daily safety briefings, first-aid stations, and active Contractors All Risk (CAR) and WIBA insurance policies prior to excavation.
              </p>
            </div>
          )}
        </RevealSection>
      </div>
    </div>
  );
};
