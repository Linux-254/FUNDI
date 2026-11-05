/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI SAFE - Site Safety, Stop-Work Authority & OSHA Compliance
 * Empowers any tradesperson, safety officer, or engineer to immediately halt unsafe work.
 */

import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck, 
  HardHat, 
  FileText, 
  CheckCircle2, 
  X, 
  Plus, 
  Users, 
  Building2,
  Clock,
  ArrowRight
} from 'lucide-react';
import { api } from '../lib/api';
import { StopWorkOrder, UserRole } from '../types';

export const SafetyCenterPage: React.FC = () => {
  const [orders, setOrders] = useState<StopWorkOrder[]>([]);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<'S1' | 'S2' | 'S3' | 'S4'>('S2');
  const [hazardDescription, setHazardDescription] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [issuedByName, setIssuedByName] = useState('Safety Officer Wanyonyi (DOSHS Cert #812)');
  const [activeTab, setActiveTab] = useState<'orders' | 'ppe' | 'signage'>('orders');

  useEffect(() => {
    api.getStopWorkOrders().then(setOrders);
  }, []);

  const handleIssueOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hazardDescription) return;

    await api.issueStopWorkOrder({
      projectId: 'proj-karen-villa',
      zoneId: 'zone-main-residence',
      issuedBy: issuedByName,
      issuedByRole: 'safety_officer',
      severity: selectedSeverity,
      hazardDescription,
      correctiveActionsRequired: [
        correctiveAction || 'Immediate site rectification and engineer re-inspection.'
      ]
    });

    setShowIssueModal(false);
    setHazardDescription('');
    setCorrectiveAction('');
    api.getStopWorkOrders().then(setOrders);
  };

  const handleLiftOrder = async (orderId: string) => {
    await api.liftStopWorkOrder(orderId, 'Lead Structural Engineer (EBK Sign-off)');
    api.getStopWorkOrders().then(setOrders);
  };

  const severityBadges: Record<string, { label: string; color: string; desc: string }> = {
    S1: { label: 'S1 · IMMINENT DANGER', color: 'bg-[#D64545] text-white', desc: 'Critical risk to human life. Site fully evacuated.' },
    S2: { label: 'S2 · STRUCTURAL HAZARD', color: 'bg-[#FF6B2C] text-white', desc: 'Major engineering non-compliance. Zone locked.' },
    S3: { label: 'S3 · WORK PRACTICE', color: 'bg-[#E8A317] text-white', desc: 'Unsafe scaffolding or trench shoring.' },
    S4: { label: 'S4 · OBSERVATION', color: 'bg-[#1F6FEB] text-white', desc: 'Missing PPE or unbarricaded excavation.' },
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Banner */}
      <div className="bg-[#0B1B2B] text-white rounded-3xl p-6 sm:p-10 border border-[#D64545]/30 shadow-xl relative overflow-hidden mb-8">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D64545]/20 border border-[#D64545]/40 text-[#D64545] font-mono text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldAlert className="w-4 h-4" /> DOSHS Cap 514 & OSHA 2007 Authorized
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-white">
            Universal Stop-Work Authority
          </h1>
          <p className="text-xs sm:text-sm text-[#D9DEE3]/80 mt-2 leading-relaxed">
            Every worker, subcontractor, engineer, and visitor has the absolute right and legal duty to halt operations if a safety or structural risk is observed without fear of reprisal.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => setShowIssueModal(true)}
              className="px-4 py-2 bg-[#D64545] hover:bg-[#b83232] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <AlertTriangle className="w-4 h-4" /> Issue Stop-Work Order (Halts Zone Escrow)
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2B4560]/15 mb-6">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'orders'
              ? 'text-[#D64545] border-b-2 border-[#D64545] font-bold'
              : 'text-[#2B4560] hover:text-[#0B1B2B]'
          }`}
        >
          Active Stop-Work Orders ({orders.filter(o => o.status === 'ACTIVE_STOP').length})
        </button>
        <button
          onClick={() => setActiveTab('ppe')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'ppe'
              ? 'text-[#D64545] border-b-2 border-[#D64545] font-bold'
              : 'text-[#2B4560] hover:text-[#0B1B2B]'
          }`}
        >
          PPE Matrix & Requirements
        </button>
        <button
          onClick={() => setActiveTab('signage')}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'signage'
              ? 'text-[#D64545] border-b-2 border-[#D64545] font-bold'
              : 'text-[#2B4560] hover:text-[#0B1B2B]'
          }`}
        >
          Bilingual Site Signage (EN / SW)
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => {
            const isActive = order.status === 'ACTIVE_STOP';
            const badge = severityBadges[order.severity];

            return (
              <div
                key={order.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isActive 
                    ? 'bg-white border-[#D64545]/40 shadow-sm' 
                    : 'bg-[#F4F1EA]/60 border-[#2B4560]/10 opacity-75'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2B4560]/10">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold ${badge.color}`}>
                      {badge.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#0B1B2B]">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#2B4560]/70 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Issued: {new Date(order.issuedAt).toLocaleDateString()}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isActive ? 'bg-[#D64545]/15 text-[#D64545]' : 'bg-[#1E9E6A]/15 text-[#1E9E6A]'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="py-3 space-y-2">
                  <div className="text-xs font-bold text-[#0B1B2B]">
                    Hazard / Non-Compliance:
                  </div>
                  <p className="text-xs text-[#2B4560] leading-relaxed">
                    {order.hazardDescription}
                  </p>

                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-[#2B4560]/80 uppercase tracking-wider block mb-1">
                      Mandatory Corrective Action:
                    </span>
                    <ul className="list-disc pl-5 text-xs text-[#2B4560] space-y-1">
                      {order.correctiveActionsRequired.map((action, idx) => (
                        <li key={idx}>{action}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2B4560]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="text-[#2B4560]/70">
                    Authority: <strong className="text-[#0B1B2B]">{order.issuedBy}</strong>
                  </div>

                  {isActive ? (
                    <button
                      onClick={() => handleLiftOrder(order.id)}
                      className="px-3.5 py-1.5 bg-[#1E9E6A] hover:bg-[#168156] text-white font-bold rounded-lg transition-colors cursor-pointer text-xs"
                    >
                      Certify Corrective Action & Lift Order
                    </button>
                  ) : (
                    <span className="text-[#1E9E6A] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Order Lifted by {order.liftedBy}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PPE Matrix Tab */}
      {activeTab === 'ppe' && (
        <div className="bg-white rounded-2xl p-6 border border-[#2B4560]/15 shadow-xs">
          <h3 className="font-display font-bold text-base text-[#0B1B2B] mb-4">
            Mandatory Kenyan Site PPE Matrix (OSHA 2007)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { item: 'Safety Helmet / Hard Hat', spec: 'KEBS KS 06-259 / EN 397 Class C/G', rule: '100% compulsory within site perimeter fence at all times.' },
              { item: 'Steel-Toe Safety Boots', spec: 'S3 Certified, 200J steel toe & puncture midsole', rule: 'Compulsory for all artisans, visitors, and machinery operators.' },
              { item: 'High-Visibility Safety Vest', spec: 'Class 2 reflective fluorescent fabric (Orange/Lime)', rule: 'Compulsory on active sites and heavy machinery zones.' },
              { item: 'Full Body Fall Arrest Harness', spec: 'EN 361 with double shock-absorbing lanyard', rule: 'Mandatory when working at heights exceeding 2.0 metres.' },
              { item: 'Safety Goggles & Eye Shields', spec: 'EN 166 Anti-scratch polycarbonate', rule: 'Mandatory during angle grinding, stone chisel, welding.' },
              { item: 'Heavy-Duty Rigger Gloves', spec: 'Split leather or nitrile cut-resistant level 5', rule: 'Mandatory for steel fixing, stone masonry, timber formwork.' }
            ].map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F4F1EA] border border-[#2B4560]/10 space-y-1.5">
                <div className="font-bold text-xs text-[#0B1B2B] flex items-center gap-2">
                  <HardHat className="w-4 h-4 text-[#1F6FEB]" />
                  {p.item}
                </div>
                <div className="text-[11px] font-mono text-[#C8A24A]">
                  {p.spec}
                </div>
                <p className="text-xs text-[#2B4560]/80">
                  {p.rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Signage Tab */}
      {activeTab === 'signage' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              sw: 'HATARI: USIKANYAGE HAPA BILA KOFIA NGUMU NA VIATU VYA USALAMA',
              en: 'DANGER: HARD HATS & SAFETY BOOTS REQUIRED BEYOND THIS POINT',
              color: 'border-[#D64545] bg-[#D64545]/10 text-[#D64545]'
            },
            {
              sw: 'ILANI: ENEO LA UJENZI. WATU WASIOHUSIKA HAWAJARUHUSIWA',
              en: 'NOTICE: CONSTRUCTION ZONE. UNAUTHORIZED PERSONS KEEP OUT',
              color: 'border-[#1F6FEB] bg-[#1F6FEB]/10 text-[#1F6FEB]'
            },
            {
              sw: 'TAHADHARI: MITAMBO NA MAGARI MAZITO YANAFANYA KAZI',
              en: 'CAUTION: HEAVY PLANT & EXCAVATOR MACHINERY IN OPERATION',
              color: 'border-[#FF6B2C] bg-[#FF6B2C]/10 text-[#FF6B2C]'
            },
            {
              sw: 'USALAMA KWANZA: KILA MFANYAKAZI ANA HAKI YA KUSITISHA KAZI ISIYO SALAMA',
              en: 'SAFETY FIRST: EVERY WORKER HAS STOP-WORK AUTHORITY',
              color: 'border-[#1E9E6A] bg-[#1E9E6A]/10 text-[#1E9E6A]'
            }
          ].map((sign, idx) => (
            <div key={idx} className={`p-5 rounded-2xl border-2 ${sign.color} space-y-2`}>
              <div className="text-xs font-mono font-bold uppercase tracking-wider">
                {sign.sw}
              </div>
              <div className="text-xs font-semibold text-[#0B1B2B]">
                {sign.en}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#D64545]/30 shadow-2xl relative">
            <button
              onClick={() => setShowIssueModal(false)}
              className="absolute top-4 right-4 text-[#2B4560]/60 hover:text-[#0B1B2B]"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleIssueOrder} className="space-y-4">
              <div className="flex items-center gap-2 text-[#D64545] font-mono text-xs font-bold uppercase">
                <AlertTriangle className="w-4 h-4" /> Issue Formal Stop-Work Order
              </div>
              <h3 className="font-display font-bold text-lg text-[#0B1B2B]">
                Halt Unsafe Site Operations
              </h3>
              <p className="text-xs text-[#2B4560]/70">
                Immediately issues an immutable stop order, notifies project stakeholders, and pauses the affected zone's escrow disbursements.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                  Severity Level
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['S1', 'S2', 'S3', 'S4'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSelectedSeverity(sev)}
                      className={`p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        selectedSeverity === sev
                          ? 'border-[#D64545] bg-[#D64545]/10 font-bold text-[#D64545]'
                          : 'border-[#2B4560]/15 bg-white text-[#2B4560]'
                      }`}
                    >
                      <div className="font-mono">{severityBadges[sev].label}</div>
                      <div className="text-[10px] text-[#2B4560]/70 line-clamp-1">{severityBadges[sev].desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                  Specific Hazard / Structural Non-Compliance Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={hazardDescription}
                  onChange={(e) => setHazardDescription(e.target.value)}
                  placeholder="e.g. Unbraced scaffolding on northern wall, missing toe-boards, or honeycombed concrete columns..."
                  className="w-full px-3 py-2 text-xs border border-[#2B4560]/20 rounded-lg outline-hidden focus:border-[#D64545]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                  Mandatory Corrective Action Required Before Lifting
                </label>
                <input
                  type="text"
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  placeholder="e.g. Structural engineer re-inspection and cross-bracing installed."
                  className="w-full px-3 py-2 text-xs border border-[#2B4560]/20 rounded-lg outline-hidden focus:border-[#D64545]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1B2B] mb-1">
                  Issuing Authority / Professional Title
                </label>
                <input
                  type="text"
                  required
                  value={issuedByName}
                  onChange={(e) => setIssuedByName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#2B4560]/20 rounded-lg outline-hidden focus:border-[#D64545]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#D64545] hover:bg-[#b83232] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                Broadcast Stop-Work Order (Freeze Escrow Milestone)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
