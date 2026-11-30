import React, { useState } from 'react';
import { Project, SiteLogEntry, AttendanceRecord, UserRole } from '../../types';
import { api } from '../../lib/api';
import { APP_IMAGES } from '../../lib/images';
import confetti from 'canvas-confetti';
import {
  Camera,
  MapPin,
  Smartphone,
  CheckCircle2,
  UserCheck,
  Sun,
  Info,
} from 'lucide-react';

interface SiteLogAttendanceProps {
  project: Project;
  currency: 'KES' | 'USD';
  currentUserRole: UserRole;
  onProjectUpdated: () => void;
}

export const SiteLogAttendance: React.FC<SiteLogAttendanceProps> = ({
  project,
  currency,
  onProjectUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'photos' | 'attendance'>('photos');
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [siteLogs, setSiteLogs] = useState<SiteLogEntry[]>([]);
  const [newLogModal, setNewLogModal] = useState(false);
  const [newLogNotes, setNewLogNotes] = useState('');
  const [newLogWorkers, setNewLogWorkers] = useState(12);
  const [payoutMessage, setPayoutMessage] = useState<string | null>(null);

  React.useEffect(() => {
    api.getAttendance(project.id).then(setAttendanceList);
    api.getSiteLogs(project.id).then(setSiteLogs);
  }, [project.id]);

  const handlePayWorker = async (workerId: string, workerName: string, rateMinor: number) => {
    try {
      await api.markAttendancePayout(workerId);
      confetti({ particleCount: 40, spread: 50 });
      setPayoutMessage(
        `Paystack wage payout of ${api.formatMoney(rateMinor, currency)} recorded for ${workerName}.`
      );
      api.getAttendance(project.id).then(setAttendanceList);
    } catch (e: unknown) {
      setPayoutMessage(e instanceof Error ? e.message : 'Unable to record wage payout.');
    }
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogNotes.trim()) return;

    try {
      await api.addSiteLog(project.id, {
        projectId: project.id,
        date: new Date().toISOString().split('T')[0],
        weather: 'Clear & Sunny',
        notes: newLogNotes,
        authorName: 'Site Supervisor',
        role: 'Contractor Site Rep',
        workersPresentCount: newLogWorkers,
        photos: [
          {
            id: `p-${Date.now()}`,
            url: APP_IMAGES.siteInspectionFoundation,
            caption: 'Site progress update uploaded by site team',
            geotag: `${project.ward}, ${project.county}`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ],
      });
      setNewLogModal(false);
      setNewLogNotes('');
      api.getSiteLogs(project.id).then(setSiteLogs);
      onProjectUpdated();
    } catch (e: unknown) {
      setPayoutMessage(e instanceof Error ? e.message : 'Unable to save site log entry.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Platform Non-Liability Notice for Site Photos */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold block">Progress Photos Disclaimer (Non-Liability)</strong>
          <span>
            Photos and daily site notes below are uploaded by the contractor or project team to document visual progress. BuildGrid records these timestamps for transparency and does not independently inspect or guarantee structural safety from photos.
          </span>
        </div>
      </div>

      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-[#E5E7EB]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#EA580C]">
              SITE PROGRESS &amp; CREW ATTENDANCE
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#121417] mt-0.5">
              Site Photo Updates &amp; Daily Crew Roll
            </h3>
            <p className="text-xs text-[#4B5563] mt-0.5">
              Keep owners updated with visual site progress and daily attendance records.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNewLogModal(true)}
            className="py-2.5 px-4 bg-[#121417] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Camera className="w-4 h-4 text-[#EA580C]" />
            <span>Add Site Photo Update</span>
          </button>
        </div>

        {payoutMessage && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>{payoutMessage}</span>
            </div>
            <button type="button" onClick={() => setPayoutMessage(null)} className="cursor-pointer">
              ✕
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab('photos')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-[#121417] text-white'
                : 'text-[#4B5563] hover:bg-[#F7F7F5]'
            }`}
          >
            Site Photo Updates ({siteLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-[#121417] text-white'
                : 'text-[#4B5563] hover:bg-[#F7F7F5]'
            }`}
          >
            Crew Attendance &amp; Wages ({attendanceList.length})
          </button>
        </div>
      </div>

      {activeTab === 'photos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {siteLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-xl border border-[#E5E7EB] bg-white shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-[#4B5563]">
                <span className="font-mono font-bold text-[#121417]">{log.date}</span>
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{log.weather}</span>
                </span>
              </div>

              <p className="text-xs text-[#121417] leading-relaxed">{log.notes}</p>

              {log.photos && log.photos.length > 0 && (
                <div className="space-y-1.5">
                  <img
                    src={log.photos[0].url}
                    alt="Site progress documentation"
                    className="w-full h-44 object-cover rounded-lg border border-[#E5E7EB]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-[10px] text-[#6B7280] font-mono flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#EA580C]" />
                      <span>{log.photos[0].geotag}</span>
                    </span>
                    <span>{log.photos[0].timestamp}</span>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#6B7280]">
                <span>Posted by: {log.authorName}</span>
                <span className="font-mono">{log.workersPresentCount} crew on site</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="bg-white rounded-xl shadow-xs border border-[#E5E7EB] overflow-hidden">
          <div className="p-4 bg-[#F7F7F5] border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-display font-bold text-[#121417] block">
                Daily Crew Roll (Private Numbers Masked)
              </span>
              <span className="text-[11px] text-[#4B5563]">
                Lead: Peter Maina · Phone numbers remain masked on public views
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#121417] font-bold tabular-nums">
              Total Day Roll: {api.formatMoney(attendanceList.reduce((s, a) => s + a.dailyRateMinor, 0), currency)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-white text-[#6B7280] font-mono text-[11px]">
                  <th className="py-2.5 px-4 font-semibold">Worker</th>
                  <th className="py-2.5 px-4 font-semibold">Trade</th>
                  <th className="py-2.5 px-4 font-semibold">Check-In</th>
                  <th className="py-2.5 px-4 font-semibold">Day Rate</th>
                  <th className="py-2.5 px-4 font-semibold">Payout Ref</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] font-mono">
                {attendanceList.map((worker) => {
                  const isPaid = worker.payoutStatus === 'Paid_MPesa';
                  return (
                    <tr key={worker.id} className="hover:bg-[#F7F7F5]">
                      <td className="py-3 px-4 font-sans font-medium text-[#121417]">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span>{worker.workerName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#4B5563] font-sans">{worker.trade}</td>
                      <td className="py-3 px-4 text-[#4B5563]">{worker.checkedInAt}</td>
                      <td className="py-3 px-4 font-bold text-[#121417] tabular-nums">
                        {api.formatMoney(worker.dailyRateMinor, currency)}
                      </td>
                      <td className="py-3 px-4 text-[#6B7280] text-[11px]">{worker.mpesaPhoneMasked}</td>
                      <td className="py-3 px-4 text-right">
                        {isPaid ? (
                          <span className="text-[11px] text-[#16A34A] font-bold">Paid via Paystack</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePayWorker(worker.workerId, worker.workerName, worker.dailyRateMinor)}
                            className="py-1.5 px-2.5 bg-[#16A34A] hover:bg-emerald-700 text-white text-[11px] font-bold rounded transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <Smartphone className="w-3 h-3" />
                            <span>Pay Wage</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {newLogModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#EA580C]" />
                <h3 className="font-display font-bold text-base text-[#121417]">
                  Post Site Progress Update
                </h3>
              </div>
              <button type="button" onClick={() => setNewLogModal(false)} className="cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLog} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#121417] mb-1">
                  Work Completed Today
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe completed work or material deliveries..."
                  value={newLogNotes}
                  onChange={(e) => setNewLogNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#E5E7EB]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#121417] mb-1">
                  Workers on Site
                </label>
                <input
                  type="number"
                  min="1"
                  value={newLogWorkers}
                  onChange={(e) => setNewLogWorkers(Number(e.target.value))}
                  className="w-full p-2 rounded-lg border border-[#E5E7EB] font-mono"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900">
                Note: Uploaded progress photos serve as site documentation and do not replace licensed structural sign-offs.
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewLogModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-[#4B5563] border border-[#E5E7EB] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-[#121417] hover:bg-[#EA580C] rounded-lg cursor-pointer"
                >
                  Post Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
