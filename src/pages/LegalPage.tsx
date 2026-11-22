import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection } from '../components/motion/ScrollPrimitives';

export const LegalPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy' | 'escrow' | 'safety'>('terms');

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="Statutory Legal & Governance"
        title="Legal Agreements & Governance Policies"
        subtitle="Terms of service, Kenya Data Protection Act (2019) privacy standards, stage settlement frameworks, and site OSHA 2007 compliance."
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="Architectural contracts and blueprint drawings"
        metrics={[
          { label: 'Jurisdiction', value: 'Kenya Law', hint: 'KDPA 2019 · OSHA 2007' },
          { label: 'Last Revised', value: 'Q4 2026', hint: 'Production standard', accent: 'orange' },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        {/* Frosted Navigation Tabs */}
        <div className="glass-panel-light rounded-2xl p-2 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'terms', label: 'Terms of Service' },
            { id: 'privacy', label: 'Privacy & Data Notice (KDPA 2019)' },
            { id: 'escrow', label: 'Payment & Escrow Preview Terms' },
            { id: 'safety', label: 'Safety & OSHA Policies' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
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
              FUNDI Governance Repository
            </span>
          </div>

          {activeTab === 'terms' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">1. Terms of Service</h2>
              <p>
                Welcome to FUNDI (&ldquo;Platform&rdquo;), operated by FUNDI Technology Ltd (Kenya). By accessing or registering on the Platform as an Owner, Contractor, Expert, or Artisan, you agree to comply with these Terms of Service.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">2. Scope of Services &amp; Professional Independence</h3>
              <p>
                FUNDI provides construction project scoping, package matchmaking, material/machinery e-commerce procurement, stage tracking, and compliance checklists. Architectural designs, engineering sign-offs, and physical building works are executed independently by licensed professionals and contractors.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">3. Payment Verification &amp; Records</h3>
              <p>
                Direct milestone disbursements via M-Pesa, bank RTGS, or pay-on-delivery are documented alongside stage evidence logs so both client and contractor maintain clear financial records.
              </p>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Kenya Data Protection Act (2019) Compliance Notice
              </h2>
              <p>
                FUNDI complies with the Kenya Data Protection Act 2019 and guidance from the Office of the Data Protection Commissioner (ODPC).
              </p>
              <h3 className="font-bold text-sm text-[#111827]">1. Project &amp; Professional Verification Data</h3>
              <p>
                Registration records (BORAQS, EBK, NCA practising licenses, and project drawings) are collected strictly for credential checks, permitting workflows, and project coordination.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">2. Access &amp; Deletion Rights</h3>
              <p>
                Users may request export, correction, or deletion of personal account records at any time through support@fundi.build.
              </p>
            </div>
          )}

          {activeTab === 'escrow' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Milestone Settlement &amp; Escrow Preview Framework
              </h2>
              <p>
                Projects currently operate primarily through direct milestone settlement schedules (Mobilization, Substructure, Superstructure, Finishes, Retention). Optional escrow custody architecture remains maintained under consideration for enterprise activation with regulated banking trustees.
              </p>
              <h3 className="font-bold text-sm text-[#111827]">1. Defects Liability Retention</h3>
              <p>
                Where agreed in the project schedule, a 5% defects liability retention holdback can be tracked until post-handover snag clearance.
              </p>
            </div>
          )}

          {activeTab === 'safety' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111827]">
                Occupational Safety &amp; Health (OSHA 2007) Policy
              </h2>
              <p>
                All active construction sites managed on FUNDI must observe the Occupational Safety and Health Act 2007 (OSHA) enforced by the Directorate of Occupational Safety and Health Services (DOSHS).
              </p>
              <p>
                Mandatory site safety requirements include compliant personal protective equipment (PPE), daily safety briefings, first-aid stations, and active Contractors All Risk (CAR) and WIBA insurance policies prior to excavation.
              </p>
            </div>
          )}
        </RevealSection>
      </div>
    </div>
  );
};
