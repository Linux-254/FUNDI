import React, { useState } from 'react';
import { Project } from '../../types';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers, 
  ShieldCheck, 
  ChevronRight,
  TrendingUp,
  Filter
} from 'lucide-react';
import { api } from '../../lib/api';

interface ProjectGanttChartProps {
  project?: Project | null;
  currency?: 'KES' | 'USD';
  className?: string;
}

interface MilestoneTask {
  id: string;
  name: string;
  phase: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  progressPct: number;
  status: 'Completed' | 'In Progress' | 'Scheduled' | 'Delayed';
  assignedTeam: string;
  budgetKes: number;
}

export const ProjectGanttChart: React.FC<ProjectGanttChartProps> = ({
  project,
  currency = 'KES',
  className = ''
}) => {
  const [filterPhase, setFilterPhase] = useState<string>('all');
  const [selectedTask, setSelectedTask] = useState<MilestoneTask | null>(null);

  // Default tasks for Karen Eco-Villa or project milestones
  const tasks: MilestoneTask[] = [
    {
      id: 'task-1',
      name: 'Site Survey, Topography & Soil Testing',
      phase: 'Pre-Construction',
      startDate: '10 Jan 2026',
      endDate: '25 Jan 2026',
      durationDays: 15,
      progressPct: 100,
      status: 'Completed',
      assignedTeam: 'BORAQS Surveyors & Geo-Lab Ltd',
      budgetKes: 250000
    },
    {
      id: 'task-2',
      name: 'NCA Approvals, County Permits & NEMA EIA',
      phase: 'Pre-Construction',
      startDate: '26 Jan 2026',
      endDate: '28 Feb 2026',
      durationDays: 34,
      progressPct: 100,
      status: 'Completed',
      assignedTeam: 'Lead Architect & Legal Liaison',
      budgetKes: 450000
    },
    {
      id: 'task-3',
      name: 'Excavation & Bedrock Substructure (Pad Footings)',
      phase: 'Substructure',
      startDate: '01 Mar 2026',
      endDate: '30 Mar 2026',
      durationDays: 30,
      progressPct: 100,
      status: 'Completed',
      assignedTeam: 'Apex Build Contractors (NCA 4)',
      budgetKes: 3800000
    },
    {
      id: 'task-4',
      name: 'Ground Floor Columns, Plinth Beam & DPC Membrane',
      phase: 'Substructure',
      startDate: '31 Mar 2026',
      endDate: '25 Apr 2026',
      durationDays: 25,
      progressPct: 85,
      status: 'In Progress',
      assignedTeam: 'Fundi Masonry & Steel Fixers',
      budgetKes: 4200000
    },
    {
      id: 'task-5',
      name: 'Suspended First Floor Slab & Formwork Pour',
      phase: 'Superstructure',
      startDate: '26 Apr 2026',
      endDate: '30 May 2026',
      durationDays: 35,
      progressPct: 20,
      status: 'In Progress',
      assignedTeam: 'Apex Build & Resident Engineer',
      budgetKes: 6500000
    },
    {
      id: 'task-6',
      name: 'Wall Walling, Masonry Ashlar & Lintel Ring Beams',
      phase: 'Superstructure',
      startDate: '01 Jun 2026',
      endDate: '10 Jul 2026',
      durationDays: 40,
      progressPct: 0,
      status: 'Scheduled',
      assignedTeam: 'Master Stonemasons',
      budgetKes: 5100000
    },
    {
      id: 'task-7',
      name: 'Roof Truss Framing & IT5 Box Profile Roofing',
      phase: 'Roofing',
      startDate: '11 Jul 2026',
      endDate: '10 Aug 2026',
      durationDays: 30,
      progressPct: 0,
      status: 'Scheduled',
      assignedTeam: 'Steel Fabrication Guild',
      budgetKes: 4800000
    },
    {
      id: 'task-8',
      name: 'MEP Electrical Conduits & Plumbing Rough-In',
      phase: 'MEP & Services',
      startDate: '11 Aug 2026',
      endDate: '10 Sep 2026',
      durationDays: 30,
      progressPct: 0,
      status: 'Scheduled',
      assignedTeam: 'EPRA Certified Electricians',
      budgetKes: 3900000
    },
    {
      id: 'task-9',
      name: 'Turnkey Finishes, Italian Marble & Solar PV Handover',
      phase: 'Finishes & Handover',
      startDate: '11 Sep 2026',
      endDate: '30 Oct 2026',
      durationDays: 50,
      progressPct: 0,
      status: 'Scheduled',
      assignedTeam: 'Interior Finishes & Solar Integrators',
      budgetKes: 7500000
    }
  ];

  const filteredTasks = filterPhase === 'all' 
    ? tasks 
    : tasks.filter(t => t.phase.toLowerCase().includes(filterPhase.toLowerCase()));

  return (
    <div className={`bg-white rounded-3xl p-6 sm:p-8 border border-[#2B4560]/15 shadow-sm space-y-6 ${className}`}>
      
      {/* Header & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#2B4560]/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1F6FEB]/10 text-[#1F6FEB] text-xs font-mono font-bold mb-2">
            <Calendar className="w-3.5 h-3.5 text-[#C8A24A]" />
            <span>DYNAMIC GANTT TIMELINE & COMPLETION TRAJECTORY</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1B2B]">
            Construction Milestone Schedule & Critical Path
          </h2>
          <p className="text-xs sm:text-sm text-[#2B4560]/75 mt-1">
            Real-time tracking of construction phases, task dependencies, estimated completion dates, and team assignments.
          </p>
        </div>

        {/* Phase Filter Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {['all', 'Pre-Construction', 'Substructure', 'Superstructure', 'Roofing', 'MEP & Services', 'Finishes & Handover'].map(phase => (
            <button
              key={phase}
              onClick={() => setFilterPhase(phase)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer capitalize ${
                filterPhase === phase
                  ? 'bg-[#0B1B2B] text-white shadow-xs'
                  : 'bg-[#F4F1EA] text-[#2B4560] hover:bg-[#2B4560]/10'
              }`}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Gantt Timeline Visual Representation */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs font-mono font-bold text-[#2B4560]/60 pb-2 border-b border-[#2B4560]/10 px-3">
          <div className="md:col-span-5">Milestone Task & Assigned Team</div>
          <div className="md:col-span-2">Schedule Window</div>
          <div className="md:col-span-1 text-center">Duration</div>
          <div className="md:col-span-1 text-center">Status</div>
          <div className="md:col-span-3 text-right">Progress & Timeline Bar</div>
        </div>

        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'Completed';
            const isInProgress = task.status === 'In Progress';
            const isDelayed = task.status === 'Delayed';

            return (
              <div 
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${
                  selectedTask?.id === task.id
                    ? 'bg-[#1F6FEB]/5 border-[#1F6FEB] shadow-sm'
                    : 'bg-[#F4F1EA]/40 border-[#2B4560]/10 hover:bg-white hover:border-[#2B4560]/30'
                }`}
              >
                {/* Task Name & Team */}
                <div className="md:col-span-5 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-white text-[#1F6FEB] font-bold border border-[#2B4560]/10">
                      {task.phase}
                    </span>
                    <span className="text-[10px] font-mono text-[#2B4560]/60">
                      {api.formatMoney(task.budgetKes, currency)}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#0B1B2B] truncate">
                    {task.name}
                  </h4>
                  <p className="text-[11px] text-[#2B4560]/70 truncate">
                    Team: {task.assignedTeam}
                  </p>
                </div>

                {/* Dates Window */}
                <div className="md:col-span-2 text-xs font-mono text-[#2B4560]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#C8A24A]" />
                    <span>{task.startDate}</span>
                  </div>
                  <div className="text-[10px] text-[#2B4560]/60 pl-4">
                    → {task.endDate}
                  </div>
                </div>

                {/* Duration */}
                <div className="md:col-span-1 text-center font-mono text-xs font-bold text-[#0B1B2B]">
                  {task.durationDays} Days
                </div>

                {/* Status Badge */}
                <div className="md:col-span-1 text-center">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    isCompleted ? 'bg-[#1E9E6A]/20 text-[#1E9E6A]' :
                    isInProgress ? 'bg-[#1F6FEB]/20 text-[#1F6FEB]' :
                    isDelayed ? 'bg-[#D64545]/20 text-[#D64545]' :
                    'bg-gray-200 text-gray-700'
                  }`}>
                    {isCompleted && <CheckCircle2 className="w-3 h-3" />}
                    {isInProgress && <Clock className="w-3 h-3 animate-spin" />}
                    {isDelayed && <AlertTriangle className="w-3 h-3" />}
                    <span>{task.status}</span>
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="md:col-span-3 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#2B4560]/70">Progress</span>
                    <span className="font-bold text-[#0B1B2B]">{task.progressPct}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        isCompleted ? 'bg-[#1E9E6A]' :
                        isInProgress ? 'bg-[#1F6FEB]' :
                        'bg-gray-400'
                      }`}
                      style={{ width: `${task.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Task Inspection Footer */}
      {selectedTask && (
        <div className="p-4 rounded-2xl bg-[#0B1B2B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#C8A24A] font-bold">
              SELECTED MILESTONE DETAIL · {selectedTask.phase}
            </span>
            <h4 className="font-bold text-sm text-white">{selectedTask.name}</h4>
            <p className="text-xs text-[#D9DEE3]/80">
              Assigned Contractor / Crew: <strong className="text-white">{selectedTask.assignedTeam}</strong> · Window: {selectedTask.startDate} to {selectedTask.endDate} ({selectedTask.durationDays} Days)
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="text-[10px] text-[#D9DEE3]/60 font-mono block">Allocated Budget</span>
              <span className="font-mono font-bold text-sm text-[#C8A24A]">
                {api.formatMoney(selectedTask.budgetKes, currency)}
              </span>
            </div>
            <button
              onClick={() => setSelectedTask(null)}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
