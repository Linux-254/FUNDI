import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Scale, Lock, Landmark } from 'lucide-react';

import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B1B2B] text-[#D9DEE3] border-t border-[#2B4560]/30 pt-16 pb-12 w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Brand Header & Acronym Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-8 border-b border-[#2B4560]/30 gap-4">
          <BrandLogo theme="dark" variant="full" />
          <BrandLogo variant="stamp" />
        </div>



        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Workspace & Platform</h4>
            <ul className="space-y-2.5 text-xs text-[#D9DEE3]/80">
              <li><Link to="/dashboard" className="hover:text-white transition-colors font-medium">Projects Dashboard</Link></li>
              <li><Link to="/homes" className="hover:text-[#1E9E6A] transition-colors font-bold text-white flex items-center gap-1.5"><span className="text-[#1E9E6A]">●</span> FUNDI Homes (Rentals & Pre-Booking)</Link></li>
              <li><Link to="/blueprint" className="hover:text-[#1F6FEB] transition-colors font-semibold text-white">CAD Design Studio</Link></li>
              <li><Link to="/skills" className="hover:text-[#C8A24A] transition-colors font-semibold text-white">Trade Skills & NCA Matrix</Link></li>
              <li><Link to="/instagram" className="hover:text-[#1E9E6A] transition-colors font-semibold text-white">Site Stories Feed</Link></li>
              <li><Link to="/app/projects/proj-karen-villa" className="hover:text-white transition-colors">Karen Villa Workspace</Link></li>
              <li><Link to="/knowledge-base" className="hover:text-white transition-colors text-[#C8A24A] font-semibold">Guides, Standards & Checklists</Link></li>
              <li><Link to="/marketplace" className="hover:text-white transition-colors">Market (Materials & Machinery)</Link></li>
              <li><Link to="/trust" className="hover:text-white transition-colors">CBK Escrow Vault</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Regulatory & Compliance</h4>
            <ul className="space-y-2.5 text-xs text-[#D9DEE3]/80">
              <li><span className="text-white/60">BORAQS Regulated Architects & QS</span></li>
              <li><span className="text-white/60">Engineers Board of Kenya (EBK)</span></li>
              <li><span className="text-white/60">National Construction Authority (NCA)</span></li>
              <li><span className="text-white/60">NEMA Environmental Licences</span></li>
              <li><span className="text-white/60">ODPC Data Protection Act 2019</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Governance & Legal</h4>
            <ul className="space-y-2.5 text-xs text-[#D9DEE3]/80">
              <li><Link to="/legal/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/legal/privacy" className="hover:text-white transition-colors">Privacy & Data Notice</Link></li>
              <li><Link to="/legal/escrow-terms" className="hover:text-white transition-colors">Escrow Trust Framework</Link></li>
              <li><Link to="/legal/disputes" className="hover:text-white transition-colors">ADR & Dispute Resolution</Link></li>
              <li><Link to="/legal/safety" className="hover:text-white transition-colors">Site Safety & OSHA Compliance</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">Corporate & Investors</h4>
            <ul className="space-y-2.5 text-xs text-[#D9DEE3]/80">
              <li><Link to="/investors" className="text-[#C8A24A] hover:underline flex items-center gap-1 font-medium"><span>Investor Demo Dashboard</span></Link></li>
              <li><span className="text-white/60">Nairobi Headquarters, Westlands</span></li>
              <li><span className="text-white/60">Diaspora Liaison: London & New York</span></li>
              <li><span className="text-white/60">Support: support@fundi.build</span></li>
            </ul>
          </div>
        </div>

        {/* Regulatory Disclaimer Notice (Essential for Trust & Legal Standards) */}
        <div className="pt-8 border-t border-[#2B4560]/30 text-[11px] text-[#D9DEE3]/60 leading-relaxed space-y-2">
          <p>
            <strong className="text-white/80">Custodial Regulatory Notice:</strong> FUNDI Technology Ltd is a construction project orchestration and evidence verification platform. FUNDI does not custody customer deposits directly. Escrow custody, payment rails, and settlement payouts (including M-Pesa B2C disbursements and RTGS transfers) are administered by Central Bank of Kenya (CBK) authorised banking and trust partners under the National Payment System Act.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 gap-4 text-[#D9DEE3]/50">
            <p>© {new Date().getFullYear()} FUNDI Technology Ltd. All rights reserved. Registered in Kenya under the Companies Act 2015.</p>
          </div>
        </div>

      </div>
    </footer>
  );
};
