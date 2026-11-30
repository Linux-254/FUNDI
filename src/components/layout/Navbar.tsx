/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll } from 'motion/react';
import {
  X,
  Home,
  Briefcase,
  ShoppingBag,
  ArrowRight,
  Layers,
  Search,
  ChevronDown,
  ShieldCheck,
  BookOpen,
  CreditCard,
  Sliders,
  Compass,
  Calculator,
} from 'lucide-react';
import { UserRole, Language } from '../../types';
import { BrandLogo } from '../brand/BrandLogo';
import { CommandPalette } from '../common/CommandPalette';
import { ScrollProgressRule } from '../motion/ScrollPrimitives';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currency: 'KES' | 'USD';
  onCurrencyToggle: () => void;
  language?: Language;
  onLanguageToggle?: () => void;
}

type DirectorySection = 'build' | 'market' | 'guides';

export const Navbar: React.FC<NavbarProps> = ({
  onRoleChange,
  currency,
  onCurrencyToggle,
  language = 'en',
}) => {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<DirectorySection>('build');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();
  const megaMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setScrolled(latest > 18);
    });
  }, [scrollY]);

  useEffect(() => {
    setDirectoryOpen(false);
    setMegaMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    {
      label: language === 'sw' ? 'Miradi' : 'Projects',
      path: '/dashboard',
      match: (p: string) => p === '/dashboard' || p.startsWith('/app/projects') || p === '/build/start',
    },
    {
      label: language === 'sw' ? 'Soko' : 'Marketplace',
      path: '/marketplace',
      match: (p: string) => p.startsWith('/marketplace') || p === '/skills',
    },
    {
      label: language === 'sw' ? 'Nyumba' : 'Homes',
      path: '/homes',
      match: (p: string) => p === '/homes',
    },
    {
      label: language === 'sw' ? 'Mwongozo' : 'Docs',
      path: '/knowledge-base',
      match: (p: string) => p === '/knowledge-base',
    },
  ];

  const megaGroups: Array<{
    key: DirectorySection;
    title: string;
    items: Array<{
      label: string;
      desc: string;
      to: string;
      icon: React.ComponentType<{ className?: string }>;
    }>;
  }> = [
    {
      key: 'build',
      title: 'Build & Track',
      items: [
        { label: 'AI Scope & Cost Builder', desc: 'Configure storeys, area & stage budgets', to: '/app/projects/new', icon: Calculator },
        { label: 'Active Site Dashboards', desc: 'Start dates, progress & completion targets', to: '/dashboard', icon: Layers },
        { label: 'Live Site Workspace', desc: 'Inspect phases, files & site communication', to: '/app/projects/proj-karen-villa', icon: Compass },
      ],
    },
    {
      key: 'market',
      title: 'Marketplace & Homes',
      items: [
        { label: 'Verified Pros & Freelancers', desc: 'Architects, engineers & masked contact hire', to: '/marketplace?tab=freelancers', icon: Briefcase },
        { label: 'Machinery & Materials Store', desc: 'Heavy plant rentals & direct supply carts', to: '/marketplace?tab=materials', icon: ShoppingBag },
        { label: 'BuildGrid Homes', desc: 'Buy, rent, or short-let with AI match', to: '/homes', icon: Home },
      ],
    },
    {
      key: 'guides',
      title: 'Docs, Payflow & CTO',
      items: [
        { label: 'Construction Documentation', desc: 'Permits, NCA levy, steel & safety guides', to: '/knowledge-base', icon: BookOpen },
        { label: 'Paystack Stage Checkout', desc: 'Direct M-Pesa, card & bank disbursements', to: '/trust', icon: CreditCard },
        { label: 'CTO Admin & Access Control', desc: 'Roles, live CRUD, Payflow & rate limits', to: '/admin', icon: Sliders },
      ],
    },
  ];

  const activeMobileGroup =
    megaGroups.find((g) => g.key === mobileSection) || megaGroups[0];

  return (
    <>
      {/* Clean Top Navigation Bar */}
      <div className="fixed top-2 sm:top-3 left-2 right-2 sm:left-4 sm:right-4 z-50 max-w-[1360px] mx-auto pointer-events-none">
        <header
          ref={megaMenuRef}
          className={`pointer-events-auto rounded-2xl transition-all duration-200 overflow-hidden ${
            scrolled ? 'glass-nav-obsidian-scrolled' : 'glass-nav-obsidian'
          } text-white px-2.5 sm:px-5 py-2`}
        >
          <div className="flex items-center justify-between gap-1.5 sm:gap-5 min-w-0">
            {/* Zone 1: Brand Lockup */}
            <Link to="/" className="flex items-center min-w-0 shrink whitespace-nowrap">
              <BrandLogo
                theme="dark"
                variant="full"
                subtext=""
              />
            </Link>

            {/* Zone 2: Desktop Concise Links + Platform Directory */}
            <nav className="hidden lg:flex items-center gap-5" aria-label="Main navigation">
              {navLinks.map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#DF551E] rounded-full" />
                    )}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  megaMenuOpen || ['/admin', '/trust', '/safe'].includes(location.pathname)
                    ? 'text-[#DF551E]'
                    : 'text-gray-300 hover:text-white'
                }`}
                aria-expanded={megaMenuOpen}
              >
                <span>Platform</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaMenuOpen ? 'rotate-180' : ''}`} />
              </button>
            </nav>

            {/* Zone 3: Search, Currency, Start Project / Apple-Style Directory Pill */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 md:w-auto md:px-3 gap-1.5 text-xs font-medium rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-gray-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Search platform (Ctrl+K)"
                aria-label="Search platform"
              >
                <Search className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                <span className="hidden md:inline">Search</span>
              </button>

              <button
                type="button"
                onClick={onCurrencyToggle}
                className="min-w-[38px] sm:min-w-[42px] h-8 sm:h-9 px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-white transition-colors cursor-pointer whitespace-nowrap tabular-nums shrink-0 flex items-center justify-center"
                title="Switch display currency (KES / USD)"
              >
                {currency}
              </button>

              <Link
                to="/app/projects/new"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3.5 text-xs sm:text-sm font-semibold text-white bg-[#DF551E] hover:bg-[#C24515] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start Project</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>

              {/* Contextual Directory Trigger (replaces generic hamburger icon) */}
              <button
                type="button"
                onClick={() => setDirectoryOpen((prev) => !prev)}
                className={`lg:hidden h-8 sm:h-9 px-2 sm:px-3 rounded-xl inline-flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  directoryOpen
                    ? 'bg-[#DF551E] text-white'
                    : 'bg-white/[0.09] hover:bg-white/[0.16] text-white'
                }`}
                aria-expanded={directoryOpen}
                aria-label="Toggle navigation directory"
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden min-[350px]:inline">Explore</span>
                <ChevronDown className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 transition-transform ${directoryOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          <div className="mt-1.5 -mx-3 sm:-mx-5 -mb-2 rounded-b-2xl overflow-hidden">
            <ScrollProgressRule />
          </div>

          {/* Desktop Mega-Menu Dropdown */}
          <AnimatePresence>
            {megaMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="hidden lg:block mt-3 pt-4 pb-3 border-t border-white/10"
              >
                <div className="grid grid-cols-3 gap-6">
                  {megaGroups.map((group) => (
                    <div key={group.title} className="space-y-2">
                      <div className="text-xs font-semibold text-[#E5EFE8]/80 px-2">
                        {group.title}
                      </div>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setMegaMenuOpen(false)}
                              className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/[0.08] transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-white/[0.08] text-[#DF551E] flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white group-hover:text-[#DF551E] transition-colors">
                                  {item.label}
                                </div>
                                <div className="text-[11px] text-gray-400 line-clamp-1">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>

      {/* Apple-Inspired Categorized Mobile & Tablet Directory Sheet */}
      <AnimatePresence>
        {directoryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs lg:hidden flex flex-col pt-20 px-3 pb-20"
            onClick={() => setDirectoryOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="surface-basalt-gradient text-white rounded-3xl border border-white/12 shadow-2xl p-4 sm:p-5 max-w-xl w-full mx-auto space-y-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#E5EFE8]">
                  BuildGrid Platform Directory
                </span>
                <button
                  type="button"
                  onClick={() => setDirectoryOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/[0.08] flex items-center justify-center text-gray-200 cursor-pointer"
                  aria-label="Close directory"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Apple-Style Segmented Category Control */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/[0.06] text-xs">
                {megaGroups.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setMobileSection(g.key)}
                    className={`py-2 px-2 rounded-xl font-semibold transition-colors cursor-pointer min-h-[38px] ${
                      mobileSection === g.key
                        ? 'bg-[#DF551E] text-white'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    {g.key === 'build' ? 'Build' : g.key === 'market' ? 'Market' : 'Docs & CTO'}
                  </button>
                ))}
              </div>

              {/* Active Group Destination Cards */}
              <div className="space-y-2">
                {activeMobileGroup.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setDirectoryOpen(false)}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors min-h-[54px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#DF551E]/15 text-[#DF551E] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{item.label}</div>
                          <div className="text-[11px] text-gray-400 truncate">{item.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 shrink-0" />
                    </Link>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                <Link
                  to="/admin"
                  onClick={() => setDirectoryOpen(false)}
                  className="inline-flex items-center gap-1.5 text-gray-300 hover:text-white min-h-[40px]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#DF551E]" />
                  <span>CTO Admin &amp; Roles</span>
                </Link>
                <Link
                  to="/app/projects/new"
                  onClick={() => setDirectoryOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#DF551E] text-white font-semibold min-h-[40px] flex items-center"
                >
                  New Scope
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean 4-Point Mobile Tab Bar (Home, Projects, Market, Homes) */}
      <nav
        aria-label="Mobile tabs"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav-obsidian-scrolled border-t border-white/10 px-2 text-white"
      >
        <div className="grid grid-cols-4 h-[52px] max-w-md mx-auto">
          {[
            { label: 'Home', to: '/', icon: Compass, active: location.pathname === '/' },
            {
              label: 'Projects',
              to: '/dashboard',
              icon: Layers,
              active:
                location.pathname === '/dashboard' ||
                location.pathname.startsWith('/app/projects') ||
                location.pathname === '/build/start',
            },
            {
              label: 'Market',
              to: '/marketplace',
              icon: ShoppingBag,
              active: location.pathname.startsWith('/marketplace') || location.pathname === '/skills',
            },
            { label: 'Homes', to: '/homes', icon: Home, active: location.pathname === '/homes' },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`relative flex flex-col items-center justify-center px-2 min-h-[44px] text-[11px] font-medium whitespace-nowrap transition-colors ${
                  tab.active ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {tab.active && (
                  <span className="absolute top-0 left-5 right-5 h-0.5 bg-[#DF551E] rounded-full" />
                )}
                <Icon className={`w-4 h-4 mb-0.5 shrink-0 ${tab.active ? 'text-[#DF551E]' : ''}`} />
                <span className="leading-none">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectRole={onRoleChange}
      />
    </>
  );
};
