import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  FileText,
  BookOpen,
  Search,
  Check,
  ShieldCheck
} from 'lucide-react';
import { api } from '../lib/api';
import { KnowledgeBaseData } from '../types';
import { IndicativeBadge } from '../components/common/IndicativeBadge';
import { APP_IMAGES } from '../lib/images';
import {
  AtmosphericSubHero,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/ScrollPrimitives';

export const AdminConsolePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'verification' | 'kb_editor' | 'disputes' | 'ledger' | 'metrics'>('verification');
  const [verificationDecisions, setVerificationDecisions] = useState<Record<string, 'approved' | 'rejected'>>({});

  // Knowledge Base State
  const [kb, setKb] = useState<KnowledgeBaseData | null>(null);
  const [kbFilter, setKbFilter] = useState<'all' | 'indicative' | 'verified'>('all');
  const [kbSection, setKbSection] = useState<'all' | 'checklist' | 'fees' | 'cement' | 'aggregates' | 'machinery' | 'sectors'>('all');
  const [kbSearch, setKbSearch] = useState('');
  const [verifySuccessMsg, setVerifySuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    loadKb();
  }, []);

  const loadKb = () => {
    api.getKnowledgeBase().then(setKb);
  };

  const pendingVerifications = [
    {
      id: 'ver-101',
      name: 'Arch. Susan Wanjala',
      role: 'Principal Architect',
      body: 'BORAQS Board',
      regNo: 'A1429',
      docName: 'BORAQS_Practising_Licence_2026.pdf',
      submittedDate: '2026-10-15',
    },
    {
      id: 'ver-102',
      name: 'Highland Civil & Building Ltd',
      role: 'Main Contractor',
      body: 'NCA Board',
      regNo: 'NCA 2 Building',
      docName: 'NCA_Practising_Cert_Highland.pdf',
      submittedDate: '2026-10-14',
    }
  ];

  const handleDecision = (id: string, decision: 'approved' | 'rejected') => {
    setVerificationDecisions((prev) => ({ ...prev, [id]: decision }));
  };

  const handleVerifyKbRecord = async (
    section: 'documentChecklist' | 'feeSeeds' | 'cement' | 'aggregatesAndWalling' | 'machinery' | 'sectorPacks',
    id: string,
    title: string
  ) => {
    await api.verifyKbRecord(section, id, 'high', 'audit@fundi.build');
    loadKb();
    setVerifySuccessMsg(`Verified "${title}" against official regulatory source.`);
    setTimeout(() => setVerifySuccessMsg(null), 4000);
  };

  const indicativeCount = kb
    ? kb.documentChecklist.filter((d) => d.confidence === 'low' || !d.lastVerifiedAt).length +
      kb.feeSeeds.filter((f) => f.confidence === 'low' || !f.lastVerifiedAt).length +
      kb.cement.filter((c) => c.confidence === 'low' || !c.lastVerifiedAt).length +
      kb.aggregatesAndWalling.filter((a) => a.confidence === 'low' || !a.lastVerifiedAt).length +
      kb.machinery.filter((m) => m.confidence === 'low' || !m.lastVerifiedAt).length +
      kb.sectorPacks.filter((s) => s.confidence === 'low' || !s.lastVerifiedAt).length
    : 0;

  const getEditorRows = () => {
    if (!kb) return [];
    const rows: Array<{
      id: string;
      title: string;
      category: string;
      section: 'documentChecklist' | 'feeSeeds' | 'cement' | 'aggregatesAndWalling' | 'machinery' | 'sectorPacks';
      record: any;
      rateOrSpec: string;
    }> = [];

    if (kbSection === 'all' || kbSection === 'checklist') {
      kb.documentChecklist.forEach((d) => {
        rows.push({
          id: d.id,
          title: d.doc,
          category: `Document (${d.agency})`,
          section: 'documentChecklist',
          record: d,
          rateOrSpec: `${d.stage} stage · ${d.appliesTo}`
        });
      });
    }

    if (kbSection === 'all' || kbSection === 'fees') {
      kb.feeSeeds.forEach((f) => {
        rows.push({
          id: f.id,
          title: f.item,
          category: 'Statutory Fee Benchmark',
          section: 'feeSeeds',
          record: f,
          rateOrSpec: f.indicative
        });
      });
    }

    if (kbSection === 'all' || kbSection === 'cement') {
      kb.cement.forEach((c) => {
        rows.push({
          id: c.id,
          title: `${c.brand} ${c.product} (Grade ${c.grade})`,
          category: 'Cement Material',
          section: 'cement',
          record: c,
          rateOrSpec: `KES ${c.priceKesMin} - ${c.priceKesMax} / 50kg bag`
        });
      });
    }

    if (kbSection === 'all' || kbSection === 'aggregates') {
      kb.aggregatesAndWalling.forEach((a) => {
        rows.push({
          id: a.id,
          title: a.item,
          category: `Stone & Sand (${a.origin || 'Regional'})`,
          section: 'aggregatesAndWalling',
          record: a,
          rateOrSpec: `KES ${a.kesMin.toLocaleString()} - ${a.kesMax.toLocaleString()} / ${a.unit}`
        });
      });
    }

    if (kbSection === 'all' || kbSection === 'machinery') {
      kb.machinery.forEach((m) => {
        rows.push({
          id: m.id,
          title: m.equipment,
          category: `Plant Hire (${m.tier})`,
          section: 'machinery',
          record: m,
          rateOrSpec: `KES ${m.rateKes} / ${m.unit}`
        });
      });
    }

    if (kbSection === 'all' || kbSection === 'sectors') {
      kb.sectorPacks.forEach((s) => {
        rows.push({
          id: s.id,
          title: s.label,
          category: 'Sector Pack Blueprint',
          section: 'sectorPacks',
          record: s,
          rateOrSpec: s.types.slice(0, 3).join(', ')
        });
      });
    }

    return rows.filter((row) => {
      const isInd = row.record.confidence === 'low' || !row.record.lastVerifiedAt;
      if (kbFilter === 'indicative' && !isInd) return false;
      if (kbFilter === 'verified' && isInd) return false;

      if (kbSearch) {
        const q = kbSearch.toLowerCase();
        return (
          row.title.toLowerCase().includes(q) ||
          row.category.toLowerCase().includes(q) ||
          (row.record.source && row.record.source.toLowerCase().includes(q))
        );
      }
      return true;
    });
  };

  const editorRows = getEditorRows();

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#121417]">
      <AtmosphericSubHero
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="Architectural compliance and operational controls"
        kicker="Operations & Regulatory Console"
        title="FUNDI Operations & Fiduciary Console"
        subtitle="Credential verification against BORAQS and NCA registries, statutory price book auditing, and double-entry reconciliation."
        rightSlot={
          <div className="glass-panel-dark rounded-2xl px-4 py-3 text-left sm:text-right min-w-[210px]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-white/55 block">
              Compliance Operator
            </span>
            <span className="font-mono text-xs font-semibold text-white">
              audit@fundi.build
            </span>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Frosted Tab Bar */}
        <div className="glass-panel-light border border-[#E5E7EB] rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto scrollbar-none text-xs">
          {[
            { id: 'verification', label: 'Verification Queue (2)' },
            { id: 'kb_editor', label: `Knowledge Base & Price Book (${indicativeCount} Indicative)` },
            { id: 'disputes', label: 'Disputes Workbench (0 Active)' },
            { id: 'ledger', label: 'Double-Entry Audit Ledger' },
            { id: 'metrics', label: 'System Integrity' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap font-semibold ${
                activeTab === t.id
                  ? 'bg-[#121417] text-white shadow-xs'
                  : 'text-[#4B5563] hover:text-[#121417] hover:bg-[#F7F7F5]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Verification Queue */}
        {activeTab === 'verification' && (
          <RevealSection className="bg-white rounded-3xl shadow-xs border border-[#E5E7EB] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display font-bold text-lg text-[#121417]">
                Pending Professional &amp; Contractor Credentials
              </h2>
              <p className="text-xs text-[#4B5563] mt-0.5">
                Cross-referenced against BORAQS and NCA statutory registration portals.
              </p>
            </div>

            <StaggerGrid className="space-y-3">
              {pendingVerifications.map((item) => {
                const decision = verificationDecisions[item.id];
                return (
                  <StaggerItem key={item.id}>
                    <div className="p-5 rounded-2xl border border-[#E5E7EB] bg-[#F7F7F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#121417]">{item.name}</span>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#121417] text-white font-mono">
                            {item.role}
                          </span>
                        </div>
                        <div className="text-xs text-[#4B5563] flex flex-wrap items-center gap-2">
                          <span>Board: <strong className="text-[#121417]">{item.body}</strong></span>
                          <span>·</span>
                          <span>Reg No: <strong className="font-mono text-[#121417]">{item.regNo}</strong></span>
                          <span>·</span>
                          <span className="font-mono text-[#4B5563]">Submitted: {item.submittedDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 pt-0.5 text-xs text-[#EA580C] font-medium">
                          <FileText className="w-3.5 h-3.5" />
                          <span className="font-mono text-[11px]">{item.docName}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {decision ? (
                          <span
                            className={`text-xs px-3 py-1.5 rounded-lg font-bold uppercase font-mono ${
                              decision === 'approved' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'
                            }`}
                          >
                            {decision}
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDecision(item.id, 'rejected')}
                              className="px-3.5 py-2 border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDecision(item.id, 'approved')}
                              className="px-3.5 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
                            >
                              Approve Credential
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </RevealSection>
        )}

        {/* TAB 2: Knowledge Base & Price Book Editor */}
        {activeTab === 'kb_editor' && (
          <RevealSection className="bg-white rounded-3xl shadow-xs border border-[#E5E7EB] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#EA580C]" />
                  <h2 className="font-display font-bold text-lg text-[#121417]">
                    Knowledge Base, Sector Packs &amp; Price Book Editor
                  </h2>
                </div>
                <p className="text-xs text-[#4B5563] mt-1">
                  Every statutory record, fee benchmark, and material rate requires a cited authority and verification timestamp.
                </p>
              </div>

              <span className="text-xs font-mono px-3 py-1.5 bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA] rounded-xl font-semibold self-start md:self-auto">
                {indicativeCount} Records Require Verification
              </span>
            </div>

            {verifySuccessMsg && (
              <div className="p-3.5 bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl text-xs text-[#166534] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                  <span>{verifySuccessMsg}</span>
                </div>
                <button type="button" onClick={() => setVerifySuccessMsg(null)} className="font-semibold hover:underline cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#4B5563]" />
                <input
                  type="text"
                  placeholder="Search fee, material, statutory document, or agency..."
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-[#E5E7EB] rounded-xl text-xs focus:outline-hidden focus:border-[#EA580C]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {[
                  { id: 'all', label: 'All Sections' },
                  { id: 'checklist', label: 'Documents' },
                  { id: 'fees', label: 'Fees' },
                  { id: 'cement', label: 'Cement' },
                  { id: 'aggregates', label: 'Aggregates' },
                  { id: 'machinery', label: 'Machinery' },
                  { id: 'sectors', label: 'Sectors' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setKbSection(sec.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono transition-colors whitespace-nowrap cursor-pointer ${
                      kbSection === sec.id
                        ? 'bg-[#121417] text-white font-bold'
                        : 'bg-[#F7F7F5] text-[#4B5563] hover:text-[#121417]'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                {(['all', 'indicative', 'verified'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setKbFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase transition-colors cursor-pointer ${
                      kbFilter === f
                        ? 'bg-[#EA580C] text-white font-bold'
                        : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-[#E5E7EB] rounded-2xl overflow-hidden divide-y divide-[#E5E7EB] text-xs">
              {editorRows.length === 0 ? (
                <div className="p-8 text-center text-[#4B5563] font-mono text-xs">
                  No records matching the filter criteria.
                </div>
              ) : (
                editorRows.map((row) => {
                  const isIndicative = row.record.confidence === 'low' || !row.record.lastVerifiedAt;
                  return (
                    <div
                      key={`${row.section}-${row.id}`}
                      className="p-4 hover:bg-[#F7F7F5]/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 bg-[#F7F7F5] border border-[#E5E7EB] font-mono text-[10px] rounded text-[#4B5563]">
                            {row.category}
                          </span>
                          <span className="font-bold text-sm text-[#121417]">{row.title}</span>
                        </div>

                        <div className="text-[11px] text-[#4B5563]">
                          Specification: <span className="font-mono font-medium text-[#121417]">{row.rateOrSpec}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#4B5563] pt-0.5">
                          <span>Source: <strong className="text-[#121417]">{row.record.source}</strong></span>
                          <span>·</span>
                          <span>Verify at: <strong className="text-[#EA580C]">{row.record.verifyAt}</strong></span>
                          <span>·</span>
                          <span>
                            Last verified:{' '}
                            {row.record.lastVerifiedAt ? (
                              row.record.lastVerifiedAt
                            ) : (
                              <span className="text-[#EA580C] font-bold">Unverified</span>
                            )}
                          </span>
                          {row.record.verifiedBy && (
                            <>
                              <span>·</span>
                              <span className="text-[#16A34A]">Auditor: {row.record.verifiedBy}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                        <IndicativeBadge record={row.record} size="xs" />

                        {isIndicative && (
                          <button
                            type="button"
                            onClick={() => handleVerifyKbRecord(row.section, row.id, row.title)}
                            className="px-3 py-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-[11px] rounded-lg transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
                            title="Promote record to high confidence and timestamp verification"
                          >
                            <Check className="w-3 h-3" />
                            <span>Verify Record</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="text-right text-[11px] font-mono text-[#4B5563]">
              Showing {editorRows.length} catalog and regulatory entries
            </div>
          </RevealSection>
        )}

        {/* TAB 3: Disputes */}
        {activeTab === 'disputes' && (
          <RevealSection className="bg-white rounded-3xl shadow-xs border border-[#E5E7EB] p-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
            <h2 className="font-display font-bold text-lg text-[#121417]">
              Zero Active Disputes Escalated
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] max-w-md mx-auto">
              All milestones executed across active sites have been verified and signed off cleanly between property owners and contractors.
            </p>
          </RevealSection>
        )}

        {/* TAB 4: Double-Entry Ledger */}
        {activeTab === 'ledger' && (
          <RevealSection className="bg-white rounded-3xl shadow-xs border border-[#E5E7EB] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display font-bold text-lg text-[#121417]">
                Double-Entry Payment Reconciliation Ledger
              </h2>
              <p className="text-xs text-[#4B5563] font-mono mt-0.5">
                Direct Bank RTGS &amp; M-Pesa B2B Settlement Audit Trail
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F7F7F5] font-mono text-[#4B5563]">
                    <th className="py-3 px-4">Journal Ref</th>
                    <th className="py-3 px-4">Debit Rail</th>
                    <th className="py-3 px-4">Beneficiary Settlement</th>
                    <th className="py-3 px-4 text-right">Amount (KES)</th>
                    <th className="py-3 px-4">Audit Digest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] font-mono tabular-nums">
                  <tr className="hover:bg-[#F7F7F5]">
                    <td className="py-3 px-4 font-semibold text-[#121417]">TXN-DEP-KAREN-01</td>
                    <td className="py-3 px-4 text-[#EA580C]">Owner Wire Settlement</td>
                    <td className="py-3 px-4 text-[#16A34A]">Phase M3 Milestone Allocation</td>
                    <td className="py-3 px-4 text-right font-bold text-[#121417]">8,200,000.00</td>
                    <td className="py-3 px-4 text-[11px] text-[#4B5563]">e3b0c44298fc1c14...</td>
                  </tr>
                  <tr className="hover:bg-[#F7F7F5]">
                    <td className="py-3 px-4 font-semibold text-[#121417]">REL-MS2-KAREN</td>
                    <td className="py-3 px-4 text-[#16A34A]">Stage Inspection Sign-off</td>
                    <td className="py-3 px-4 text-[#121417]">Apex Build Stanbic A/C</td>
                    <td className="py-3 px-4 text-right font-bold text-[#121417]">8,000,000.00</td>
                    <td className="py-3 px-4 text-[11px] text-[#4B5563]">9b71d224bd62f378...</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </RevealSection>
        )}

        {/* TAB 5: System Integrity */}
        {activeTab === 'metrics' && (
          <RevealSection className="bg-white rounded-3xl shadow-xs border border-[#E5E7EB] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#EA580C]" />
              <h2 className="font-display font-bold text-lg text-[#121417]">
                Platform Verification &amp; Data Integrity Controls
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-[#F7F7F5] rounded-2xl border border-[#E5E7EB]">
                <span className="text-[#4B5563] block mb-1">KYC &amp; BORAQS Verification</span>
                <span className="font-display font-bold text-[#16A34A] text-lg">Enforced</span>
              </div>
              <div className="p-4 bg-[#F7F7F5] rounded-2xl border border-[#E5E7EB]">
                <span className="text-[#4B5563] block mb-1">Currency &amp; Minor Units</span>
                <span className="font-display font-bold text-[#121417] text-lg font-mono">KES Integer Minor</span>
              </div>
              <div className="p-4 bg-[#F7F7F5] rounded-2xl border border-[#E5E7EB]">
                <span className="text-[#4B5563] block mb-1">Audit Trail Checks</span>
                <span className="font-display font-bold text-[#16A34A] text-lg">Balanced</span>
              </div>
            </div>
          </RevealSection>
        )}
      </div>
    </div>
  );
};
