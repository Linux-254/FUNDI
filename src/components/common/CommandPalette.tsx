/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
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
  X,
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
  onSelectRole,
}) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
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
    { title: 'AI Cost Estimator & Start Project', path: '/app/projects/new', category: 'Plan', icon: Building2 },
    { title: 'Project Workspace (Start, Timeline, Paystack & Chat)', path: '/app/projects/proj-karen-villa', category: 'Projects', icon: Compass },
    { title: 'Project Portfolio Dashboard', path: '/dashboard', category: 'Dashboard', icon: Compass },
    { title: 'BuildGrid Homes (Buy, Rent & Short Let)', path: '/homes', category: 'Homes', icon: Home },
    { title: 'Verified Pros & Freelancers Marketplace', path: '/marketplace?tab=freelancers', category: 'Pros', icon: Users },
    { title: 'Machinery Rental & Building Materials', path: '/marketplace?tab=materials', category: 'Supply', icon: ShoppingBag },
    { title: 'Construction Guide & Permit Requirements', path: '/knowledge-base', category: 'Guide', icon: BookOpen },
    { title: 'Trade Benchmarks & Rate Guide', path: '/skills', category: 'Trades', icon: Wrench },
    { title: 'Paystack Milestone Payment Overview', path: '/trust', category: 'Paystack', icon: ShieldCheck },
    { title: 'Site Safety Center', path: '/safe', category: 'Safety', icon: AlertTriangle },
  ];

  const roleActions: { label: string; role: UserRole }[] = [
    { label: 'Switch to Project Owner', role: 'owner' },
    { label: 'Switch to General Contractor', role: 'contractor' },
    { label: 'Switch to Quantity Surveyor (QS)', role: 'quantity_surveyor' },
    { label: 'Switch to Structural Engineer', role: 'structural_engineer' },
    { label: 'Switch to Safety Officer', role: 'safety_officer' },
  ];

  const filteredActions = actions.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredRoles = roleActions.filter((r) =>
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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="relative border-b border-[#E5E7EB] flex items-center px-4 py-3.5 bg-[#F7F7F5]">
          <Search className="w-5 h-5 text-[#6B7280] mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, Homes, Pros, Materials, Guides..."
            className="w-full bg-transparent text-sm sm:text-base text-[#121417] placeholder-[#6B7280] outline-hidden font-medium"
            autoFocus
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#6B7280] hover:text-[#121417] hover:bg-black/5 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-[#E5E7EB]">
          <div className="py-2">
            <div className="px-3 py-1 text-[11px] font-mono font-bold text-[#6B7280] uppercase tracking-wider">
              Quick Navigation
            </div>
            {filteredActions.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[#6B7280]">No results matching "{query}"</div>
            ) : (
              filteredActions.map((action, idx) => {
                const Icon = action.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelect(action.path)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-sm text-[#121417] hover:bg-[#F7F7F5] transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-md bg-[#EA580C]/10 text-[#EA580C] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium group-hover:text-[#EA580C] transition-colors">
                        {action.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F7F7F5] text-[#4B5563]">
                        {action.category}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#EA580C]" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="py-2">
            <div className="px-3 py-1 text-[11px] font-mono font-bold text-[#EA580C] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Switch Workspace View
            </div>
            {filteredRoles.map((roleAction, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleRoleSelect(roleAction.role)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm text-[#121417] hover:bg-[#FFF7ED] transition-colors cursor-pointer"
              >
                <span className="font-medium">{roleAction.label}</span>
                <span className="text-[10px] font-mono text-[#EA580C] font-bold">VIEW AS</span>
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#F7F7F5] border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#6B7280] font-mono">
          <span>Esc to close</span>
          <span className="text-[#121417] font-semibold">BuildGrid Search</span>
        </div>
      </div>
    </div>
  );
};
