import React, { useState } from 'react';
import { Project, UserRole } from '../../types';
import { api } from '../../lib/api';
import { aiClient } from '../../lib/ai';
import confetti from 'canvas-confetti';
import {
  CreditCard,
  ShieldCheck,
  Unlock,
  Lock,
  AlertTriangle,
  CheckCircle2,
  FileText,
} from 'lucide-react';

interface EscrowVaultProps {
  project: Project;
  currency: 'KES' | 'USD';
  currentUserRole: UserRole;
  onProjectUpdated: () => void;
}

export const EscrowVault: React.FC<EscrowVaultProps> = ({
  project,
  currency,
  onProjectUpdated,
}) => {
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    project.milestones[2]?.id || project.milestones[0]?.id
  );
  const [paystackModalOpen, setPaystackModalOpen] = useState(false);
  const [payerEmail, setPayerEmail] = useState('owner@example.com');
  const [payChannel, setPayChannel] = useState<'mpesa_or_card' | 'mpesa'>('mpesa_or_card');
  const [fundingLoading, setFundingLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [expertName, setExpertName] = useState('Eng. Kelvin Ochieng, PE');
  const [expertReg, setExpertReg] = useState('EBK M.2891');
  const [inspectionNotes, setInspectionNotes] = useState(
    'Concrete compression batch verified and rebar spacing inspected on site.'
  );
  const [verifyingLoading, setVerifyingLoading] = useState(false);

  const selectedMilestone =
    project.milestones.find((m) => m.id === selectedMilestoneId) || project.milestones[0];

  const handleVerifyAsExpert = async () => {
    setVerifyingLoading(true);
    setErrorMessage(null);
    try {
      await api.verifyMilestoneByExpert(
        project.id,
        selectedMilestone.id,
        expertName,
        expertReg,
        inspectionNotes
      );
      setActionMessage(`Stage inspection signed by ${expertName} (${expertReg}).`);
      setVerifyModalOpen(false);
      onProjectUpdated();
    } catch (e: unknown) {
      setErrorMessage(e instanceof Error ? e.message : 'Verification failed.');
    } finally {
      setVerifyingLoading(false);
    }
  };

  const handlePaystackCheckout = async () => {
    setFundingLoading(true);
    setErrorMessage(null);
    try {
      const init = await aiClient.initializePaystack({
        email: payerEmail.trim(),
        amountMinor: selectedMilestone.amountMinor,
        currency: 'KES',
        channel: payChannel,
        purpose: `stage_${selectedMilestone.phaseOrder}`,
        metadata: {
          projectId: project.id,
          milestoneId: selectedMilestone.id,
        },
      });
      await aiClient.verifyPaystack(init.reference);
      const res = await api.fundMilestoneViaMpesa(
        project.id,
        selectedMilestone.id,
        init.reference
      );
      setActionMessage(
        `${res.message}${init.mode === 'sandbox_preview' ? ' (Paystack Test Mode)' : ''}`
      );
      setPaystackModalOpen(false);
      onProjectUpdated();
    } catch (e: unknown) {
      setErrorMessage(
        e instanceof Error ? e.message : 'Could not complete Paystack stage payment.'
      );
    } finally {
      setFundingLoading(false);
    }
  };

  const handleApproveAndRelease = async () => {
    setErrorMessage(null);
    try {
      const res = await api.approveAndReleaseMilestone(project.id, selectedMilestone.id);
      confetti({ particleCount: 55, spread: 55, origin: { y: 0.6 } });
      setActionMessage(res.message);
      onProjectUpdated();
    } catch (e: unknown) {
      setErrorMessage(e instanceof Error ? e.message : 'Unable to release payout.');
    }
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim()) return;
    setErrorMessage(null);
    try {
      await api.raiseDispute(project.id, selectedMilestone.id, disputeReason);
      setDisputeModalOpen(false);
      setActionMessage(
        `Stage placed on hold (${api.formatMoney(selectedMilestone.amountMinor, currency)}) pending review.`
      );
      setDisputeReason('');
      onProjectUpdated();
    } catch (e: unknown) {
      setErrorMessage(e instanceof Error ? e.message : 'Unable to log issue.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Paystack Stage Payments */}
      <div className="bg-[#121417] text-white rounded-2xl p-6 sm:p-8 border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#EA580C] block mb-1.5">
              PAYSTACK STAGE &amp; SPLIT PAYMENTS
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {project.title}
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-2xl">
              Pay for work stage-by-stage through Paystack using M-Pesa, card, or bank transfer. Payouts split automatically after site inspection checks.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <span className="text-[10px] text-[#EA580C] font-semibold uppercase tracking-wider block">
                Staged via Paystack
              </span>
              <span className="font-display font-bold text-lg sm:text-2xl text-white tabular-nums">
                {api.formatMoney(project.escrowHeldMinor, currency)}
              </span>
              <span className="text-[10px] text-gray-400 font-mono block mt-0.5">
                Awaiting payout
              </span>
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/10">
              <span className="text-[10px] text-[#4ADE80] font-semibold uppercase tracking-wider block">
                Paid to Contractors
              </span>
              <span className="font-display font-bold text-lg sm:text-2xl text-white tabular-nums">
                {api.formatMoney(project.escrowReleasedMinor, currency)}
              </span>
              <span className="text-[10px] text-gray-400 font-mono block mt-0.5">
                Settled stages
              </span>
            </div>
          </div>
        </div>

        {actionMessage && (
          <div className="mt-4 p-3 bg-[#16A34A]/20 border border-[#16A34A]/40 rounded-lg text-xs text-white flex items-center justify-between gap-3">
            <span>{actionMessage}</span>
            <button type="button" onClick={() => setActionMessage(null)} className="cursor-pointer">
              ✕
            </button>
          </div>
        )}
        {errorMessage && (
          <div className="mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-lg text-xs text-white flex items-center justify-between gap-3">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage(null)} className="cursor-pointer">
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Stages on Left, Payment & Inspection Actions on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-xl p-5 shadow-xs border border-[#E5E7EB] space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
            <h3 className="font-display font-bold text-sm text-[#121417]">
              Construction Payment Stages
            </h3>
            <span className="text-xs text-[#6B7280] font-mono">
              {project.milestones.length} Stages
            </span>
          </div>

          <div className="space-y-2.5">
            {project.milestones.map((m) => {
              const isSelected = selectedMilestone.id === m.id;
              const isReleased = m.state === 'Released';
              const isFunded = m.state === 'Funded';
              const isEvidenceSubmitted = m.state === 'EvidenceSubmitted';
              const isDisputed = m.state === 'Disputed';

              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMilestoneId(m.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#EA580C] bg-[#FFF7ED]/60 shadow-xs'
                      : 'border-[#E5E7EB] hover:bg-[#F7F7F5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isReleased
                            ? 'bg-emerald-100 text-emerald-700'
                            : isFunded || isEvidenceSubmitted
                            ? 'bg-amber-100 text-amber-700'
                            : isDisputed
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-gray-100 text-[#4B5563]'
                        }`}
                      >
                        {isReleased ? (
                          <Unlock className="w-4 h-4" />
                        ) : isDisputed ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-[#121417] truncate">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-[#4B5563] flex flex-wrap items-center gap-2 mt-0.5 tabular-nums">
                          <span className="font-mono font-bold text-[#121417]">
                            {api.formatMoney(m.amountMinor, currency)}
                          </span>
                          <span>·</span>
                          <span>Target: {m.dueDate}</span>
                          <span>·</span>
                          <span>Holdback: {m.retentionPct}%</span>
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-semibold text-[#121417] shrink-0">
                      {m.state}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-5 bg-white rounded-xl p-5 shadow-xs border border-[#E5E7EB] space-y-4">
          <div className="border-b border-[#E5E7EB] pb-3">
            <span className="text-[10px] font-mono uppercase font-bold text-[#EA580C] block">
              SELECTED STAGE
            </span>
            <h4 className="font-display font-bold text-sm text-[#121417] mt-0.5">
              {selectedMilestone.title}
            </h4>
            <div className="text-xl font-display font-bold text-[#121417] mt-1 tabular-nums">
              {api.formatMoney(selectedMilestone.amountMinor, currency)}
            </div>
          </div>

          <p className="text-xs text-[#4B5563] leading-relaxed">{selectedMilestone.description}</p>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#121417] block">Checklist to Release Payout:</span>
            <ul className="space-y-1.5 text-[11px] text-[#4B5563]">
              {selectedMilestone.criteria.map((c, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {selectedMilestone.submittedEvidence && selectedMilestone.submittedEvidence.length > 0 && (
            <div className="p-3 bg-[#F7F7F5] rounded-lg border border-[#E5E7EB] space-y-2">
              <span className="text-xs font-semibold text-[#121417] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Uploaded Site Proof (User-Submitted)</span>
              </span>
              <img
                src={selectedMilestone.submittedEvidence[0].photoUrl}
                alt="Site progress upload"
                className="w-full h-36 object-cover rounded-md border border-[#E5E7EB]"
                referrerPolicy="no-referrer"
              />
              <p className="text-[11px] text-[#4B5563]">
                {selectedMilestone.submittedEvidence[0].description}
              </p>
            </div>
          )}

          {/* Paystack Split Summary */}
          <div className="p-3.5 rounded-xl bg-[#121417] text-white space-y-2 text-xs">
            <span className="text-[10px] font-mono text-[#EA580C] uppercase font-bold tracking-wider block">
              PAYSTACK AUTOMATIC SPLIT
            </span>
            <div className="flex justify-between text-gray-300">
              <span>Main Contractor (85%):</span>
              <span className="font-mono text-white tabular-nums">
                {api.formatMoney(Math.round(selectedMilestone.amountMinor * 0.85), currency)}
              </span>
            </div>
            <div className="flex justify-between text-gray-300">
              <span>Site Crew Wages (10%):</span>
              <span className="font-mono text-white tabular-nums">
                {api.formatMoney(Math.round(selectedMilestone.amountMinor * 0.10), currency)}
              </span>
            </div>
            <div className="flex justify-between text-gray-300">
              <span>Snagging Holdback (5%):</span>
              <span className="font-mono text-[#EA580C] tabular-nums">
                {api.formatMoney(Math.round(selectedMilestone.amountMinor * 0.05), currency)}
              </span>
            </div>
          </div>

          <div className="pt-1 space-y-2">
            {(selectedMilestone.state === 'AwaitingFunding' || selectedMilestone.state === 'Draft') && (
              <button
                type="button"
                onClick={() => setPaystackModalOpen(true)}
                className="w-full py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay Stage via Paystack (M-Pesa / Card)</span>
              </button>
            )}

            {(selectedMilestone.state === 'EvidenceSubmitted' || selectedMilestone.state === 'UnderReview') && (
              <div className="space-y-2">
                {!selectedMilestone.verificationAudit && (
                  <button
                    type="button"
                    onClick={() => setVerifyModalOpen(true)}
                    className="w-full py-2 px-3 bg-[#121417] hover:bg-[#1F2937] text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#EA580C]" />
                    <span>Log Engineer / QS Inspection Check</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleApproveAndRelease}
                  className="w-full py-2.5 px-4 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Confirm &amp; Release Paystack Split</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDisputeModalOpen(true)}
                  className="w-full py-2 px-3 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Pause Payout &amp; Flag Issue
                </button>
              </div>
            )}

            {selectedMilestone.state === 'Funded' && (
              <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-900 border border-amber-200">
                Stage funded via Paystack. Waiting for contractor work completion and site evidence.
              </div>
            )}

            {selectedMilestone.state === 'Released' && (
              <div className="p-3 bg-emerald-50 rounded-lg text-xs text-emerald-900 border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span>Stage settled via Paystack to contractor and site crew.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Paystack Checkout Modal */}
      {paystackModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#EA580C]" />
                <h3 className="font-display font-bold text-base text-[#121417]">
                  Paystack Stage Checkout
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaystackModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#4B5563]">
              Authorize{' '}
              <strong className="text-[#121417]">
                {api.formatMoney(selectedMilestone.amountMinor, currency)}
              </strong>{' '}
              for <strong>{selectedMilestone.title}</strong> using Paystack (M-Pesa, Debit/Credit Card, or Bank Transfer).
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#121417] mb-1">
                  Receipt Email Address
                </label>
                <input
                  type="email"
                  value={payerEmail}
                  onChange={(e) => setPayerEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full p-2.5 rounded-lg border border-[#E5E7EB] focus:outline-[#EA580C]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#121417] mb-1">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayChannel('mpesa')}
                    className={`py-2 px-3 rounded-lg border font-semibold cursor-pointer ${
                      payChannel === 'mpesa'
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F7F7F5] text-[#121417] border-[#E5E7EB]'
                    }`}
                  >
                    M-Pesa Express
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayChannel('mpesa_or_card')}
                    className={`py-2 px-3 rounded-lg border font-semibold cursor-pointer ${
                      payChannel === 'mpesa_or_card'
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F7F7F5] text-[#121417] border-[#E5E7EB]'
                    }`}
                  >
                    Card / Bank / M-Pesa
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#F7F7F5] rounded-lg text-[11px] text-[#4B5563] space-y-1">
              <p>· Processed directly by Paystack split-payment infrastructure</p>
              <p>· Instant receipt &amp; automated payout schedule on sign-off</p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaystackModalOpen(false)}
                className="flex-1 py-2.5 text-xs font-semibold text-[#4B5563] border border-[#E5E7EB] rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePaystackCheckout}
                disabled={fundingLoading}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg shadow-sm cursor-pointer disabled:opacity-50"
              >
                {fundingLoading ? 'Authorizing...' : 'Pay with Paystack'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flag Issue Modal */}
      {disputeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-bold text-base">Flag Stage Issue</h3>
              </div>
              <button type="button" onClick={() => setDisputeModalOpen(false)} className="cursor-pointer">
                ✕
              </button>
            </div>

            <p className="text-xs text-[#4B5563]">
              Pause payout release for this stage ({api.formatMoney(selectedMilestone.amountMinor, currency)}) while the site supervisor or QS reviews the snag.
            </p>

            <textarea
              rows={3}
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="Describe the issue clearly..."
              className="w-full text-xs p-2.5 rounded-lg border border-[#E5E7EB]"
            />

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDisputeModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-[#4B5563] border border-[#E5E7EB] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRaiseDispute}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
              >
                Pause &amp; Log Issue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspection Check Modal */}
      {verifyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-[#121417]">
                <ShieldCheck className="w-5 h-5 text-[#EA580C]" />
                <h3 className="font-display font-bold text-base">Record Inspection Sign-Off</h3>
              </div>
              <button type="button" onClick={() => setVerifyModalOpen(false)} className="cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#121417] mb-1">Inspector / QS Name</label>
                <input
                  type="text"
                  value={expertName}
                  onChange={(e) => setExpertName(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E5E7EB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121417] mb-1">License / Registration ID</label>
                <input
                  type="text"
                  value={expertReg}
                  onChange={(e) => setExpertReg(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E5E7EB] font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121417] mb-1">Inspection Notes</label>
                <textarea
                  rows={3}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E5E7EB]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVerifyModalOpen(false)}
                className="flex-1 py-2 text-xs font-semibold text-[#4B5563] border border-[#E5E7EB] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleVerifyAsExpert}
                disabled={verifyingLoading}
                className="flex-1 py-2 text-xs font-bold text-white bg-[#121417] hover:bg-[#EA580C] rounded-lg cursor-pointer"
              >
                {verifyingLoading ? 'Saving...' : 'Save Inspection Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
