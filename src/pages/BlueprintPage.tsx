import React, { useState } from 'react';
import { RealisticArchitecturalViewer } from '../components/blueprint/RealisticArchitecturalViewer';
import {
  Building2,
  FileText,
  ShieldCheck,
  ArrowRight,
  Upload,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, RevealSection, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

interface BlueprintPageProps {
  currency: 'KES' | 'USD';
}

export const BlueprintPage: React.FC<BlueprintPageProps> = ({ currency }) => {
  const [selectedProjectId, setSelectedProjectId] = useState('proj-karen');
  const [attachedFileName, setAttachedFileName] = useState<string>('');

  const projects = [
    {
      id: 'proj-karen',
      title: 'Karen 4-Bed Residence',
      location: 'Karen, Nairobi County (L.R. 11914/8)',
      engineer: 'Eng. Kelvin Ochieng, PE (EBK M.2891)',
      architect: 'Arch. David Mwangi (BORAQS A/1429)',
      ncaCategory: 'NCA 4 Building Works',
      totalArea: '480 m²',
      revisions: 'Rev C (Approved by County)',
      boqTotal: 18450000,
    },
    {
      id: 'proj-kilifi',
      title: 'Kilifi Eco-Lodge',
      location: 'Bofa Beach, Kilifi County',
      engineer: 'Eng. Fatuma Salim (EBK M.3412)',
      architect: 'Arch. Peter Kamau (BORAQS A/1890)',
      ncaCategory: 'NCA 3 Building Works',
      totalArea: '620 m²',
      revisions: 'Rev B (County Certified)',
      boqTotal: 24800000,
    },
    {
      id: 'proj-westlands',
      title: 'Parklands Office Block',
      location: 'Parklands Road, Westlands, Nairobi',
      engineer: 'Eng. Joshua Kiprono (EBK M.1990)',
      architect: 'Arch. Sharon Otieno (BORAQS A/1204)',
      ncaCategory: 'NCA 2 Commercial Works',
      totalArea: '1,250 m²',
      revisions: 'Rev D (Full Structural & MEP)',
      boqTotal: 49500000,
    },
  ];

  const currentProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const handleSimulatedFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFileName(file.name);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Architectural Drawings & Document Hub"
        title="Stamped Drawings & Specifications"
        subtitle="Real construction relies on licensed BORAQS architects and EBK structural engineers. Upload your county-approved CAD/PDF pack or commission a registered architect directly."
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="Architectural blueprints and structural drawing sheet"
        metrics={[
          {
            label: 'Active Set',
            value: currentProject.totalArea,
            hint: currentProject.title,
          },
          {
            label: 'BoQ Benchmark',
            value: api.formatMoney(currentProject.boqTotal * 100, currency),
            hint: currentProject.ncaCategory,
            accent: 'orange',
          },
        ]}
        actions={
          <>
            <label className="px-4 py-2.5 glass-panel-dark hover:bg-white/15 text-white font-semibold text-xs rounded-lg flex items-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#EA580C]" />
              <span>Attach Stamped PDF / DWG</span>
              <input type="file" accept=".pdf,.dwg,.dxf" className="hidden" onChange={handleSimulatedFileAttach} />
            </label>
            <Link
              to="/marketplace?tab=freelancers"
              className="px-4 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs rounded-lg flex items-center gap-2 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Hire Registered Architect</span>
            </Link>
          </>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {attachedFileName && (
          <RevealSection className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl flex items-center justify-between text-xs text-[#111827]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>
                Attached drawing pack: <strong className="font-mono">{attachedFileName}</strong> — ready to link with your contractor brief.
              </span>
            </div>
            <Link to="/app/projects/new" className="font-semibold text-[#EA580C] hover:underline">
              Use in Project Scope →
            </Link>
          </RevealSection>
        )}

        {/* Sample Project Switcher */}
        <RevealSection className="flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs font-semibold text-[#4B5563]">
            Reference Architect Drawing Example:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 glass-panel-light p-1 rounded-xl">
            {projects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProjectId(proj.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedProjectId === proj.id
                    ? 'bg-[#121417] text-white font-semibold'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {proj.title}
              </button>
            ))}
          </div>
        </RevealSection>

        {/* Sample Drawing Sheet Viewer */}
        <RevealSection>
          <RealisticArchitecturalViewer currency={currency} />
        </RevealSection>

        {/* Project Details Grid */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] space-y-3 h-full">
              <div className="flex items-center gap-2 text-[#EA580C]">
                <Building2 className="w-5 h-5" />
                <h3 className="font-display font-bold text-base text-[#111827]">
                  Project Identification
                </h3>
              </div>
              <div className="text-xs space-y-1.5 font-mono text-[#4B5563]">
                <p><strong className="text-[#111827]">Title:</strong> {currentProject.title}</p>
                <p><strong className="text-[#111827]">Location:</strong> {currentProject.location}</p>
                <p><strong className="text-[#111827]">Floor Area:</strong> {currentProject.totalArea}</p>
                <p><strong className="text-[#111827]">NCA Class:</strong> {currentProject.ncaCategory}</p>
                <p><strong className="text-[#111827]">Revision:</strong> {currentProject.revisions}</p>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] space-y-3 h-full">
              <div className="flex items-center gap-2 text-[#16A34A]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="font-display font-bold text-base text-[#111827]">
                  Stamped Sign-Off Team
                </h3>
              </div>
              <div className="text-xs space-y-1.5 font-mono text-[#4B5563]">
                <p><strong className="text-[#111827]">Architect:</strong> {currentProject.architect}</p>
                <p><strong className="text-[#111827]">Structural Eng:</strong> {currentProject.engineer}</p>
                <p><strong className="text-[#111827]">Drawing Pack:</strong> County Permit &amp; Structural Set</p>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] space-y-3 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#111827]">
                  <FileText className="w-5 h-5 text-[#EA580C]" />
                  <h3 className="font-display font-bold text-base">
                    BoQ Cost Benchmark
                  </h3>
                </div>
                <p className="text-2xl font-display font-bold text-[#111827] tabular-nums">
                  {api.formatMoney(currentProject.boqTotal * 100, currency)}
                </p>
                <p className="text-xs text-[#4B5563]">
                  Total structural and finishes cost from stamped engineer drawings.
                </p>
              </div>
              <Link
                to="/app/projects/new"
                className="w-full py-2.5 px-4 bg-[#121417] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Configure Custom Scope</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </div>
  );
};
