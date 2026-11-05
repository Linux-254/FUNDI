/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI UNIVERSAL TOP NAVIGATION & APPSHELL
 * Features 5-item mega public nav, utility bar with Ctrl+K, currency toggle,
 * bilingual switcher (EN/SW), role switcher, and mobile thumb-zone navigation.
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  ShieldCheck, 
  DollarSign, 
  Briefcase, 
  Users, 
  Menu, 
  X,
  ChevronDown,
  Search,
  Globe,
  Home,
  Wrench,
  BookOpen,
  PlusCircle,
  AlertTriangle
} from 'lucide-react';
import { UserRole, Language } from '../../types';
import { BrandLogo } from '../brand/BrandLogo';
import { CommandPalette } from '../common/CommandPalette';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currency: 'KES' | 'USD';
  onCurrencyToggle: () => void;
  language?: Language;
  onLanguageToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  currency,
  onCurrencyToggle,
  language = 'en',
  onLanguageToggle
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const roleLabels: Record<string, string> = {
    owner: 'Owner / Developer',
    contractor: 'General Contractor (NCA 1)',
    project_manager: 'Project Manager',
    architect: 'Architect (BORAQS)',
    quantity_surveyor: 'Quantity Surveyor (BORAQS)',
    structural_engineer: 'Structural Engineer (EBK)',
    safety_officer: 'Safety Officer (DOSHS)',
    storekeeper: 'Materials Storekeeper',
    foreman: 'Site Foreman',
    labour: 'Fundi / Artisan Lead',
    verifier: 'Independent Verifier',
    supplier: 'Material & Plant Supplier',
    admin: 'Platform Admin'
  };

  const navGroups = [
    {
      id: 'build',
      label: language === 'sw' ? 'Ujenzi (Build)' : 'Build',
      path: '/app/projects/proj-karen-villa',
      items: [
        { label: 'Project Workspace (Karen Villa)', path: '/app/projects/proj-karen-villa', desc: 'Active construction dashboard & daily logs' },
        { label: 'Start a Project (Smart Brief)', path: '/app/projects/new', desc: 'Cost estimator & amenity builder' },
        { label: 'Design Studio & Elevation', path: '/blueprint', desc: 'CAD cross-sections & AI renderings' },
        { label: 'Site Stories & Live Feed', path: '/instagram', desc: 'Drone photos & verified work logs' }
      ]
    },
    {
      id: 'hire',
      label: language === 'sw' ? 'Ajiri (Hire)' : 'Hire',
      path: '/skills',
      items: [
        { label: 'Fundi Registry & Trade Skills', path: '/skills', desc: 'Masons, plumbers, electricians, steel fixers' },
        { label: 'NCA Contractors & Engineers', path: '/marketplace?tab=contractor', desc: 'BORAQS architects & EBK structural engineers' },
        { label: 'Construction Materials Market', path: '/marketplace?tab=material', desc: 'Cement, high-tensile steel, quarry stone' },
        { label: 'Heavy Machinery & Cranes', path: '/marketplace?tab=machinery', desc: 'Excavators, mixers, dumpers' }
      ]
    },
    {
      id: 'vault',
      label: language === 'sw' ? 'Hazina (Vault)' : 'Vault',
      path: '/trust',
      items: [
        { label: 'CBK Milestone Escrow Vault', path: '/trust', desc: 'Basis-point waterfall & multi-sig custody' },
        { label: 'Transparent Pricing & Fees', path: '/pricing', desc: '1.5% - 2.5% platform custody schedule' },
        { label: 'Investor & Audit Room', path: '/investors', desc: 'Risk controls, double-entry ledger' }
      ]
    },
    {
      id: 'homes',
      label: language === 'sw' ? 'Nyumba (Homes)' : 'Homes',
      path: '/homes',
      badge: 'NEW',
      items: [
        { label: 'Explore Verified Homes', path: '/homes', desc: 'Rentals, hostels & serviced apartments' },
        { label: 'Upcoming Vacancy Pre-Booking', path: '/homes?filter=upcoming', desc: 'Secure units 30-60 days before move-out' },
        { label: 'Holding Deposit Escrow', path: '/homes', desc: 'Vault security deposit custody & refunds' }
      ]
    },
    {
      id: 'learn',
      label: language === 'sw' ? 'Miongozo (Learn)' : 'Learn',
      path: '/knowledge-base',
      items: [
        { label: 'Statutory Guides & Checklists', path: '/knowledge-base', desc: 'NCA, NEMA, DOSHS, County approvals' },
        { label: 'Kenyan Cost per Sqm Guide', path: '/knowledge-base?tab=costs', desc: 'Live Nairobi & regional benchmark costs' },
        { label: 'Safety & Incident Protocols', path: '/safe', desc: 'Stop-work authority & PPE matrix' }
      ]
    }
  ];

  const isCurrentGroupActive = (items: { path: string }[]) => {
    return items.some(item => {
      const base = item.path.split('?')[0];
      return location.pathname === base;
    });
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F4F1EA]/95 backdrop-blur-md border-b border-[#2B4560]/10 transition-colors w-full">
        {/* Top Utility Announcement Bar */}
        <div className="bg-[#0B1B2B] text-white px-4 py-1 text-[11px] font-mono flex items-center justify-between border-b border-[#1F6FEB]/20">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#C8A24A] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E6A]" />
              CBK-Regulated Escrow Custody Active
            </span>
            <span className="hidden md:inline text-white/50">|</span>
            <span className="hidden md:inline text-[#D9DEE3]/70">
              Zero Unallocated Rounding Leaks Guaranteed (Hamilton Waterfall)
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Search Shortcut */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-1.5 text-white/80 hover:text-white bg-white/10 hover:bg-white/15 px-2 py-0.5 rounded cursor-pointer transition-colors"
            >
              <Search className="w-3 h-3 text-[#1F6FEB]" />
              <span className="hidden sm:inline">Search Ctrl+K</span>
            </button>

            {/* Language Switcher */}
            {onLanguageToggle && (
              <button
                onClick={onLanguageToggle}
                className="flex items-center gap-1 text-white/80 hover:text-[#C8A24A] cursor-pointer transition-colors"
                title="Badili Lugha / Switch Language"
              >
                <Globe className="w-3 h-3 text-[#C8A24A]" />
                <span className="font-bold uppercase">{language}</span>
              </button>
            )}

            {/* Admin Console Shortcut */}
            <Link
              to="/admin"
              className="text-[#1F6FEB] hover:underline font-bold hidden sm:inline"
            >
              Admin Control Room
            </Link>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-3 sm:gap-4">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <BrandLogo variant="full" />
            </Link>

            {/* 5-Item Mega Public Nav */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navGroups.map((group) => {
                const isGroupActive = isCurrentGroupActive(group.items);
                const isOpen = activeDropdown === group.id;

                return (
                  <div
                    key={group.id}
                    className="relative"
                    onMouseEnter={() => setActiveDropdown(group.id)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      onClick={() => navigate(group.path)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold tracking-tight transition-colors cursor-pointer ${
                        isGroupActive
                          ? 'text-[#1F6FEB] bg-[#1F6FEB]/10'
                          : 'text-[#2B4560] hover:text-[#0B1B2B] hover:bg-black/5'
                      }`}
                    >
                      <span>{group.label}</span>
                      {group.badge && (
                        <span className="px-1 py-0.2 rounded text-[9px] font-mono bg-[#1E9E6A] text-white font-bold">
                          {group.badge}
                        </span>
                      )}
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </button>

                    {/* Mega Dropdown */}
                    {isOpen && (
                      <div className="absolute top-full left-0 mt-1 w-72 rounded-xl bg-white border border-[#2B4560]/15 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                        {group.items.map((subItem, idx) => (
                          <Link
                            key={idx}
                            to={subItem.path}
                            onClick={() => setActiveDropdown(null)}
                            className="block p-2.5 rounded-lg hover:bg-[#F4F1EA] transition-colors group"
                          >
                            <div className="font-semibold text-xs text-[#0B1B2B] group-hover:text-[#1F6FEB] flex items-center justify-between">
                              {subItem.label}
                            </div>
                            <div className="text-[11px] text-[#2B4560]/70 mt-0.5 line-clamp-1">
                              {subItem.desc}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Utility Bar Actions */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Currency Toggle */}
              <button
                onClick={onCurrencyToggle}
                className="px-2 sm:px-2.5 py-1 text-xs font-mono font-bold rounded-lg border border-[#2B4560]/20 bg-white hover:bg-white text-[#0B1B2B] shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
                title="Toggle KES / USD"
              >
                <DollarSign className="w-3.5 h-3.5 text-[#C8A24A]" />
                <span>{currency}</span>
              </button>

              {/* Role Switcher Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowRoleMenu(!showRoleMenu)}
                  className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#2B4560]/20 bg-white hover:bg-[#F4F1EA] text-[#0B1B2B] transition-colors cursor-pointer shadow-2xs"
                >
                  <Users className="w-3.5 h-3.5 text-[#1F6FEB]" />
                  <span className="max-w-[120px] truncate">{roleLabels[currentRole] || currentRole}</span>
                  <ChevronDown className="w-3 h-3 text-[#2B4560]/60" />
                </button>

                {showRoleMenu && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-[#2B4560]/15 shadow-xl py-1 z-50 text-xs">
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-[#2B4560]/60 uppercase tracking-wider border-b border-[#2B4560]/10">
                      Switch Active Persona
                    </div>
                    {Object.entries(roleLabels).map(([r, label]) => (
                      <button
                        key={r}
                        onClick={() => {
                          onRoleChange(r as UserRole);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#F4F1EA] transition-colors cursor-pointer ${
                          currentRole === r ? 'font-bold text-[#1F6FEB] bg-[#1F6FEB]/5' : 'text-[#0B1B2B]'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                        {currentRole === r && <span className="w-1.5 h-1.5 rounded-full bg-[#1F6FEB] shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Action Button */}
              <Link
                to="/app/projects/proj-karen-villa"
                className="px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1B2B] hover:bg-[#1F6FEB] rounded-lg shadow-sm transition-all whitespace-nowrap flex items-center gap-1.5"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#C8A24A]" />
                <span className="hidden sm:inline">Workspace</span>
                <span className="sm:hidden">App</span>
              </Link>

              {/* Mobile Drawer Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded-lg text-[#2B4560] lg:hidden hover:bg-black/5"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Full Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#2B4560]/10 bg-[#F4F1EA] px-4 pt-3 pb-6 space-y-4 max-h-[85vh] overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.id} className="space-y-1">
                <div className="text-[11px] font-mono font-bold text-[#C8A24A] uppercase tracking-wider px-2">
                  {group.label}
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {group.items.map((item, idx) => (
                    <Link
                      key={idx}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2 text-xs font-semibold rounded-lg bg-white/70 hover:bg-white text-[#0B1B2B] border border-[#2B4560]/10 flex flex-col"
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] text-[#2B4560]/70 font-normal">{item.desc}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-[#2B4560]/10">
              <span className="text-xs font-bold text-[#2B4560]">Switch Persona:</span>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {Object.entries(roleLabels).slice(0, 8).map(([r, label]) => (
                  <button
                    key={r}
                    onClick={() => {
                      onRoleChange(r as UserRole);
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2 text-[11px] text-left rounded-lg border transition-colors ${
                      currentRole === r
                        ? 'border-[#1F6FEB] bg-[#1F6FEB]/10 text-[#1F6FEB] font-bold'
                        : 'border-[#2B4560]/15 bg-white text-[#0B1B2B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Thumb-Zone Bottom AppShell (Sub-768px) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#2B4560]/15 px-2 py-1.5 shadow-lg">
        <div className="flex items-center justify-around">
          <Link
            to="/dashboard"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition-colors ${
              location.pathname === '/dashboard' ? 'text-[#1F6FEB]' : 'text-[#2B4560]'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span>Home</span>
          </Link>

          <Link
            to="/app/projects/proj-karen-villa"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition-colors ${
              location.pathname.startsWith('/app/projects') ? 'text-[#1F6FEB]' : 'text-[#2B4560]'
            }`}
          >
            <Building2 className="w-5 h-5 mb-0.5" />
            <span>Projects</span>
          </Link>

          {/* Center Thumb FAB */}
          <Link
            to="/app/projects/new"
            className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-[#1F6FEB] text-white shadow-lg border-2 border-white transition-transform active:scale-95"
            title="Start Project / New Log"
          >
            <PlusCircle className="w-6 h-6" />
          </Link>

          <Link
            to="/trust"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition-colors ${
              location.pathname === '/trust' ? 'text-[#1F6FEB]' : 'text-[#2B4560]'
            }`}
          >
            <ShieldCheck className="w-5 h-5 mb-0.5" />
            <span>Vault</span>
          </Link>

          <Link
            to="/homes"
            className={`flex flex-col items-center py-1 px-2 text-[10px] font-semibold transition-colors ${
              location.pathname === '/homes' ? 'text-[#1E9E6A]' : 'text-[#2B4560]'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5 text-[#1E9E6A]" />
            <span>Homes</span>
          </Link>
        </div>
      </div>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectRole={onRoleChange}
      />
    </>
  );
};
