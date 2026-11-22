/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * FUNDI TOP NAVIGATION - Glass Pill Floating Navbar (Style 1 from Video)
 * Floats off the edges with soft blur and expands into a gorgeous menu.
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll } from 'motion/react';
import {
  Menu,
  X,
  Home,
  Briefcase,
  ShoppingBag,
  PlusCircle,
  ArrowRight,
  Layers,
  Search,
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

export const Navbar: React.FC<NavbarProps> = ({
  onRoleChange,
  currency,
  onCurrencyToggle,
  language = 'en',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setScrolled(latest > 20);
    });
  }, [scrollY]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const navLinks = [
    {
      label: language === 'sw' ? 'Miradi' : 'Projects',
      path: '/dashboard',
      match: (p: string) => p === '/dashboard' || (p.startsWith('/app/projects') && p !== '/app/projects/new'),
    },
    {
      label: language === 'sw' ? 'Anza Ujenzi' : 'Build Scope',
      path: '/app/projects/new',
      match: (p: string) => p === '/app/projects/new' || p === '/build/start',
    },
    {
      label: language === 'sw' ? 'Wataalamu' : 'Hire Talent',
      path: '/marketplace?tab=freelancers',
      match: (p: string) => p === '/skills' || (p.startsWith('/marketplace') && location.search.includes('freelancers')),
    },
    {
      label: language === 'sw' ? 'Duka & Mitambo' : 'Market',
      path: '/marketplace?tab=materials',
      match: (p: string) => p.startsWith('/marketplace') && !location.search.includes('freelancers'),
    },
    {
      label: language === 'sw' ? 'Nyumba' : 'Homes',
      path: '/homes',
      match: (p: string) => p === '/homes',
    },
    {
      label: language === 'sw' ? 'Miongozo' : 'Guides',
      path: '/knowledge-base',
      match: (p: string) => p === '/knowledge-base' || p === '/blueprint' || p === '/safe',
    },
  ];

  return (
    <>
      {/* Floating Glass Pill Navbar Container */}
      <div className="fixed top-4 left-4 right-4 z-50 max-w-7xl mx-auto pointer-events-none">
        <header
          className={`pointer-events-auto rounded-2xl transition-all duration-300 border ${
            scrolled
              ? 'glass-nav-obsidian-scrolled border-white/20 shadow-2xl shadow-black/40'
              : 'glass-nav-obsidian border-white/15 shadow-xl shadow-black/25'
          } text-white px-4 sm:px-6 py-3`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Zone 1: Brand Wordmark */}
            <Link to="/" className="flex items-center group shrink-0">
              <BrandLogo theme="dark" variant="full" subtext="" />
            </Link>

            {/* Zone 2: Glass Pill Center Navigation */}
            <nav className="hidden lg:flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-xl p-1 shadow-inner" aria-label="Main navigation">
              {navLinks.map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-gray-300 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="fundi-nav-glass-active"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#EA580C] text-white shadow-sm border border-white/20"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Global Search + Currency Switch + Primary CTA */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-xl border border-white/15 bg-white/[0.08] hover:bg-white/20 text-gray-200 transition-colors cursor-pointer"
                title="Global Search (Projects, Contractors, Guides)"
              >
                <Search className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Search...</span>
                <kbd className="font-mono text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-gray-400">⌘K</kbd>
              </button>

              <button
                type="button"
                onClick={onCurrencyToggle}
                className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-xl border border-white/15 bg-white/[0.08] hover:bg-white/20 text-white transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md"
                title="Switch display currency (KES / USD)"
              >
                {currency}
              </button>

              <Link
                to="/app/projects/new"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors whitespace-nowrap shadow-md shadow-black/30 border border-white/15"
              >
                <span>Start a Project</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-gray-200 lg:hidden hover:bg-white/10 cursor-pointer transition-colors border border-white/10 bg-white/[0.06]"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Dynamic hairline scroll progress bar inside pill */}
          <div className="mt-2.5 -mx-4 -mb-3 rounded-b-2xl overflow-hidden">
            <ScrollProgressRule />
          </div>
        </header>

        {/* Frosted Mobile & Expanded Pill Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto mt-3 rounded-2xl border border-white/20 bg-[#121417]/95 backdrop-blur-2xl p-5 space-y-3 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="font-mono text-xs uppercase tracking-widest text-[#EA580C] font-bold">
                  Navigation Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10"
                >
                  <X className="w-4 h-4 text-gray-300" />
                </button>
              </div>

              <div className="space-y-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      item.match(location.pathname)
                        ? 'bg-[#EA580C] text-white font-semibold shadow-sm'
                        : 'text-gray-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                <Link
                  to="/app/projects/proj-karen-villa"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 text-center text-xs font-semibold rounded-xl border border-white/15 bg-white/[0.06] text-white hover:bg-white/15 transition-colors"
                >
                  Active Workspace
                </Link>
                <Link
                  to="/app/projects/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 text-center text-xs font-semibold rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white transition-colors shadow-sm"
                >
                  Start a Project
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Bottom Frosted Glass Dock */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-nav-obsidian-scrolled border-t border-white/20 px-2 py-2 text-white">
        <div className="flex items-center justify-around">
          <Link
            to="/dashboard"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
              location.pathname === '/dashboard' ? 'text-[#EA580C]' : 'text-gray-300'
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span>Projects</span>
          </Link>

          <Link
            to="/marketplace?tab=freelancers"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
              location.pathname.startsWith('/marketplace') && location.search.includes('freelancers')
                ? 'text-[#EA580C]'
                : 'text-gray-300'
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span>Hire</span>
          </Link>

          <Link
            to="/app/projects/new"
            className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-[#EA580C] text-white shadow-lg shadow-black/50 border-2 border-[#121417]"
            title="Start a Project"
          >
            <PlusCircle className="w-6 h-6" />
          </Link>

          <Link
            to="/marketplace?tab=materials"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
              location.pathname.startsWith('/marketplace') && !location.search.includes('freelancers')
                ? 'text-[#EA580C]'
                : 'text-gray-300'
            }`}
          >
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            <span>Market</span>
          </Link>

          <Link
            to="/homes"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium ${
              location.pathname === '/homes' ? 'text-[#EA580C]' : 'text-gray-300'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span>Homes</span>
          </Link>
        </div>
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectRole={onRoleChange}
      />
    </>
  );
};
