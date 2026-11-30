/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * BUILDGRID SAFE - Site Safety, Stop-Work Authority & OSHA Compliance
 * Empowers any tradesperson, safety officer, or engineer to immediately halt unsafe work.
 */

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  HardHat,
  CheckCircle2,
  X,
  Clock
} from 'lucide-react';
import { api } from '../lib/api';
import { StopWorkOrder } from '../types';
import { APP_IMAGES } from '../lib/images';
import {
  AtmosphericSubHero,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/ScrollPrimitives';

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
    S1: { label: 'S1 · IMMINENT DANGER', color: 'bg-[#DC2626] text-white', desc: 'Critical risk to human life. Site fully evacuated.' },
    S2: { label: 'S2 · STRUCTURAL HAZARD', color: 'bg-[#EA580C] text-white', desc: 'Major engineering non-compliance. Zone locked.' },
    S3: { label: 'S3 · WORK PRACTICE', color: 'bg-[#D97706] text-white', desc: 'Unsafe scaffolding or trench shoring.' },
    S4: { label: 'S4 · OBSERVATION', color: 'bg-[#121417] text-white', desc: 'Missing PPE or unbarricaded excavation.' },
  };

  const activeCount = orders.filter((o) => o.status === 'ACTIVE_STOP').length;

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#121417]">
      <AtmosphericSubHero
        imageSrc={APP_IMAGES.heroWorkspaceTower}
        imageAlt="Structural safety & active construction site enforcement"
        kicker="DOSHS Cap 514 & OSHA 2007 Authorized"
        title="Universal Stop-Work Authority"
        subtitle="Every worker, subcontractor, engineer, and site visitor holds the absolute legal duty to halt unsafe operations without reprisal."
        rightSlot={
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3">
            <div className="glass-panel-dark rounded-2xl px-4 py-3 text-left sm:text-right min-w-[200px]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-white/55 block">
                Active Zone Holds
              </span>
              <span className="font-display font-bold text-xl text-white tabular-nums">
                {activeCount} Stop Order{activeCount === 1 ? '' : 's'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowIssueModal(true)}
              className="px-5 py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Issue Stop-Work Order</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {/* Frosted Navigation Tabs */}
        <div className="glass-panel-light border border-[#E5E7EB] rounded-2xl p-1.5 inline-flex flex-wrap gap-1">
          {[
            { id: 'orders', label: `Active Stop-Work Orders (${activeCount})` },
            { id: 'ppe', label: 'PPE Matrix & Requirements' },
            { id: 'signage', label: 'Bilingual Site Signage (EN / SW)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#121417] text-white shadow-xs'
                  : 'text-[#4B5563] hover:text-[#121417] hover:bg-[#F7F7F5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <StaggerGrid className="space-y-4">
            {orders.map((order) => {
              const isActive = order.status === 'ACTIVE_STOP';
              const badge = severityBadges[order.severity];

              return (
                <StaggerItem key={order.id}>
                  <div
                    className={`p-6 rounded-2xl border transition-all ${
                      isActive
                        ? 'bg-white border-[#DC2626]/35 shadow-sm'
                        : 'bg-white/70 border-[#E5E7EB] opacity-80'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold ${badge.color}`}>
                          {badge.label}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#121417]">
                          {order.orderNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#4B5563] font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Issued: {new Date(order.issuedAt).toLocaleDateString()}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                            isActive ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    <div className="py-4 space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider font-mono text-[#4B5563]">
                        Hazard / Structural Non-Compliance
                      </div>
                      <p className="text-sm text-[#121417] leading-relaxed">
                        {order.hazardDescription}
                      </p>

                      <div className="pt-1">
                        <span className="text-[11px] font-mono font-semibold text-[#4B5563] uppercase tracking-wider block mb-1.5">
                          Mandatory Corrective Actions
                        </span>
                        <ul className="list-disc pl-5 text-xs sm:text-sm text-[#4B5563] space-y-1">
                          {order.correctiveActionsRequired.map((action, idx) => (
                            <li key={idx}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="text-[#4B5563]">
                        Authority: <strong className="text-[#121417]">{order.issuedBy}</strong>
                      </div>

                      {isActive ? (
                        <button
                          type="button"
                          onClick={() => handleLiftOrder(order.id)}
                          className="px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold rounded-xl transition-colors cursor-pointer text-xs"
                        >
                          Certify Corrective Action &amp; Lift Order
                        </button>
                      ) : (
                        <span className="text-[#16A34A] font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Order Lifted by {order.liftedBy}
                        </span>
                      )}
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}

        {/* PPE Matrix Tab */}
        {activeTab === 'ppe' && (
          <RevealSection className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E7EB] shadow-xs">
            <h2 className="font-display font-bold text-lg text-[#121417] mb-5">
              Mandatory Kenyan Site PPE Matrix (OSHA 2007)
            </h2>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { item: 'Safety Helmet / Hard Hat', spec: 'KEBS KS 06-259 / EN 397 Class C/G', rule: '100% compulsory within site perimeter fence at all times.' },
                { item: 'Steel-Toe Safety Boots', spec: 'S3 Certified, 200J steel toe & puncture midsole', rule: 'Compulsory for all artisans, visitors, and machinery operators.' },
                { item: 'High-Visibility Safety Vest', spec: 'Class 2 reflective fluorescent fabric (Orange/Lime)', rule: 'Compulsory on active sites and heavy machinery zones.' },
                { item: 'Full Body Fall Arrest Harness', spec: 'EN 361 with double shock-absorbing lanyard', rule: 'Mandatory when working at heights exceeding 2.0 metres.' },
                { item: 'Safety Goggles & Eye Shields', spec: 'EN 166 Anti-scratch polycarbonate', rule: 'Mandatory during angle grinding, stone chisel, welding.' },
                { item: 'Heavy-Duty Rigger Gloves', spec: 'Split leather or nitrile cut-resistant level 5', rule: 'Mandatory for steel fixing, stone masonry, timber formwork.' }
              ].map((p, idx) => (
                <StaggerItem key={idx}>
                  <div className="p-5 rounded-2xl bg-[#F7F7F5] border border-[#E5E7EB] space-y-2 h-full">
                    <div className="font-bold text-sm text-[#121417] flex items-center gap-2">
                      <HardHat className="w-4 h-4 text-[#EA580C] shrink-0" />
                      <span>{p.item}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#EA580C] font-semibold">
                      {p.spec}
                    </div>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {p.rule}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </RevealSection>
        )}

        {/* Signage Tab */}
        {activeTab === 'signage' && (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                sw: 'HATARI: USIKANYAGE HAPA BILA KOFIA NGUMU NA VIATU VYA USALAMA',
                en: 'DANGER: HARD HATS & SAFETY BOOTS REQUIRED BEYOND THIS POINT',
                badge: 'S1 · PPE Mandatory Zone',
                accent: 'text-[#DC2626]',
                border: 'border-[#DC2626]/30 bg-white'
              },
              {
                sw: 'ILANI: ENEO LA UJENZI. WATU WASIOHUSIKA HAWAJARUHUSIWA',
                en: 'NOTICE: CONSTRUCTION ZONE. UNAUTHORIZED PERSONS KEEP OUT',
                badge: 'Perimeter Control',
                accent: 'text-[#121417]',
                border: 'border-[#E5E7EB] bg-white'
              },
              {
                sw: 'TAHADHARI: MITAMBO NA MAGARI MAZITO YANAFANYA KAZI',
                en: 'CAUTION: HEAVY PLANT & EXCAVATOR MACHINERY IN OPERATION',
                badge: 'Machinery Zone',
                accent: 'text-[#EA580C]',
                border: 'border-[#EA580C]/30 bg-white'
              },
              {
                sw: 'USALAMA KWANZA: KILA MFANYAKAZI ANA HAKI YA KUSITISHA KAZI ISIYO SALAMA',
                en: 'SAFETY FIRST: EVERY WORKER HAS STOP-WORK AUTHORITY',
                badge: 'OSHA Protection',
                accent: 'text-[#16A34A]',
                border: 'border-[#16A34A]/30 bg-white'
              }
            ].map((sign, idx) => (
              <StaggerItem key={idx}>
                <div className={`p-6 rounded-2xl border ${sign.border} space-y-2.5 h-full shadow-2xs`}>
                  <span className={`font-mono text-[10px] uppercase tracking-wider font-bold ${sign.accent} block`}>
                    {sign.badge}
                  </span>
                  <div className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wide text-[#121417]">
                    {sign.sw}
                  </div>
                  <div className="text-xs font-medium text-[#4B5563]">
                    {sign.en}
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>

      {/* Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E5E7EB] shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowIssueModal(false)}
              className="absolute top-5 right-5 text-[#4B5563] hover:text-[#121417] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleIssueOrder} className="space-y-4">
              <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" /> Issue Formal Stop-Work Order
              </div>
              <h3 className="font-display font-bold text-xl text-[#121417]">
                Halt Unsafe Site Operations
              </h3>
              <p className="text-xs text-[#4B5563]">
                Immediately issues an immutable stop order, notifies project stakeholders, and pauses disbursements in the affected zone.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#121417] mb-1.5">
                  Severity Level
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['S1', 'S2', 'S3', 'S4'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSelectedSeverity(sev)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                        selectedSeverity === sev
                          ? 'border-[#DC2626] bg-[#FEF2F2] font-bold text-[#B91C1C]'
                          : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-[#F7F7F5]'
                      }`}
                    >
                      <div className="font-mono">{severityBadges[sev].label}</div>
                      <div className="text-[10px] text-[#4B5563] line-clamp-1">{severityBadges[sev].desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121417] mb-1.5">
                  Specific Hazard / Structural Non-Compliance Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={hazardDescription}
                  onChange={(e) => setHazardDescription(e.target.value)}
                  placeholder="e.g. Unbraced scaffolding on northern wall, missing toe-boards, or honeycombed concrete columns..."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#E5E7EB] rounded-xl outline-hidden focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121417] mb-1.5">
                  Mandatory Corrective Action Required Before Lifting
                </label>
                <input
                  type="text"
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  placeholder="e.g. Structural engineer re-inspection and cross-bracing installed."
                  className="w-full px-3.5 py-2.5 text-xs border border-[#E5E7EB] rounded-xl outline-hidden focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121417] mb-1.5">
                  Issuing Authority / Professional Title
                </label>
                <input
                  type="text"
                  required
                  value={issuedByName}
                  onChange={(e) => setIssuedByName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs border border-[#E5E7EB] rounded-xl outline-hidden focus:border-[#DC2626]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                Broadcast Stop-Work Order
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
