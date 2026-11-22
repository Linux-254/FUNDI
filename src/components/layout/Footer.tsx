import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-[#121417] text-[#D1D5DB] border-t border-white/10 pt-14 pb-12 w-full max-w-full overflow-hidden">
      <div className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel-dark rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-5">
          <BrandLogo theme="dark" variant="full" subtext="Construction Scoping, Talent & Procurement" />
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/marketplace?tab=freelancers"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors"
            >
              Browse Verified Pros
            </Link>
            <Link
              to="/app/projects/new"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <h4 className="text-xs font-mono font-semibold text-white uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li><Link to="/app/projects/new" className="hover:text-white transition-colors">Project Builder &amp; BoQ</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Role Dashboards</Link></li>
              <li><Link to="/app/projects/proj-karen-villa" className="hover:text-white transition-colors">Active Site Workspace</Link></li>
              <li><Link to="/homes" className="hover:text-white transition-colors">FUNDI Homes Rentals</Link></li>
              <li><Link to="/instagram" className="hover:text-white transition-colors">Live Site Progress Feed</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono font-semibold text-white uppercase tracking-wider mb-3">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li><Link to="/marketplace?tab=freelancers" className="hover:text-white transition-colors">Hire Construction Pros</Link></li>
              <li><Link to="/marketplace?tab=machinery" className="hover:text-white transition-colors">Machinery &amp; Plant Hire</Link></li>
              <li><Link to="/marketplace?tab=materials" className="hover:text-white transition-colors">Building Materials Store</Link></li>
              <li><Link to="/skills" className="hover:text-white transition-colors">Trades &amp; Output Benchmarks</Link></li>
              <li><Link to="/blueprint" className="hover:text-white transition-colors">Drawings &amp; Architect Briefs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono font-semibold text-white uppercase tracking-wider mb-3">
              Standards &amp; Guides
            </h4>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li><Link to="/knowledge-base" className="hover:text-white transition-colors">Kenya Cost &amp; Permit Guide</Link></li>
              <li><Link to="/safe" className="hover:text-white transition-colors">Site Safety Center</Link></li>
              <li><Link to="/trust" className="hover:text-white transition-colors">Payment &amp; Escrow Preview</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition-colors">Fee Structure</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono font-semibold text-white uppercase tracking-wider mb-3">
              Legal &amp; Contact
            </h4>
            <ul className="space-y-2 text-xs text-[#9CA3AF]">
              <li><Link to="/legal/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/legal/privacy" className="hover:text-white transition-colors">Privacy Notice</Link></li>
              <li><Link to="/legal/safety" className="hover:text-white transition-colors">Site Safety Policy</Link></li>
              <li><span className="text-[#9CA3AF]">Westlands, Nairobi</span></li>
              <li><span className="text-[#9CA3AF]">support@fundi.build</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 text-[11px] text-[#9CA3AF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p>
            © {new Date().getFullYear()} FUNDI. Direct project costing, verified pros, and construction supply across Kenya.
          </p>
          <p className="text-[#9CA3AF]">
            Escrow milestone custody remains available in preview for enterprise builds.
          </p>
        </div>
      </div>
    </footer>
  );
};
