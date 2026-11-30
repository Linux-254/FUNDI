import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';
import { RevealSection } from '../motion/ScrollPrimitives';

export const Footer: React.FC = () => {
  return (
    <footer className="surface-basalt-gradient text-[#D1D5DB] border-t border-white/10 pt-5 pb-20 md:py-7 w-full max-w-full overflow-hidden">
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Compact Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center justify-between gap-3 sm:block space-y-0.5">
            <BrandLogo theme="dark" variant="compact" className="sm:hidden" />
            <BrandLogo theme="dark" variant="full" subtext="" className="hidden sm:inline-flex" />
            <p className="hidden sm:block text-xs text-gray-400">
              AI planning, verified trades, direct supply, and homes · Launching in Kenya
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/marketplace?tab=freelancers"
              className="inline-flex items-center justify-center px-3 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Browse Pros
            </Link>
            <Link
              to="/app/projects/new"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Start Project</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Compact 3-Column Link Grid (single tidy row on mobile + desktop) */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 text-[11px] sm:text-xs">
          <div className="space-y-1.5">
            <h4 className="font-display font-semibold text-white">Build</h4>
            <ul className="space-y-1 text-gray-400">
              <li><Link to="/app/projects/new" className="hover:text-white transition-colors block truncate">Project AI</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors block truncate">Dashboards</Link></li>
              <li><Link to="/app/projects/proj-karen-villa" className="hover:text-white transition-colors block truncate">Site Workspace</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors block truncate">CTO Admin</Link></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-display font-semibold text-white">Market</h4>
            <ul className="space-y-1 text-gray-400">
              <li><Link to="/marketplace?tab=freelancers" className="hover:text-white transition-colors block truncate">Verified Pros</Link></li>
              <li><Link to="/marketplace?tab=machinery" className="hover:text-white transition-colors block truncate">Machinery Hire</Link></li>
              <li><Link to="/marketplace?tab=materials" className="hover:text-white transition-colors block truncate">Materials</Link></li>
              <li><Link to="/homes" className="hover:text-white transition-colors block truncate">Homes Market</Link></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-display font-semibold text-white">Platform</h4>
            <ul className="space-y-1 text-gray-400">
              <li><Link to="/knowledge-base" className="hover:text-white transition-colors block truncate">Build Guides</Link></li>
              <li><Link to="/trust" className="hover:text-white transition-colors block truncate">Paystack Flow</Link></li>
              <li><Link to="/legal/terms" className="hover:text-white transition-colors block truncate">Terms &amp; Privacy</Link></li>
              <li><span className="text-gray-400 block truncate">support@buildgrid.africa</span></li>
            </ul>
          </div>
        </div>

        {/* Hairline Legal Bar */}
        <div className="pt-3 border-t border-white/10 text-[11px] text-gray-400 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <p>© {new Date().getFullYear()} BuildGrid · Built in Kenya for Global Expansion</p>
          <p>Paystack checkout · Estimates are planning guides only</p>
        </div>
      </RevealSection>
    </footer>
  );
};
