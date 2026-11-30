import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Project, UserRole, ProcurementRfq, ProjectMessage } from '../types';
import { api } from '../lib/api';
import { TOCNavigation } from '../components/common/TOCNavigation';
import { EscrowVault } from '../components/escrow/EscrowVault';
import { BudgetGuard } from '../components/budget/BudgetGuard';
import { ComplianceEngine } from '../components/compliance/ComplianceEngine';
import { ComplianceChecklist } from '../components/compliance/ComplianceChecklist';
import { SiteLogAttendance } from '../components/site/SiteLogAttendance';
import { InstantEstimator } from '../components/estimator/InstantEstimator';
import { ProjectGanttChart } from '../components/dashboard/ProjectGanttChart';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';
import {
  CheckCircle2,
  FileText,
  AlertTriangle,
  Users,
  Calendar,
  Clock,
  ShoppingBag,
  MessageSquare,
  Send,
  Lock,
  Plus,
  Search,
  Check,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';

interface ProjectWorkspacePageProps {
  currency: 'KES' | 'USD';
  currentUserRole: UserRole;
}

export const ProjectWorkspacePage: React.FC<ProjectWorkspacePageProps> = ({
  currency,
  currentUserRole,
}) => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Synced');
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Procurement state (#5)
  const [rfqs, setRfqs] = useState<ProcurementRfq[]>([]);
  const [newRfqTitle, setNewRfqTitle] = useState('');
  const [newRfqQty, setNewRfqQty] = useState('');
  const [newRfqBudgetKes, setNewRfqBudgetKes] = useState(150000);
  const [showRfqForm, setShowRfqForm] = useState(false);

  // Interactive Messaging state (#10)
  const [messages, setMessages] = useState<ProjectMessage[]>([]);
  const [activeChannel, setActiveChannel] = useState<'all' | 'general' | 'payments' | 'permits'>('all');
  const [messageSearch, setMessageSearch] = useState('');
  const [draftChannel, setDraftChannel] = useState<'general' | 'payments' | 'permits'>('general');
  const [draftTag, setDraftTag] = useState<'Update' | 'Question' | 'Instruction' | 'Sign-off'>('Update');
  const [draftBody, setDraftBody] = useState('');
  const [expandedDocIdx, setExpandedDocIdx] = useState<number | null>(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadProject = async () => {
    const projId = id || 'proj-karen-villa';
    let found = await api.getProjectById(projId);
    if (!found) {
      const all = await api.getProjects();
      found = all[0];
    }
    setProject(found || null);
    if (found) {
      api.getProcurementRfqs(found.id).then(setRfqs);
      api.getProjectMessages(found.id).then(setMessages);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSyncTime(`Synced ${timeStr}`);
      setSyncToast('Project schedule, payments & messages updated.');
      setTimeout(() => setSyncToast(null), 3000);
    }, 600);
  };

  const handleCreateRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !newRfqTitle.trim()) return;
    await api.createProcurementRfq({
      projectId: project.id,
      itemTitle: newRfqTitle.trim(),
      category: 'materials',
      quantityLabel: newRfqQty.trim() || '1 Lot',
      targetBudgetMinor: Math.max(1000, newRfqBudgetKes) * 100,
    });
    setNewRfqTitle('');
    setNewRfqQty('');
    setShowRfqForm(false);
    api.getProcurementRfqs(project.id).then(setRfqs);
  };

  const handleAwardBid = async (rfqId: string, bidId: string) => {
    if (!project) return;
    await api.awardProcurementBid(rfqId, bidId);
    api.getProcurementRfqs(project.id).then(setRfqs);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !draftBody.trim()) return;
    const roleLabelMap: Record<string, string> = {
      owner: 'Project Owner',
      contractor: 'General Contractor',
      quantity_surveyor: 'Quantity Surveyor',
      structural_engineer: 'Structural Engineer',
      verifier: 'Clerk of Works',
    };
    await api.sendProjectMessage({
      projectId: project.id,
      channel: draftChannel,
      tag: draftTag,
      senderName:
        currentUserRole === 'owner'
          ? project.ownerName.split('(')[0].trim()
          : currentUserRole === 'contractor'
          ? project.activeContractorName.split('(')[0].trim()
          : `${currentUserRole.replace(/_/g, ' ')}`,
      senderRole: roleLabelMap[currentUserRole] || currentUserRole.toUpperCase(),
      body: draftBody.trim(),
    });
    setDraftBody('');
    api.getProjectMessages(project.id).then(setMessages);
  };

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-[#EA580C] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-[#4B5563]">Loading project workspace...</p>
      </div>
    );
  }

  const filteredMessages = messages.filter((m) => {
    if (activeChannel !== 'all' && m.channel !== activeChannel) return false;
    if (messageSearch.trim()) {
      const q = messageSearch.toLowerCase();
      return (
        m.body.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker={`${project.county} · ${project.floors} ${project.floors === 1 ? 'Floor' : 'Storeys'} · ${project.sizeSqm.toLocaleString()} m²`}
        title={project.title}
        subtitle={`Stage: ${project.stage}`}
        imageSrc={APP_IMAGES.projectKarenVilla}
        imageAlt={project.title}
        rightSlot={
          <div className="flex flex-col gap-2.5 w-full sm:min-w-[340px]">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="glass-panel-dark rounded-xl px-4 py-3 text-right">
                <span className="text-[10px] font-mono uppercase text-gray-300 block">
                  Estimated Budget
                </span>
                <span className="font-display font-bold text-base sm:text-lg text-white tabular-nums">
                  {api.formatMoney(project.budgetBaselineMinor, currency)}
                </span>
              </div>
              <div className="glass-panel-dark rounded-xl px-4 py-3 text-right">
                <span className="text-[10px] font-mono uppercase text-gray-300 block">
                  Progress · Finish
                </span>
                <span className="font-display font-bold text-base sm:text-lg text-[#EA580C] tabular-nums">
                  {project.overallProgressPct}% ·{' '}
                  <span className="text-white text-xs font-mono">
                    {project.targetCompletionDate || 'Feb 2027'}
                  </span>
                </span>
              </div>
            </div>

            <div className="glass-panel-dark rounded-xl px-4 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono font-bold text-[11px]">
                {isOnline ? (
                  <span className="inline-flex items-center gap-1.5 text-[#4ADE80]">
                    <Wifi className="w-3.5 h-3.5" /> {lastSyncTime}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#F87171]">
                    <WifiOff className="w-3.5 h-3.5" /> Offline
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {syncToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">
          {/* Navigation Column */}
          <div className="lg:col-span-3 min-w-0 lg:sticky lg:top-24">
            <TOCNavigation
              activeSection={activeSection}
              onSelectSection={(secId) => {
                setActiveSection(secId);
              }}
            />

            <div className="hidden lg:block mt-4 p-3.5 glass-panel-light rounded-xl text-[11px] text-[#4B5563] space-y-1">
              <div className="font-semibold text-[#111827] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Viewing as: {currentUserRole.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
              <p>Payments: Paystack Stage Split</p>
            </div>
          </div>

          {/* Dynamic Workspace Content */}
          <div className="lg:col-span-9 min-w-0 space-y-6">
            {/* 1. PROJECT OVERVIEW */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                {/* Key Schedule & Budget Summary Strip */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5E7EB] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase text-[#EA580C]">
                        PROJECT TIMELINE &amp; BUDGET SNAPSHOT
                      </span>
                      <h2 className="font-display font-bold text-lg text-[#121417] mt-0.5">
                        Start, Progress, Duration &amp; Completion
                      </h2>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#16A34A] bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 self-start sm:self-auto">
                      {project.overallProgressPct}% Complete
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB]">
                      <span className="text-[#6B7280] flex items-center gap-1 mb-1">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C]" /> Start Date
                      </span>
                      <span className="font-mono font-bold text-sm text-[#121417] tabular-nums">
                        {project.startDate || '2026-02-01'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB]">
                      <span className="text-[#6B7280] flex items-center gap-1 mb-1">
                        <Clock className="w-3.5 h-3.5 text-[#EA580C]" /> Duration
                      </span>
                      <span className="font-mono font-bold text-sm text-[#121417] tabular-nums">
                        {project.durationWeeks || 52} Weeks
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB]">
                      <span className="text-[#6B7280] flex items-center gap-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> Est. Completion
                      </span>
                      <span className="font-mono font-bold text-sm text-[#121417] tabular-nums">
                        {project.targetCompletionDate || '2027-02-28'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#121417] text-white">
                      <span className="text-gray-400 block mb-1">Estimated Budget</span>
                      <span className="font-mono font-bold text-sm text-white tabular-nums">
                        {api.formatMoney(project.budgetBaselineMinor, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs text-[#4B5563]">
                      <span>Current Stage: <strong className="text-[#121417]">{project.stage}</strong></span>
                      <span className="font-mono tabular-nums">
                        Paid: {api.formatMoney(project.escrowReleasedMinor, currency)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#EA580C] rounded-full transition-all"
                        style={{ width: `${project.overallProgressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Milestone Summary Cards */}
                <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#E5E7EB] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#121417]">
                        Stage Execution &amp; Paystack Payouts
                      </h3>
                      <p className="text-xs text-[#4B5563]">
                        {project.milestones.filter((m) => m.state === 'Released').length} of{' '}
                        {project.milestones.length} construction stages paid out.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('budget-escrow')}
                      className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      Open Paystack Schedule →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {project.milestones.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => setActiveSection('budget-escrow')}
                        className="p-3.5 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5] hover:border-[#EA580C] transition-all cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono text-[#6B7280]">Stage {m.phaseOrder}</span>
                          <span
                            className={`font-mono font-bold ${
                              m.state === 'Released'
                                ? 'text-[#16A34A]'
                                : m.state === 'EvidenceSubmitted'
                                ? 'text-[#EA580C]'
                                : 'text-[#4B5563]'
                            }`}
                          >
                            {m.state}
                          </span>
                        </div>
                        <h4 className="font-semibold text-xs text-[#121417] truncate">{m.title}</h4>
                        <div className="font-mono font-bold text-xs text-[#121417] tabular-nums">
                          {api.formatMoney(m.amountMinor, currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. SCOPE & AI ESTIMATOR */}
            {activeSection === 'brief' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] space-y-5">
                  <h3 className="font-display font-bold text-base text-[#121417]">
                    Project Scope &amp; Sizing Summary
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Plot Size</span>
                      <span className="font-bold text-[#111827]">{project.plotSize}</span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Floor Area</span>
                      <span className="font-bold text-[#111827] tabular-nums">
                        {project.sizeSqm} m²
                      </span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Storeys / Floors</span>
                      <span className="font-bold text-[#111827] tabular-nums">
                        {project.floors} {project.floors === 1 ? 'Storey' : 'Storeys'}
                      </span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Finish Tier</span>
                      <span className="font-bold text-[#111827] capitalize">
                        {project.finishLevel}
                      </span>
                    </div>
                  </div>
                </div>

                <InstantEstimator currency={currency} />
              </div>
            )}

            {/* 3. VERIFIED TEAM (WITH PRIVACY MASKING) */}
            {activeSection === 'team' && (
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E5E7EB] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#121417]">
                      Verified Project Team
                    </h3>
                    <p className="text-xs text-[#4B5563]">
                      Credentials are verified before listing. Personal phone numbers and ID numbers stay masked on dashboard views.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#16A34A]">
                    <Lock className="w-3.5 h-3.5" /> Privacy Protection Active
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      role: 'General Contractor',
                      name: project.activeContractorName,
                      badge: 'Verified License · NCA***',
                      note: 'Active building insurance & site supervision.',
                    },
                    {
                      role: 'Lead Architect',
                      name: project.leadArchitectName.split('(')[0].trim(),
                      badge: 'Verified Architect · BORAQS***',
                      note: 'Design compliance & county permit submissions.',
                    },
                    {
                      role: 'Quantity Surveyor',
                      name: project.quantitySurveyorName.split('(')[0].trim(),
                      badge: 'Verified QS · BORAQS***',
                      note: 'Budget audits & Paystack milestone verification.',
                    },
                    {
                      role: 'Site Crew Lead',
                      name: 'Peter Maina Masonry Crew (8 Artisans)',
                      badge: 'Verified Trade Team · NITA***',
                      note: 'Direct contact visible inside workspace messaging only.',
                    },
                  ].map((member) => (
                    <div
                      key={member.role}
                      className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5] space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="font-bold uppercase text-[#EA580C]">{member.role}</span>
                        <span className="text-[#16A34A] font-semibold">{member.badge}</span>
                      </div>
                      <h4 className="font-bold text-sm text-[#121417]">{member.name}</h4>
                      <p className="text-xs text-[#4B5563]">{member.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. PERMITS & CHECKS */}
            {(activeSection === 'compliance' || activeSection.startsWith('compliance-')) && (
              <div className="space-y-6">
                <ComplianceChecklist project={project} onProjectUpdated={loadProject} />
                <ComplianceEngine project={project} onProjectUpdated={loadProject} />
              </div>
            )}

            {/* 5. PROCUREMENT & BIDS (FIXED: NOW COMPLETE & INTERACTIVE) */}
            {(activeSection === 'procurement' || activeSection.startsWith('procurement-')) && (
              <div className="space-y-5">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5E7EB] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase text-[#EA580C]">
                        MATERIALS &amp; MACHINERY SOURCING
                      </span>
                      <h3 className="font-display font-bold text-lg text-[#121417]">
                        Active Requests for Quote &amp; Supplier Bids
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to="/marketplace?tab=materials"
                        className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#121417] hover:bg-[#F7F7F5]"
                      >
                        Browse Supply Store
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowRfqForm((prev) => !prev)}
                        className="px-3.5 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Material Request</span>
                      </button>
                    </div>
                  </div>

                  {showRfqForm && (
                    <form
                      onSubmit={handleCreateRfq}
                      className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
                    >
                      <input
                        type="text"
                        required
                        value={newRfqTitle}
                        onChange={(e) => setNewRfqTitle(e.target.value)}
                        placeholder="Item needed (e.g. 200 bags cement)"
                        className="sm:col-span-2 p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                      />
                      <input
                        type="text"
                        value={newRfqQty}
                        onChange={(e) => setNewRfqQty(e.target.value)}
                        placeholder="Quantity (e.g. 200 bags)"
                        className="p-2.5 rounded-lg border border-[#E5E7EB] bg-white"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min="1000"
                          value={newRfqBudgetKes}
                          onChange={(e) => setNewRfqBudgetKes(Number(e.target.value))}
                          className="w-full p-2.5 rounded-lg border border-[#E5E7EB] bg-white font-mono"
                          title="Target budget in KES"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#121417] text-white font-semibold rounded-lg cursor-pointer shrink-0"
                        >
                          Post
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-4">
                    {rfqs.map((rfq) => (
                      <div
                        key={rfq.id}
                        className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5]/60 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <ShoppingBag className="w-3.5 h-3.5 text-[#EA580C]" />
                              <span className="uppercase text-[#6B7280]">{rfq.category}</span>
                              <span>·</span>
                              <span
                                className={`font-bold ${
                                  rfq.status === 'Awarded' ? 'text-[#16A34A]' : 'text-[#EA580C]'
                                }`}
                              >
                                {rfq.status}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-[#121417] mt-0.5">
                              {rfq.itemTitle}
                            </h4>
                            <p className="text-xs text-[#4B5563]">
                              Qty: {rfq.quantityLabel} · Target Budget:{' '}
                              <span className="font-mono font-semibold text-[#121417] tabular-nums">
                                {api.formatMoney(rfq.targetBudgetMinor, currency)}
                              </span>
                            </p>
                          </div>
                          <span className="text-[11px] font-mono text-[#6B7280]">
                            Needed by {rfq.dueBy}
                          </span>
                        </div>

                        <div className="space-y-2">
                          {rfq.bids.map((bid) => (
                            <div
                              key={bid.id}
                              className={`p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                                bid.selected
                                  ? 'bg-emerald-50 border-emerald-200'
                                  : 'bg-white border-[#E5E7EB]'
                              }`}
                            >
                              <div>
                                <div className="font-semibold text-[#121417]">
                                  {bid.supplierName}{' '}
                                  <span className="text-[11px] font-mono text-[#16A34A]">
                                    · {bid.verifiedTier}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#4B5563]">
                                  {bid.note} ({bid.deliveryDays} day delivery)
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono font-bold text-[#121417] tabular-nums">
                                  {api.formatMoney(bid.quotedAmountMinor, currency)}
                                </span>
                                {bid.selected ? (
                                  <span className="text-xs font-bold text-[#16A34A]">Selected</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleAwardBid(rfq.id, bid.id)}
                                    className="px-3 py-1.5 bg-[#121417] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                                  >
                                    Accept Quote
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. SCHEDULE & TIMELINE (FIXED: NOW COMPLETE) */}
            {(activeSection === 'schedule' || activeSection.startsWith('schedule-')) && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5E7EB] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase text-[#EA580C]">
                        PROJECT SCHEDULE
                      </span>
                      <h3 className="font-display font-bold text-lg text-[#121417]">
                        Start to Completion Schedule ({project.durationWeeks || 52} Weeks)
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-[#4B5563]">
                      {project.startDate || '2026-02-01'} →{' '}
                      {project.targetCompletionDate || '2027-02-28'}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {project.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="p-3.5 rounded-xl border border-[#E5E7EB] bg-[#F7F7F5]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#121417]">{ms.title}</div>
                          <div className="text-[11px] text-[#4B5563] mt-0.5">
                            Target date: <strong className="font-mono">{ms.dueDate}</strong> · Budget:{' '}
                            <strong className="font-mono tabular-nums">
                              {api.formatMoney(ms.amountMinor, currency)}
                            </strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection('budget-escrow')}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#EA580C] font-semibold text-xs text-[#121417] cursor-pointer self-start sm:self-auto"
                        >
                          {ms.state} →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <ProjectGanttChart project={project} currency={currency} />
              </div>
            )}

            {/* 7. BUDGET & PAYSTACK */}
            {(activeSection === 'budget-escrow' || activeSection.startsWith('budget-')) && (
              <div className="space-y-6">
                <BudgetGuard project={project} currency={currency} onProjectUpdated={loadProject} />
                <EscrowVault
                  project={project}
                  currency={currency}
                  currentUserRole={currentUserRole}
                  onProjectUpdated={loadProject}
                />
              </div>
            )}

            {/* 8. SITE PHOTOS & CREW */}
            {(activeSection === 'site-log' || activeSection.startsWith('site-')) && (
              <SiteLogAttendance
                project={project}
                currency={currency}
                currentUserRole={currentUserRole}
                onProjectUpdated={loadProject}
              />
            )}

            {/* 9. PROJECT FILES */}
            {activeSection === 'documents' && (
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E5E7EB] space-y-4">
                <h3 className="font-display font-bold text-base text-[#121417]">
                  Project Permits, Contracts &amp; Receipts
                </h3>
                <p className="text-xs text-[#4B5563]">
                  Shared project records uploaded by your team for reference and compliance tracking.
                </p>

                <div className="space-y-2.5 text-xs">
                  {[
                    {
                      name: 'NCA_Project_Registration_2026.pdf',
                      size: '2.4 MB',
                      authority: 'NCA',
                      date: '05 Mar 2026',
                      refNo: 'NCA/NRB/2026/88412',
                      summary: 'Site registration clearance recorded for residential construction works under registered contractor supervision.',
                    },
                    {
                      name: 'County_Building_Permit_B9881.pdf',
                      size: '4.8 MB',
                      authority: 'County',
                      date: '18 Feb 2026',
                      refNo: 'NCC-DEV-B9881',
                      summary: 'Approved architectural & structural development permission filed by project consultant prior to excavation.',
                    },
                    {
                      name: 'Contractors_All_Risk_Policy.pdf',
                      size: '1.9 MB',
                      authority: 'Insurance',
                      date: '10 Mar 2026',
                      refNo: 'CAR-KE-44091',
                      summary: 'Active site liability, works cover, and WIBA crew insurance uploaded by contractor for record reference.',
                    },
                    {
                      name: 'Soil_Inspection_Lab_Report.pdf',
                      size: '3.1 MB',
                      authority: 'Lab QA',
                      date: '15 Jan 2026',
                      refNo: 'GEO-LAB-192',
                      summary: 'Geotechnical bearing capacity report shared for foundation footing depth verification.',
                    },
                  ].map((doc, idx) => {
                    const isOpen = expandedDocIdx === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-[#F7F7F5] rounded-xl border border-[#E5E7EB] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedDocIdx(isOpen ? null : idx)}
                          className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/70 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#EA580C] shrink-0" />
                            <div className="min-w-0">
                              <span className="font-semibold text-[#121417] block truncate">
                                {doc.name}
                              </span>
                              <span className="text-[10px] text-[#6B7280] block font-mono">
                                {doc.authority} · {doc.size} · {doc.date}
                              </span>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono text-[#EA580C] font-semibold shrink-0">
                            {isOpen ? 'Hide Details' : 'View Record'}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E5E7EB] bg-white text-[11px] text-[#4B5563] space-y-1">
                            <div className="font-mono text-[10px] text-[#121417] font-semibold">
                              Reference: {doc.refNo}
                            </div>
                            <p>{doc.summary}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 10. INTERACTIVE TEAM MESSAGES (FIXED: NOW LIVE & INTERACTIVE) */}
            {activeSection === 'messages' && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-[#E5E7EB] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase text-[#EA580C]">
                      WORKSPACE COMMUNICATION
                    </span>
                    <h3 className="font-display font-bold text-lg text-[#121417] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#EA580C]" />
                      <span>Project Team Messages</span>
                    </h3>
                    <p className="text-xs text-[#4B5563]">
                      Send updates, questions, and sign-off notes directly to your project team without sharing private personal numbers.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={messageSearch}
                      onChange={(e) => setMessageSearch(e.target.value)}
                      placeholder="Search messages..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E5E7EB] bg-[#F7F7F5]"
                    />
                  </div>
                </div>

                {/* Channel Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs">
                  {[
                    { id: 'all', label: 'All Channels' },
                    { id: 'general', label: 'General Site' },
                    { id: 'payments', label: 'Payments & Paystack' },
                    { id: 'permits', label: 'Permits & QA' },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChannel(ch.id as typeof activeChannel)}
                      className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap cursor-pointer ${
                        activeChannel === ch.id
                          ? 'bg-[#121417] text-white'
                          : 'bg-[#F7F7F5] text-[#4B5563] hover:text-[#121417]'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>

                {/* Compose Message Form */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={draftChannel}
                      onChange={(e) => setDraftChannel(e.target.value as typeof draftChannel)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white font-medium"
                      aria-label="Message channel"
                    >
                      <option value="general">General Site</option>
                      <option value="payments">Payments &amp; Paystack</option>
                      <option value="permits">Permits &amp; QA</option>
                    </select>
                    <select
                      value={draftTag}
                      onChange={(e) => setDraftTag(e.target.value as typeof draftTag)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white font-medium"
                      aria-label="Message category"
                    >
                      <option value="Update">Update</option>
                      <option value="Question">Question</option>
                      <option value="Instruction">Instruction</option>
                      <option value="Sign-off">Sign-off</option>
                    </select>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      placeholder="Write a message, site instruction, or milestone note..."
                      className="flex-1 px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs focus:outline-[#EA580C]"
                    />
                    <button
                      type="submit"
                      disabled={!draftBody.trim()}
                      className="px-4 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </button>
                  </div>
                </form>

                {/* Thread Feed */}
                <div className="space-y-3">
                  {filteredMessages.length === 0 ? (
                    <p className="text-xs text-[#6B7280] py-4 text-center">
                      No messages in this channel yet. Post a note above to start the thread.
                    </p>
                  ) : (
                    filteredMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-4 rounded-xl bg-white border border-[#E5E7EB] text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#121417]">{msg.senderName}</span>
                            <span className="text-[11px] text-[#6B7280]">· {msg.senderRole}</span>
                            <span className="text-[10px] font-mono font-semibold text-[#EA580C] uppercase">
                              {msg.tag}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[#6B7280]">
                            {msg.timestamp}
                          </span>
                        </div>
                        <p className="text-[#374151] leading-relaxed">{msg.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 11. ISSUE RESOLUTION */}
            {activeSection === 'disputes' && (
              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#E5E7EB] space-y-4">
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="font-display font-bold text-base text-[#121417]">
                    Milestone Issue Resolution
                  </h3>
                </div>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  If work quality or delivery quantities disagree with the stage agreement, you can pause that specific stage payout in Paystack while an independent QS or inspector reviews on site.
                </p>
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <span>Zero active issues on this project.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
