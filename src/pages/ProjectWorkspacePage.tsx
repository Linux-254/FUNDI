import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Project, UserRole } from '../types';
import { api } from '../lib/api';
import { TOCNavigation } from '../components/common/TOCNavigation';
import { ProjectBlueprint } from '../components/blueprint/ProjectBlueprint';
import { EscrowVault } from '../components/escrow/EscrowVault';
import { BudgetGuard } from '../components/budget/BudgetGuard';
import { ComplianceEngine } from '../components/compliance/ComplianceEngine';
import { ComplianceChecklist } from '../components/compliance/ComplianceChecklist';
import { SiteLogAttendance } from '../components/site/SiteLogAttendance';
import { InstantEstimator } from '../components/estimator/InstantEstimator';
import { IoTHealth } from '../components/iot/IoTHealth';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Share2, 
  FileText,
  AlertTriangle,
  Users,
  Briefcase,
  Activity,
  Radio,
  Wifi,
  WifiOff,
  RefreshCw,
  Check
} from 'lucide-react';

interface ProjectWorkspacePageProps {
  currency: 'KES' | 'USD';
  currentUserRole: UserRole;
}

export const ProjectWorkspacePage: React.FC<ProjectWorkspacePageProps> = ({
  currency,
  currentUserRole
}) => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  const [syncToast, setSyncToast] = useState<string | null>(null);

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

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSyncTime(`Synced at ${timeStr}`);
      setSyncToast('Site logs, escrow ledger & offline cache synced successfully.');
      setTimeout(() => setSyncToast(null), 3000);
    }, 1000);
  };

  const loadProject = async () => {
    const projId = id || 'proj-karen-villa';
    const found = await api.getProjectById(projId);
    if (found) {
      setProject(found);
    } else {
      const all = await api.getProjects();
      setProject(all[0]);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-[#1F6FEB] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-[#2B4560]">Loading project workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker={`${project.county} · ${project.floors} ${project.floors === 1 ? 'Floor' : 'Storeys'} · ${project.sizeSqm.toLocaleString()} m²`}
        title={project.title}
        subtitle={`Owner: ${project.ownerName} · Contractor: ${project.activeContractorName} · Stage: ${project.stage}`}
        imageSrc={APP_IMAGES.projectKarenVilla}
        imageAlt={project.title}
        rightSlot={
          <div className="flex flex-col gap-3 w-full sm:min-w-[360px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="glass-panel-dark rounded-xl px-4 py-3 text-right">
                <span className="text-[10px] font-mono uppercase text-gray-300 block">Total Baseline</span>
                <span className="font-display font-bold text-base sm:text-lg text-white tabular-nums">
                  {api.formatMoney(project.budgetBaselineMinor, currency)}
                </span>
              </div>
              <div className="glass-panel-dark rounded-xl px-4 py-3 text-right">
                <span className="text-[10px] font-mono uppercase text-gray-300 block">Progress · Compliance</span>
                <span className="font-display font-bold text-base sm:text-lg text-[#EA580C] tabular-nums">
                  {project.overallProgressPct}% · <span className="text-[#4ADE80]">{project.complianceScorePct}%</span>
                </span>
              </div>
            </div>

            <div className="glass-panel-dark rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono font-bold text-[11px]">
                {isOnline ? (
                  <span className="inline-flex items-center gap-1.5 text-[#4ADE80]">
                    <Wifi className="w-3.5 h-3.5" /> ONLINE · {lastSyncTime}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#F87171]">
                    <WifiOff className="w-3.5 h-3.5" /> OFFLINE
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50 transition-colors"
                title="Synchronize site logs and cached project data"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing' : 'Sync Now'}</span>
              </button>
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {syncToast && (
          <div className="p-3 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl text-xs text-[#16A34A] font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{syncToast}</span>
          </div>
        )}

        {/* Workspace Layout: TOC on Left (Col-span-3), Dynamic Section on Right (Col-span-9) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">
          
          {/* Left Column: Table of Contents (TOC) */}
          <div className="lg:col-span-3 min-w-0 sticky top-20">
            <TOCNavigation
              activeSection={activeSection}
              onSelectSection={(secId) => {
                setActiveSection(secId);
                window.scrollTo({ top: 220, behavior: 'smooth' });
              }}
            />

            <div className="mt-4 p-3.5 glass-panel-light rounded-xl text-[11px] text-[#4B5563] space-y-1">
              <div className="font-semibold text-[#111827] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Active Role: {currentUserRole.toUpperCase()}</span>
              </div>
              <p className="text-[#4B5563]">
                Payment schedule:{' '}
                <strong className="text-[#111827]">
                  {project.paymentMode === 'pay_on_delivery'
                    ? 'Pay on Delivery'
                    : project.paymentMode === 'escrow_consideration'
                    ? 'Escrow Preview'
                    : 'Direct Stage Payments'}
                </strong>
              </p>
            </div>
          </div>

          {/* Right Column: Dynamic Section Views */}
          <div className="lg:col-span-9 min-w-0 space-y-6">
            
            {/* 1. Overview & Project Blueprint */}
            {(activeSection === 'overview' || activeSection === 'overview-blueprint' || activeSection === 'overview-kpi') && (
              <div className="space-y-6">
                <ProjectBlueprint layers={project.blueprintLayers} currency={currency} />

                {/* Progress & Milestone Overview Card */}
                <div className="bg-white rounded-xl p-5 shadow-xs border border-[#2B4560]/15 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#2B4560]/10 pb-3">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                        Contract Milestone Execution
                      </h3>
                      <p className="text-xs text-[#2B4560]/70">
                        {project.milestones.filter(m => m.state === 'Released').length} of {project.milestones.length} milestones released against verified evidence.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveSection('budget-escrow')}
                      className="text-xs font-semibold text-[#1F6FEB] hover:underline"
                    >
                      Open Escrow Vault →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {project.milestones.map((m) => (
                      <div 
                        key={m.id}
                        onClick={() => setActiveSection('budget-escrow')}
                        className="p-3 rounded-lg border border-[#2B4560]/15 bg-[#F4F1EA]/40 hover:bg-[#F4F1EA] transition-all cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono text-[#2B4560]/70">Phase {m.phaseOrder}</span>
                          <span className={`px-2 py-0.2 rounded font-mono font-bold ${
                            m.state === 'Released'
                              ? 'bg-emerald-100 text-emerald-800'
                              : m.state === 'EvidenceSubmitted'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {m.state}
                          </span>
                        </div>
                        <h4 className="font-semibold text-xs text-[#0B1B2B] truncate">{m.title}</h4>
                        <div className="font-mono font-bold text-xs text-[#0B1B2B]">
                          {api.formatMoney(m.amountMinor, currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. Brief & Specifications */}
            {(activeSection === 'brief' || activeSection === 'brief-specs' || activeSection === 'brief-estimator') && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-6 border border-[#E5E7EB] space-y-5">
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Project Specifications & Architectural Brief
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Plot Size</span>
                      <span className="font-bold text-[#111827]">{project.plotSize}</span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Built-up Area</span>
                      <span className="font-bold text-[#111827] tabular-nums">{project.sizeSqm} m² ({Math.round(project.sizeSqm * 10.764)} sqft)</span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Storeys / Floors</span>
                      <span className="font-bold text-[#111827] tabular-nums">{project.floors} {project.floors === 1 ? 'Storey' : 'Storeys'}</span>
                    </div>
                    <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB]">
                      <span className="text-[#4B5563] block font-sans">Finishes</span>
                      <span className="font-bold text-[#111827] capitalize">{project.finishLevel}</span>
                    </div>
                  </div>

                  {/* Per-Floor Layout Breakdown (when defined via Build Scope Wizard) */}
                  {project.floorLayouts && project.floorLayouts.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                      <h4 className="text-xs font-bold text-[#111827]">Floor-by-Floor Mix</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {project.floorLayouts.map((fg) => (
                          <div key={fg.id} className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                            <div className="font-semibold text-[#111827]">{fg.label} (Floors {fg.fromFloor}–{fg.toFloor})</div>
                            <div className="text-[11px] text-[#4B5563] mt-1 font-mono">
                              Bedsitters: {fg.units.bedsitters} · 1B: {fg.units.oneBed} · 2B: {fg.units.twoBed} · 3B: {fg.units.threeBed} · Commercial: {fg.units.retailOrOfficeSqm} m²
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Room Sizing Breakdown */}
                  {project.roomSpecs && project.roomSpecs.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                      <h4 className="text-xs font-bold text-[#111827]">Custom Room Sizing Schedule</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {project.roomSpecs.map((r) => (
                          <div key={r.id} className="p-2.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] font-mono">
                            <span className="text-[11px] font-sans text-[#4B5563] block truncate">{r.label}</span>
                            <span className="font-bold text-[#111827] tabular-nums">{r.count} × {r.sqmEach} m²</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <InstantEstimator currency={currency} />
              </div>
            )}

            {/* 3. Team & Assigned Roles */}
            {(activeSection === 'team' || activeSection.startsWith('team-')) && (
              <div className="bg-white rounded-xl p-6 shadow-xs border border-[#2B4560]/15 space-y-5">
                <div className="border-b border-[#2B4560]/10 pb-3">
                  <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                    Assigned Project Team & Registered Entities
                  </h3>
                  <p className="text-xs text-[#2B4560]/70">
                    All consultants and contractors have active practising licences on file with board confirmation.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#2B4560]/15 bg-[#F4F1EA]/30 space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#1F6FEB]">General Contractor</span>
                    <h4 className="font-bold text-sm text-[#0B1B2B]">{project.activeContractorName}</h4>
                    <p className="text-xs text-[#2B4560]">NCA 1 Registered Building & Civil Works. Contractors All Risk insurance policy in force.</p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#2B4560]/15 bg-[#F4F1EA]/30 space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#C8A24A]">Lead Architect</span>
                    <h4 className="font-bold text-sm text-[#0B1B2B]">{project.leadArchitectName}</h4>
                    <p className="text-xs text-[#2B4560]">Board of Registration of Architects and Quantity Surveyors (BORAQS) compliant architectural set.</p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#2B4560]/15 bg-[#F4F1EA]/30 space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#1E9E6A]">Independent Verifier & QS</span>
                    <h4 className="font-bold text-sm text-[#0B1B2B]">{project.quantitySurveyorName}</h4>
                    <p className="text-xs text-[#2B4560]">Certifies milestone completion and site lab reports prior to each escrow disbursement.</p>
                  </div>
                  <div className="p-4 rounded-xl border border-[#2B4560]/15 bg-[#F4F1EA]/30 space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#FF6B2C]">Lead Mason & Gang</span>
                    <h4 className="font-bold text-sm text-[#0B1B2B]">Fundi Peter Maina (8-Member Masonry Crew)</h4>
                    <p className="text-xs text-[#2B4560]">Daily geo-attendance verified. Wage payouts disbursed weekly via M-Pesa B2C.</p>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Approvals & Compliance */}
            {(activeSection === 'compliance' || activeSection.startsWith('compliance-')) && (
              <div className="space-y-6">
                <ComplianceChecklist project={project} onProjectUpdated={loadProject} />
                <ComplianceEngine project={project} onProjectUpdated={loadProject} />
              </div>
            )}

            {/* 8. Budget Guard & Escrow */}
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

            {/* 9. Site Log & Attendance */}
            {(activeSection === 'site-log' || activeSection.startsWith('site-')) && (
              <SiteLogAttendance 
                project={project} 
                currency={currency} 
                currentUserRole={currentUserRole} 
                onProjectUpdated={loadProject} 
              />
            )}

            {/* 10. Documents Vault */}
            {activeSection === 'documents' && (
              <div className="bg-white rounded-xl p-6 shadow-xs border border-[#2B4560]/15 space-y-4">
                <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                  Encrypted Documents & Certificates Vault
                </h3>
                <p className="text-xs text-[#2B4560]/70">
                  Stored on private Cloudflare R2 storage with signed tamper-evident hashes.
                </p>

                <div className="space-y-2 text-xs">
                  {[
                    { name: 'NCA_Compliance_Certificate_2026.pdf', size: '2.4 MB', authority: 'NCA', date: '05 Mar 2026' },
                    { name: 'Nairobi_City_County_Building_Permit_B9881.pdf', size: '4.8 MB', authority: 'NCCG', date: '18 Feb 2026' },
                    { name: 'BORAQS_Stamped_Architectural_Set.dwg.pdf', size: '14.2 MB', authority: 'BORAQS', date: '04 Feb 2026' },
                    { name: 'Contractors_All_Risk_Jubilee_Insurance.pdf', size: '1.9 MB', authority: 'IRA', date: '10 Mar 2026' },
                    { name: 'Geotechnical_Basalt_Bedrock_Soil_Report.pdf', size: '6.1 MB', authority: 'Lab QA', date: '15 Jan 2026' }
                  ].map((doc, idx) => (
                    <div key={idx} className="p-3 bg-[#F4F1EA] rounded-lg flex items-center justify-between border border-[#2B4560]/10">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#1F6FEB]" />
                        <div>
                          <span className="font-semibold text-[#0B1B2B]">{doc.name}</span>
                          <span className="text-[10px] text-[#2B4560]/60 block font-mono">
                            {doc.authority} · {doc.size} · Uploaded {doc.date}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#1F6FEB] font-semibold hover:underline cursor-pointer">
                        Download
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 11. Messages */}
            {activeSection === 'messages' && (
              <div className="bg-white rounded-xl p-6 shadow-xs border border-[#2B4560]/15 space-y-4">
                <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                  Project Coordination Messages
                </h3>
                <p className="text-xs text-[#2B4560]/70">
                  All discussions and site instructions logged with timestamp for transparency.
                </p>

                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[#F4F1EA] border border-[#2B4560]/10 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[#0B1B2B] mb-1">
                      <span>QS Brian Mwangi</span>
                      <span className="font-mono text-[10px] text-[#2B4560]/60">14 Oct 2026, 14:20 EAT</span>
                    </div>
                    <p className="text-[#2B4560]">
                      Inspected ground floor slab casting rebar spacing on site. Quality complies with drawing S-04. Ready for milestone review.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F1EA] border border-[#2B4560]/10 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[#0B1B2B] mb-1">
                      <span>Eng. David Ochieng (EBK)</span>
                      <span className="font-mono text-[10px] text-[#2B4560]/60">12 Oct 2026, 09:45 EAT</span>
                    </div>
                    <p className="text-[#2B4560]">
                      7-day concrete crushing test report uploaded: 26.8 N/mm², which exceeds the Class 25 target.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 12. Disputes & Mediation */}
            {activeSection === 'disputes' && (
              <div className="bg-white rounded-xl p-6 shadow-xs border border-[#2B4560]/15 space-y-4">
                <div className="flex items-center gap-2 text-[#D64545]">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="font-display font-bold text-base text-[#0B1B2B]">
                    Structured Alternative Dispute Resolution (ADR)
                  </h3>
                </div>
                <p className="text-xs text-[#2B4560] leading-relaxed">
                  In case of disagreement on milestone criteria or quality, funds are frozen exclusively on the disputed tranche. An independent clerk of works or registered QS conducts an on-site physical inspection within 48 hours to issue an evidence-based binding resolution.
                </p>
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1E9E6A] shrink-0" />
                  <span>Zero active disputes on this project. All released milestones were verified and settled amicably.</span>
                </div>
              </div>
            )}

            {/* 13. Site IoT & Structural Sensor Health */}
            {(activeSection === 'iot-health' || activeSection.startsWith('iot-')) && (
              <IoTHealth project={project} currency={currency} />
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
