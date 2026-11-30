import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers, 
  DollarSign, 
  ExternalLink, 
  Search, 
  Filter, 
  ChevronRight, 
  Briefcase, 
  Users, 
  FileText,
  Lock,
  ArrowRight,
  PlusCircle,
  Eye,
  Check,
  X,
  FileCheck,
  Wrench,
  Truck,
  Package,
  Plus,
  Sparkles,
  CreditCard,
  ArrowUpRight,
} from 'lucide-react';
import { api } from '../../lib/api';
import { Project, UserRole } from '../../types';
import { ComplianceChecklist } from '../compliance/ComplianceChecklist';
import { ProjectHealthChart } from './ProjectHealthChart';
import { ProjectGanttChart } from './ProjectGanttChart';
import { CostAnalyticsPanel } from './CostAnalyticsPanel';
import { BudgetGuardAlert } from '../budget/BudgetGuardAlert';
import { APP_IMAGES } from '../../lib/images';
import { AtmosphericSubHero, RevealSection, StaggerGrid, StaggerItem } from '../motion/ScrollPrimitives';

interface ProjectDashboardProps {
  currency: 'KES' | 'USD';
  currentUserRole?: UserRole;
  onSelectRole?: (role: UserRole) => void;
}

interface ChangeOrderRequest {
  id: string;
  title: string;
  description: string;
  costImpactKes: number;
  timeImpactDays: number;
  status: 'Draft' | 'Submitted' | 'Approved_Escrow_Locked' | 'Completed';
  category: 'Finishes' | 'Structural' | 'MEP & Solar' | 'Landscape';
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({
  currency,
  currentUserRole = 'owner',
  onSelectRole
}) => {
  const [activeRole, setActiveRole] = useState<UserRole>(currentUserRole);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [countyFilter, setCountyFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Modals
  const [complianceModalProject, setComplianceModalProject] = useState<Project | null>(null);
  const [changeOrderModalOpen, setChangeOrderModalOpen] = useState(false);
  const [newCoTitle, setNewCoTitle] = useState('');
  const [newCoDesc, setNewCoDesc] = useState('');
  const [newCoCostKes, setNewCoCostKes] = useState(350000);
  const [newCoDays, setNewCoDays] = useState(7);
  const [newCoCategory, setNewCoCategory] = useState<'Finishes' | 'Structural' | 'MEP & Solar' | 'Landscape'>('Finishes');

  // Local state for mid-construction change orders
  const [changeOrders, setChangeOrders] = useState<ChangeOrderRequest[]>([
    {
      id: 'co-101',
      title: 'Upgrade Master Bathroom to Italian Calacatta Marble & Rainfall Suite',
      description: 'Switch porcelain floor tiles to imported Italian sintered slab marble with dual concealed thermostatic mixers.',
      costImpactKes: 480000,
      timeImpactDays: 5,
      status: 'Approved_Escrow_Locked',
      category: 'Finishes'
    },
    {
      id: 'co-102',
      title: 'Expand Hybrid Solar Inverter Bank from 10kW to 15kW + LiFePO4 Storage',
      description: 'Add 6 additional Tier-1 monocrystalline panels and expand battery storage to 20kWh for full off-grid backup.',
      costImpactKes: 620000,
      timeImpactDays: 4,
      status: 'Submitted',
      category: 'MEP & Solar'
    }
  ]);

  // Verifier checklist status
  const [verifiedInspections, setVerifiedInspections] = useState<Record<string, boolean>>({
    'rebar-cover': true,
    'slump-test': true,
    'cube-crush': false,
    'dpc-membrane': true
  });

  const handleRoleTabClick = (role: UserRole) => {
    setActiveRole(role);
    if (onSelectRole) onSelectRole(role);
  };

  const loadProjects = async () => {
    setLoading(true);
    const data = await api.getProjects();
    setProjects(data);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreateChangeOrder = () => {
    if (!newCoTitle.trim()) return;
    const co: ChangeOrderRequest = {
      id: `co-${Date.now()}`,
      title: newCoTitle.trim(),
      description: newCoDesc.trim() || 'Mid-construction specification refinement requested by owner.',
      costImpactKes: Number(newCoCostKes),
      timeImpactDays: Number(newCoDays),
      status: 'Submitted',
      category: newCoCategory
    };
    setChangeOrders(prev => [co, ...prev]);
    setNewCoTitle('');
    setNewCoDesc('');
    setChangeOrderModalOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-8 bg-[#F4F1EA]">
        <div className="flex items-center gap-3 text-xs font-mono text-[#0B1B2B]">
          <div className="w-5 h-5 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin" />
          <span>Loading BuildGrid Project Dashboard...</span>
        </div>
      </div>
    );
  }

  // Primary active project
  const primaryProject = projects[0] || null;

  // Filter projects
  const filteredProjects = projects.filter(p => {
    if (countyFilter !== 'all' && p.county !== countyFilter) return false;
    if (stageFilter !== 'all') {
      if (stageFilter === 'substructure' && !p.stage.toLowerCase().includes('substructure')) return false;
      if (stageFilter === 'superstructure' && !p.stage.toLowerCase().includes('superstructure')) return false;
      if (stageFilter === 'roofing' && !p.stage.toLowerCase().includes('roof')) return false;
      if (stageFilter === 'finishes' && !p.stage.toLowerCase().includes('finish')) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.county.toLowerCase().includes(q) ||
        p.ward.toLowerCase().includes(q) ||
        p.activeContractorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen surface-cement w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="Project Operations Portfolio"
        title="Active Construction Projects & Role Console"
        subtitle="Track start dates, duration, completion targets, estimated budgets, and verified progress across Kenya and expanding markets."
        imageSrc={APP_IMAGES.projectModernApartments}
        imageAlt="Completed multi-storey apartment construction development"
        metrics={[
          {
            label: 'Active Portfolio',
            value: `${projects.length} Builds`,
            hint: 'Live tracked projects',
          },
          {
            label: 'Active Role',
            value: activeRole.toUpperCase(),
            hint: 'Role view synced',
            accent: 'orange',
          },
        ]}
        actions={
          <Link
            to="/app/projects/new"
            className="px-4 py-2.5 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Project</span>
          </Link>
        }
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Role Navigation Bar */}
        <RevealSection className="rounded-2xl bg-[#FBF9F5]/95 border border-[#16181D]/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_12px_rgba(22,24,29,0.03)] p-3 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { role: 'owner', label: 'Client / Owner', icon: Building2, desc: 'Stage Payments & Progress' },
              { role: 'contractor', label: 'Contractor', icon: Wrench, desc: 'Site Crew & Stage Claims' },
              { role: 'verifier', label: 'Clerk of Works', icon: ShieldCheck, desc: 'Inspections & Quality Checks' },
              { role: 'supplier', label: 'Supplier & Plant Hire', icon: Truck, desc: 'Materials & Fleet Dispatch' }
            ].map(item => {
              const Icon = item.icon;
              const isSelected = activeRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleRoleTabClick(item.role as UserRole)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#171A1F] text-white border-[#171A1F]'
                      : 'bg-white border-[#16181D]/[0.07] text-[#16181D] hover:border-[#16181D]/20'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#DF551E] text-white' : 'bg-[#F4F2ED] text-[#DF551E]'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-semibold text-xs truncate block">{item.label}</span>
                    <span className={`text-[11px] truncate block ${isSelected ? 'text-gray-300' : 'text-[#4A505C]'}`}>{item.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </RevealSection>

        {/* Single-Line Floating Project Filter Bar */}
        <div className="rounded-2xl bg-[#FBF9F5]/95 backdrop-blur-md border border-[#16181D]/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_20px_rgba(22,24,29,0.04)] p-2 flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A505C] absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by title, county, ward, or contractor..."
              className="w-full h-11 pl-10 pr-4 text-xs sm:text-sm bg-white border border-[#16181D]/[0.08] rounded-full focus:outline-hidden focus:border-[#DF551E]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              aria-label="Filter projects by county"
              className="h-11 px-4 rounded-full bg-white border border-[#16181D]/[0.08] text-xs font-semibold text-[#16181D] focus:outline-hidden"
            >
              <option value="all">All Counties</option>
              {Array.from(new Set(projects.map((p) => p.county))).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Filter projects by stage"
              className="h-11 px-4 rounded-full bg-white border border-[#16181D]/[0.08] text-xs font-semibold text-[#16181D] focus:outline-hidden"
            >
              <option value="all">All Build Stages</option>
              <option value="substructure">Substructure</option>
              <option value="superstructure">Superstructure</option>
              <option value="roofing">Roofing</option>
              <option value="finishes">Finishes</option>
            </select>
          </div>
        </div>

        {/* Active Projects Architectural 4/3/2/1 Grid */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
          {filteredProjects.map((proj) => (
            <StaggerItem key={proj.id}>
              <Link
                to={`/app/projects/${proj.id}`}
                className="arch-card w-full h-full text-left rounded-2xl p-3 flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden relative bg-[#EFECE5]">
                    <img
                      src={proj.imageThumbnail || APP_IMAGES.projectKarenVilla}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#171A1F]/75 backdrop-blur-md text-[#F4F2ED] text-[11px] font-mono tracking-tight px-2.5 py-1 rounded-full border border-white/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                      <span className="tabular-nums">{proj.overallProgressPct}% · {proj.county}</span>
                    </span>
                  </div>

                  <div className="pt-3.5 px-1">
                    <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#16181D] line-clamp-1">
                      {proj.title}
                    </h3>
                    <p className="text-[13px] text-[#4A505C] line-clamp-1 mt-0.5 tabular-nums">
                      {proj.startDate || 'TBD'} · {proj.durationWeeks || 40} wks · {proj.targetCompletionDate || 'TBD'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 px-1 border-t border-[#16181D]/[0.06] flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium tabular-nums text-[#16181D]">
                    {api.formatMoney(proj.budgetBaselineMinor, currency)}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#16181D]/[0.04] group-hover:bg-[#DF551E] group-hover:text-white text-[#16181D] flex items-center justify-center transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Global Budget Guard Alert Component */}
        {primaryProject && <BudgetGuardAlert project={primaryProject} currency={currency} />}

        {/* ========================================================
            ROLE VIEW 1: CLIENT / DIASPORA OWNER DASHBOARD
           ======================================================== */}
        {activeRole === 'owner' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Escrow Vault Status & Approvals */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Milestone Approvals Action Card */}
                <div className="arch-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-[#16181D]/[0.06]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#DF551E]" />
                      <h3 className="font-semibold text-sm text-[#16181D]">
                        Paystack Stage Payment Pending Owner Review
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#16A34A] bg-[#16A34A]/10 px-2.5 py-0.5 rounded-full">
                      1 Stage Ready
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-[#16181D]/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-mono font-semibold text-[#DF551E] uppercase">
                        KAREN RESIDENCE · STAGE 2 PAYMENT
                      </span>
                      <h4 className="font-semibold text-sm text-[#16181D] mt-0.5">
                        Ground Floor Reinforced Columns &amp; Plinth Beam Casting
                      </h4>
                      <p className="text-xs text-[#4A505C] mt-1 leading-relaxed">
                        Inspector verified concrete slump (75mm), cover blocks, and formwork alignment. Ready for Paystack stage release.
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-end justify-between sm:justify-center shrink-0">
                      <span className="text-sm font-mono font-bold text-[#16181D] tabular-nums">
                        {api.formatMoney(320000000, currency)}
                      </span>
                      <Link
                        to="/app/projects/proj-karen-villa"
                        className="mt-2 px-4 py-2 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                      >
                        Pay Stage via Paystack
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Live Project Refinements & Mid-Construction Change Orders */}
                <div className="glass-panel-light rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-[#E5E7EB]">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#EA580C]" />
                      <div>
                        <h3 className="font-bold text-sm text-[#121417]">
                          Live Project Refinements &amp; Change Orders (VO)
                        </h3>
                        <p className="text-[11px] text-[#4B5563]">
                          Submit design additions or upgrades as construction progresses with instant cost &amp; timeline impact
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setChangeOrderModalOpen(true)}
                      className="px-3.5 py-1.5 bg-[#121417] hover:bg-[#EA580C] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#EA580C]" />
                      <span>Request Refinement</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {changeOrders.map(co => (
                      <div key={co.id} className="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#EA580C]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#F7F7F5] text-[#121417] font-bold border border-[#E5E7EB]">
                              {co.category}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                              co.status === 'Approved_Escrow_Locked' ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#EA580C]/10 text-[#EA580C]'
                            }`}>
                              {co.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <h4 className="font-bold text-[#121417]">{co.title}</h4>
                          <p className="text-[11px] text-[#4B5563]">{co.description}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-extrabold text-[#121417] block">
                            +{api.formatMoney(co.costImpactKes * 100, currency)}
                          </span>
                          <span className="text-[10px] text-[#4B5563] font-mono">
                            +{co.timeImpactDays} Days Schedule Delta
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Schedule Snapshot & Paystack Rail */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#171A1F] text-white rounded-2xl p-6 border border-white/10 space-y-4 relative overflow-hidden">
                  <div className="absolute inset-0 bg-arch-grid opacity-30 pointer-events-none" />
                  <div className="relative flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#DF551E]" />
                      <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-white">
                        Build Schedule &amp; Progress
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-[#4ADE80] font-bold tabular-nums">
                      {primaryProject?.overallProgressPct ?? 68}% COMPLETE
                    </span>
                  </div>

                  <div className="relative grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="text-gray-400 text-[10px]">Start Date</div>
                      <div className="font-mono font-bold text-sm text-white tabular-nums">
                        {primaryProject?.startDate || '2026-08-15'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="text-gray-400 text-[10px]">Duration</div>
                      <div className="font-mono font-bold text-sm text-white tabular-nums">
                        {primaryProject?.durationWeeks || 40} Weeks
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="text-gray-400 text-[10px]">Target Completion</div>
                      <div className="font-mono font-bold text-sm text-[#4ADE80] tabular-nums">
                        {primaryProject?.targetCompletionDate || '2027-05-21'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="text-gray-400 text-[10px]">Estimated Budget</div>
                      <div className="font-mono font-bold text-sm text-[#DF551E] tabular-nums">
                        {primaryProject ? api.formatMoney(primaryProject.budgetBaselineMinor, currency) : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="relative pt-1 flex flex-col gap-2">
                    <Link
                      to="/app/projects/proj-karen-villa"
                      className="w-full py-2.5 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Open Project Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/instagram"
                      className="w-full py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Browse Site Progress Gallery</span>
                    </Link>
                  </div>
                </div>

                {/* Quick Link to Paystack Stage Payments & AI Planner */}
                <div className="arch-card rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#DF551E]" />
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#16181D]">
                      Paystack Stage Settlement
                    </h4>
                  </div>
                  <p className="text-xs text-[#4A505C] leading-relaxed">
                    Every stage payout uses Paystack checkout across M-Pesa, bank transfer, and cards—keeping clear receipts without holding custom platform custody.
                  </p>
                  <Link
                    to="/trust"
                    className="w-full py-2.5 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>How Paystack Stages Work</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

            </div>

            {/* Dynamic Gantt Chart Milestone Schedule & Trajectory */}
            <ProjectGanttChart project={primaryProject} currency={currency} />

            {/* Cost Analytics & Budget Variance Panel */}
            <CostAnalyticsPanel project={primaryProject} currency={currency} />

          </div>
        )}

        {/* ========================================================
            ROLE VIEW 2: CONTRACTOR (NCA) WORKSPACE
           ======================================================== */}
        {activeRole === 'contractor' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Daily Site Diary & Attendance */}
              <div className="lg:col-span-8 glass-panel-light rounded-2xl p-6 border border-[#E5E7EB] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b pb-3 border-[#E5E7EB]">
                  <div>
                    <h3 className="font-bold text-sm text-[#121417]">
                      Daily Site Mobilization &amp; Fundi Crew Muster Roll
                    </h3>
                    <p className="text-xs text-[#4B5563]">
                      Karen Villa Site · Apex Build General Contractors (NCA 4)
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#16A34A]/10 text-[#16A34A] font-mono text-xs font-bold">
                    18 Workers Clocked In Today
                  </span>
                </div>

                {/* Attendance list */}
                <div className="space-y-2 text-xs">
                  {[
                    { name: 'Mwangi Njoroge', trade: 'Master Mason (NITA Grade I)', time: '07:30 AM', wage: 2500, paid: true },
                    { name: 'Otieno James', trade: 'Steel Fixer (Fundi Chuma)', time: '07:35 AM', wage: 2800, paid: true },
                    { name: 'Kiprono Cheruiyot', trade: 'Concrete Spreader & Vibro', time: '07:40 AM', wage: 1800, paid: false },
                    { name: 'Wanjiku Kamau', trade: 'Materials Storekeeper', time: '07:20 AM', wage: 2000, paid: true }
                  ].map((w, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-between shadow-2xs">
                      <div>
                        <span className="font-bold text-[#121417] block">{w.name}</span>
                        <span className="text-[11px] text-[#4B5563]">{w.trade} · Clocked {w.time}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-[#121417] block">
                          {api.formatMoney(w.wage * 100, currency)}
                        </span>
                        <span className={`text-[10px] font-mono ${w.paid ? 'text-[#16A34A] font-bold' : 'text-gray-400'}`}>
                          {w.paid ? 'Paid via M-Pesa' : 'Pending Shift Sign-off'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contractor Payout Claim Tracker */}
              <div className="lg:col-span-4 h-full">
                <div className="arch-card rounded-2xl p-6 space-y-4 h-full flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#16181D]">
                      Contractor Stage Payout Rail
                    </h3>
                    <p className="text-xs text-[#4A505C] mt-1">Direct M-Pesa &amp; RTGS milestone breakdown</p>
                    <div className="p-4 rounded-xl bg-[#F4F2ED] border border-[#16181D]/[0.06] space-y-2 text-xs font-mono mt-3">
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Contractor Share (85%):</span>
                        <strong className="text-[#16181D]">{api.formatMoney(272000000, currency)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Fundi Labour Pool (10%):</span>
                        <strong className="text-[#16181D]">{api.formatMoney(32000000, currency)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A505C]">Defect Retention (5%):</span>
                        <strong className="text-[#DF551E]">{api.formatMoney(16000000, currency)}</strong>
                      </div>
                      <div className="pt-2 border-t border-[#16181D]/[0.08] flex justify-between font-bold text-sm text-[#16181D]">
                        <span>Tranche Total:</span>
                        <span>{api.formatMoney(320000000, currency)}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/app/projects/proj-karen-villa"
                    className="w-full py-2.5 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#DF551E]" />
                    <span>Submit Milestone Completion Proof</span>
                  </Link>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================
            ROLE VIEW 3: CLERK OF WORKS / VERIFIER INSPECTION QUEUE
           ======================================================== */}
        {activeRole === 'verifier' && (
          <div className="space-y-6">
            <div className="glass-panel-light rounded-2xl p-6 sm:p-8 border border-[#E5E7EB] shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-[#E5E7EB]">
                <div>
                  <span className="text-xs font-mono font-bold text-[#EA580C] uppercase">
                    INDEPENDENT CLERK OF WORKS INSPECTION DESK
                  </span>
                  <h3 className="font-display font-bold text-xl text-[#121417] mt-0.5">
                    Statutory Construction Audit Queue
                  </h3>
                  <p className="text-xs text-[#4B5563] mt-1">
                    BORAQS Registered Architect / EBK Professional Engineer statutory checklist
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#16A34A] block">
                    Inspector: Eng. Kelvin Ochieng, PE (EBK M.2891)
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">NCA Certified Structural Verifier</span>
                </div>
              </div>

              {/* Inspection items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    key: 'rebar-cover',
                    title: 'Concrete Cover Blocks (25mm)',
                    code: 'BS 8110-1:1997 Cl 3.3',
                    desc: 'Precast mortar spacer blocks positioned under beam cages to prevent reinforcement corrosion exposure.'
                  },
                  {
                    key: 'slump-test',
                    title: 'Concrete Slump Cone Test (75mm)',
                    code: 'BS 1881: Part 102',
                    desc: 'True slump checked on Class 25 ready-mix batch before pouring into column shutters.'
                  },
                  {
                    key: 'cube-crush',
                    title: '28-Day Compressive Strength Test (25 N/mm²)',
                    code: 'BS EN 12390-3',
                    desc: 'Crushing strength certification by accredited laboratory for superstructure structural columns.'
                  },
                  {
                    key: 'dpc-membrane',
                    title: 'Damp Proof Course (DPC) & Bituminous Felt',
                    code: 'KS 02-138 Standard',
                    desc: 'Continuous barrier laid along plinth beam masonry joints to inhibit moisture capillary action.'
                  }
                ].map(item => {
                  const isChecked = verifiedInspections[item.key];
                  return (
                    <div key={item.key} className="arch-card p-4 rounded-xl flex flex-col justify-between space-y-3 h-full">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-xs text-[#16181D]">{item.title}</h4>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#F4F2ED] text-[#16181D] font-bold border border-[#16181D]/[0.06] shrink-0">
                            {item.code}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#4A505C] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#16181D]/[0.06] flex items-center justify-between">
                        <span className={`text-[10px] font-mono font-bold ${isChecked ? 'text-[#16A34A]' : 'text-[#DF551E]'}`}>
                          {isChecked ? '✓ Signed Off & Certified' : '⚠ Lab Crush Pending (Day 28)'}
                        </span>

                        <button
                          type="button"
                          onClick={() => setVerifiedInspections(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            isChecked ? 'bg-[#16A34A] text-white' : 'bg-[#171A1F] text-white hover:bg-[#DF551E]'
                          }`}
                        >
                          {isChecked ? 'Revoke' : 'Sign Off'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            ROLE VIEW 4: SUPPLIER & PLANT HIRE OPERATOR
           ======================================================== */}
        {activeRole === 'supplier' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Active Leased Equipment */}
              <div className="arch-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3 border-[#16181D]/[0.06]">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-[#DF551E]" />
                    <h3 className="font-bold text-sm text-[#16181D]">
                      Active Equipment Leased On Site
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#16A34A] bg-[#16A34A]/10 px-2 py-0.5 rounded-full">2 Units Deployed</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#16181D]/[0.06] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#16181D] block">Winget 400L Diesel Mixer</span>
                      <span className="text-[11px] text-[#4A505C]">Karen Plot LR 330/512 · Day 4 of 7</span>
                    </div>
                    <span className="font-mono font-bold text-[#16A34A]">KES 18,000 Allocated</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#16181D]/[0.06] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#16181D] block">Cuplock Scaffolding (100 Frames)</span>
                      <span className="text-[11px] text-[#4A505C]">Karen Plot LR 330/512 · Week 2 of 4</span>
                    </div>
                    <span className="font-mono font-bold text-[#16A34A]">KES 45,600 Allocated</span>
                  </div>
                </div>
              </div>

              {/* Material Delivery Dockets */}
              <div className="arch-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3 border-[#16181D]/[0.06]">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#16A34A]" />
                    <h3 className="font-bold text-sm text-[#16181D]">
                      Recent Material Dispatch Receipts
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#16181D]">Weighbridge Verified</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#16181D]/[0.06] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#16181D] block">50 Bags Bamburi Powerplus 42.5N</span>
                      <span className="text-[11px] text-[#4A505C]">Delivery Docket #BMB-9921 · Delivered</span>
                    </div>
                    <span className="font-mono font-bold text-[#16181D]">KES 44,500 Paid</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-[#16181D]/[0.06] flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#16181D] block">20 Tonnes Naivasha River Sand</span>
                      <span className="text-[11px] text-[#4A505C]">Weighbridge Docket #WB-4819 · Verified</span>
                    </div>
                    <span className="font-mono font-bold text-[#16181D]">KES 34,000 Paid</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================
            PROJECT HEALTH CHART & COMPLIANCE SECTION
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <ProjectHealthChart projects={projects} />
          </div>

          <div className="lg:col-span-4 h-full">
            <div className="arch-card rounded-2xl p-6 flex flex-col justify-between h-full">
              <div className="space-y-3">
                <span className="text-[11px] font-mono text-[#DF551E] font-bold uppercase">
                  STATUTORY PERMITS &amp; CHECKS
                </span>
                <h3 className="font-bold text-base text-[#16181D]">
                  Agency Permit Status
                </h3>
                <p className="text-xs text-[#4A505C] leading-relaxed">
                  County building approval, NEMA environmental clearance, and NCA project registration status.
                </p>
              </div>

              <div className="pt-4 border-t border-[#16181D]/[0.06]">
                <button
                  type="button"
                  onClick={() => setComplianceModalProject(primaryProject)}
                  className="w-full py-2.5 bg-[#171A1F] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Open Full Compliance Checklist</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#4A505C] text-center">
          Site progress photos, schedules, and inspection logs are submitted by assigned contractors and inspectors; BuildGrid is not liable for independent site workmanship.
        </p>
      </div>

      {/* ========================================================
          MODAL: REQUEST MID-CONSTRUCTION REFINEMENT / CHANGE ORDER
         ======================================================== */}
      {changeOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#2B4560]/20 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#1F6FEB] font-bold uppercase">
                  CHANGE ORDER & SPECIFICATION REFINEMENT
                </span>
                <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                  Propose Design Variation Order (VO)
                </h3>
              </div>
              <button 
                onClick={() => setChangeOrderModalOpen(false)}
                className="text-gray-400 hover:text-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-[#0B1B2B] block mb-1">
                  Variation Title:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Add Motorized Pergola over Swimming Pool Deck"
                  value={newCoTitle}
                  onChange={(e) => setNewCoTitle(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#2B4560]/20 bg-[#F4F1EA]/50 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0B1B2B] block mb-1">
                  Specification Details & Material Changes:
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe exact materials, finishes, or electrical work required..."
                  value={newCoDesc}
                  onChange={(e) => setNewCoDesc(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-[#2B4560]/20 bg-[#F4F1EA]/50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#0B1B2B] block mb-1">
                    Estimated Cost Delta (KES):
                  </label>
                  <input
                    type="number"
                    value={newCoCostKes}
                    onChange={(e) => setNewCoCostKes(Number(e.target.value))}
                    className="w-full text-xs font-mono font-bold p-2.5 rounded-xl border border-[#2B4560]/20 bg-[#F4F1EA]/50"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#0B1B2B] block mb-1">
                    Schedule Extension (Days):
                  </label>
                  <input
                    type="number"
                    value={newCoDays}
                    onChange={(e) => setNewCoDays(Number(e.target.value))}
                    className="w-full text-xs font-mono font-bold p-2.5 rounded-xl border border-[#2B4560]/20 bg-[#F4F1EA]/50"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#F4F1EA] rounded-xl text-xs text-[#2B4560] leading-relaxed">
              Upon submission, this refinement order will be reviewed by your Project Inspector and Contractor before updating the Paystack milestone schedule.
            </div>

            <div className="flex items-center gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setChangeOrderModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-[#2B4560] border rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateChangeOrder}
                className="flex-1 py-2 text-xs font-bold text-white bg-[#0B1B2B] hover:bg-[#1F6FEB] rounded-lg shadow-sm cursor-pointer"
              >
                Submit Variation Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Compliance Checklist Modal */}
      {complianceModalProject && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          onClick={() => setComplianceModalProject(null)}
        >
          <div 
            className="bg-[#F4F1EA] rounded-3xl shadow-2xl border border-[#2B4560]/20 max-w-5xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto text-left relative my-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#2B4560]/15 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-[#1F6FEB] uppercase">
                  PROJECT COMPLIANCE INSPECTOR · {complianceModalProject.id.toUpperCase()}
                </span>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-[#0B1B2B] mt-0.5">
                  {complianceModalProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setComplianceModalProject(null)}
                className="p-2 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ComplianceChecklist 
              project={complianceModalProject}
              onProjectUpdated={loadProjects}
            />

            <div className="pt-3 border-t border-[#2B4560]/15 flex justify-end">
              <button
                type="button"
                onClick={() => setComplianceModalProject(null)}
                className="px-4 py-2 bg-[#0B1B2B] hover:bg-[#1F6FEB] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
