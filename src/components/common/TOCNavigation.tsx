/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOC NAVIGATION COMPONENT
 * Apple Developer Documentation-inspired sticky sidebar navigation
 * with scannable horizontal mobile strip and polished TOC sections.
 */

import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Layers,
  FileText,
  Users,
  ShieldCheck,
  ShoppingBag,
  Calendar,
  CreditCard,
  Camera,
  FolderLock,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';

export interface TOCSection {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  icon: React.ReactNode;
  badge?: string;
  children?: {
    id: string;
    number: string;
    title: string;
  }[];
}

interface TOCNavigationProps {
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
  className?: string;
}

export const TOCNavigation: React.FC<TOCNavigationProps> = ({
  activeSection,
  onSelectSection,
  className = '',
}) => {
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    '7': false,
    '4': false,
  });

  const toggleCollapse = (num: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedSections((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const sections: TOCSection[] = [
    {
      id: 'overview',
      number: '1',
      title: 'Project Overview',
      shortLabel: 'Overview',
      icon: <Layers className="w-4 h-4 text-[#DF551E]" />,
    },
    {
      id: 'brief',
      number: '2',
      title: 'Scope & Estimator',
      shortLabel: 'Scope & AI',
      icon: <FileText className="w-4 h-4 text-[#4A505C]" />,
    },
    {
      id: 'team',
      number: '3',
      title: 'Verified Team',
      shortLabel: 'Team',
      icon: <Users className="w-4 h-4 text-[#4A505C]" />,
    },
    {
      id: 'compliance',
      number: '4',
      title: 'Permits & Checks',
      shortLabel: 'Permits',
      icon: <ShieldCheck className="w-4 h-4 text-[#16A34A]" />,
      children: [
        { id: 'compliance-statutory', number: '4.1', title: 'Required Approvals' },
        { id: 'compliance-safety', number: '4.2', title: 'Safety & Insurance' },
      ],
    },
    {
      id: 'procurement',
      number: '5',
      title: 'Procurement & Bids',
      shortLabel: 'Procurement',
      icon: <ShoppingBag className="w-4 h-4 text-[#DF551E]" />,
    },
    {
      id: 'schedule',
      number: '6',
      title: 'Schedule & Timeline',
      shortLabel: 'Timeline',
      icon: <Calendar className="w-4 h-4 text-[#4A505C]" />,
    },
    {
      id: 'budget-escrow',
      number: '7',
      title: 'Budget & Paystack',
      shortLabel: 'Paystack',
      icon: <CreditCard className="w-4 h-4 text-[#DF551E]" />,
      children: [
        { id: 'budget-gauge', number: '7.1', title: 'Budget Health' },
        { id: 'budget-paystack', number: '7.2', title: 'Paystack Stage Payments' },
      ],
    },
    {
      id: 'site-log',
      number: '8',
      title: 'Site Photos & Crew',
      shortLabel: 'Site Photos',
      icon: <Camera className="w-4 h-4 text-[#DF551E]" />,
    },
    {
      id: 'documents',
      number: '9',
      title: 'Project Files',
      shortLabel: 'Files',
      icon: <FolderLock className="w-4 h-4 text-[#4A505C]" />,
    },
    {
      id: 'messages',
      number: '10',
      title: 'Team Messages',
      shortLabel: 'Messages',
      icon: <MessageSquare className="w-4 h-4 text-[#DF551E]" />,
      badge: 'Chat',
    },
    {
      id: 'disputes',
      number: '11',
      title: 'Issue Resolution',
      shortLabel: 'Issues',
      icon: <AlertTriangle className="w-4 h-4 text-[#DC2626]" />,
    },
  ];

  return (
    <div className={className}>
      {/* Compact Horizontal Pill Strip for Mobile / Tablet */}
      <div className="lg:hidden -mx-4 px-4 pb-2 overflow-x-auto scrollbar-none flex items-center gap-2">
        {sections.map((section) => {
          const isSectionActive =
            activeSection === section.id ||
            (section.children && section.children.some((c) => c.id === activeSection));
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectSection(section.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
                isSectionActive
                  ? 'bg-[#16181D] text-white border-[#16181D] shadow-xs'
                  : 'bg-white text-[#16181D] border-[#16181D]/[0.08]'
              }`}
            >
              {section.number}. {section.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Desktop Structured Sidebar */}
      <div className="hidden lg:block w-full surface-card-stone rounded-2xl p-3 shadow-sm select-none border border-[#16181D]/[0.08]">
        <div className="flex items-center justify-between px-2.5 py-2 mb-2 border-b border-[#16181D]/[0.06]">
          <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#16181D]">
            Workspace Sections
          </span>
          <span className="text-[10px] text-[#4A505C] font-mono">{sections.length} Tabs</span>
        </div>

        <nav className="space-y-1 text-xs">
          {sections.map((section) => {
            const isSectionActive =
              activeSection === section.id ||
              (section.children && section.children.some((c) => c.id === activeSection));
            const isCollapsed = collapsedSections[section.number] ?? true;

            return (
              <div key={section.id} className="rounded-xl transition-colors">
                <div
                  onClick={() => onSelectSection(section.id)}
                  className={`flex items-center justify-between px-2.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                    isSectionActive
                      ? 'bg-[#16181D] text-white font-semibold shadow-xs'
                      : 'text-[#16181D] hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono text-[11px] shrink-0 ${
                        isSectionActive ? 'text-[#DF551E]' : 'text-[#4A505C]'
                      }`}
                    >
                      {section.number}.
                    </span>
                    <span className="shrink-0">{section.icon}</span>
                    <span className="truncate text-xs">{section.title}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {section.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                          isSectionActive
                            ? 'bg-white/15 text-white'
                            : 'bg-[#DF551E]/10 text-[#DF551E] font-semibold'
                        }`}
                      >
                        {section.badge}
                      </span>
                    )}
                    {section.children && (
                      <button
                        type="button"
                        onClick={(e) => toggleCollapse(section.number, e)}
                        className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        aria-label={`Toggle ${section.title} sub-items`}
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {section.children && !isCollapsed && (
                  <div className="ml-5 pl-2.5 border-l border-[#16181D]/[0.08] space-y-1 my-1">
                    {section.children.map((child) => {
                      const isChildActive = activeSection === child.id;
                      return (
                        <div
                          key={child.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSection(child.id);
                          }}
                          className={`flex items-center justify-between px-2 py-1.5 text-[11px] rounded-lg cursor-pointer transition-colors ${
                            isChildActive
                              ? 'text-[#DF551E] font-bold bg-[#DF551E]/10'
                              : 'text-[#4A505C] hover:text-[#16181D] hover:bg-black/[0.02]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="font-mono text-[10px] text-[#4A505C]/70 shrink-0">
                              {child.number}
                            </span>
                            <span className="truncate">{child.title}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
