/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI COMMAND PALETTE (Ctrl+K / Cmd+K)
 * Universal search, quick navigation, role switcher and keyboard-first accessibility.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Building2, 
  ShieldCheck, 
  ShoppingBag, 
  Home, 
  AlertTriangle, 
  Compass, 
  BookOpen, 
  Wrench, 
  Users, 
  ArrowRight,
  X
} from 'lucide-react';
import { UserRole } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole: (role: UserRole) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectRole
}) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent handles toggle
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    { title: 'Start a Project (Smart Brief)', path: '/app/projects/new', category: 'Build', icon: Building2 },
    { title: 'Karen Sanctuary Villa Workspace', path: '/app/projects/proj-karen-villa', category: 'Projects', icon: Compass },
    { title: 'Architectural Blueprint Studio', path: '/blueprint', category: 'Design', icon: Compass },
    { title: 'FUNDI Vault (CBK Milestone Escrow)', path: '/trust', category: 'Vault', icon: ShieldCheck },
    { title: 'FUNDI Homes (Rentals & Move-Out Pre-Booking)', path: '/homes', category: 'Homes', icon: Home },
    { title: 'Marketplace (Materials & Heavy Machinery)', path: '/marketplace', category: 'Market', icon: ShoppingBag },
    { title: 'Trade Skills Matrix (Verified Fundis)', path: '/skills', category: 'Hire', icon: Wrench },
    { title: 'Site Stories & Live Drone Feed', path: '/instagram', category: 'Site', icon: Building2 },
    { title: 'Kenya Construction Guides & Standards (NCA/BORAQS)', path: '/knowledge-base', category: 'Learn', icon: BookOpen },
    { title: 'Safety Center & Stop-Work Authority', path: '/safe', category: 'Safe', icon: AlertTriangle },
    { title: 'Admin Console & Escrow Control Room', path: '/admin', category: 'Admin', icon: ShieldCheck },
  ];

  const roleActions: { label: string; role: UserRole }[] = [
    { label: 'Switch to Owner / Developer', role: 'owner' },
    { label: 'Switch to General Contractor (NCA 1)', role: 'contractor' },
    { label: 'Switch to Quantity Surveyor (BORAQS)', role: 'quantity_surveyor' },
    { label: 'Switch to Structural Engineer (EBK)', role: 'structural_engineer' },
    { label: 'Switch to Safety Officer (DOSHS)', role: 'safety_officer' },
    { label: 'Switch to Platform Super Admin', role: 'admin' },
  ];

  const filteredActions = actions.filter(a => 
    a.title.toLowerCase().includes(query.toLowerCase()) || 
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredRoles = roleActions.filter(r => 
    r.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleRoleSelect = (role: UserRole) => {
    onSelectRole(role);
    onClose();
    navigate('/dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-xs">
      <div 
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#2B4560]/20 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Search Input Bar */}
        <div className="relative border-b border-[#2B4560]/10 flex items-center px-4 py-3.5 bg-[#F4F1EA]/50">
          <Search className="w-5 h-5 text-[#2B4560]/60 mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, page name, role, or feature (e.g., Vault, Homes, Pool, Karen)..."
            className="w-full bg-transparent text-sm sm:text-base text-[#0B1B2B] placeholder-[#2B4560]/50 outline-hidden font-medium"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#2B4560]/60 hover:text-[#0B1B2B] hover:bg-black/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-[#2B4560]/5">
          {/* Main Navigation Actions */}
          <div className="py-2">
            <div className="px-3 py-1 text-[11px] font-mono font-bold text-[#2B4560]/60 uppercase tracking-wider">
              Navigation & Workspaces
            </div>
            {filteredActions.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[#2B4560]/70 italic">
                No commands matching "{query}"
              </div>
            ) : (
              filteredActions.map((action, idx) => {
                const Icon = action.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(action.path)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm text-[#0B1B2B] hover:bg-[#F4F1EA] transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-md bg-[#1F6FEB]/10 text-[#1F6FEB] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium group-hover:text-[#1F6FEB] transition-colors">
                        {action.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2B4560]/10 text-[#2B4560]">
                        {action.category}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2B4560]/40 group-hover:text-[#1F6FEB] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Persona Switching */}
          <div className="py-2">
            <div className="px-3 py-1 text-[11px] font-mono font-bold text-[#C8A24A] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Switch Persona & Dashboard
            </div>
            {filteredRoles.map((roleAction, idx) => (
              <button
                key={idx}
                onClick={() => handleRoleSelect(roleAction.role)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm text-[#0B1B2B] hover:bg-[#C8A24A]/10 transition-colors cursor-pointer group"
              >
                <span className="font-medium group-hover:text-[#0B1B2B]">
                  {roleAction.label}
                </span>
                <span className="text-[10px] font-mono text-[#C8A24A] font-bold">
                  SIMULATE ROLE
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 bg-[#F4F1EA] border-t border-[#2B4560]/10 flex items-center justify-between text-[11px] text-[#2B4560]/70 font-mono">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 bg-white rounded border border-[#2B4560]/20">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 bg-white rounded border border-[#2B4560]/20">Esc</kbd> Close</span>
          </div>
          <span className="text-[#1F6FEB] font-semibold">FUNDI Navigation Matrix</span>
        </div>
      </div>
    </div>
  );
};
