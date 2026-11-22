import React, { useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  Heart,
  MessageSquare,
  ArrowUpRight,
  Maximize2,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero, StaggerGrid, StaggerItem } from '../components/motion/ScrollPrimitives';

interface SitePost {
  id: string;
  projectTitle: string;
  location: string;
  stage: 'Substructure' | 'Superstructure' | 'Roofing' | 'Finishes' | 'MEP';
  timestamp: string;
  weather: string;
  verifier: {
    name: string;
    role: string;
    regNumber: string;
  };
  imageUrl: string;
  caption: string;
  technicalDetails: {
    checkType: string;
    result: string;
  };
  linkedMilestone: {
    id: string;
    title: string;
    amountKes: number;
    status: 'Verified - Ready to Pay' | 'Paid' | 'Under Inspection';
  };
  likes: number;
  commentsCount: number;
}

export const SiteShowcasePage: React.FC<{ currency: 'KES' | 'USD' }> = ({ currency }) => {
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [activeModalImage, setActiveModalImage] = useState<SitePost | null>(null);

  const posts: SitePost[] = [
    {
      id: 'post-1',
      projectTitle: 'Karen Sanctuary Villa (4-Bed)',
      location: 'Karen, Nairobi County',
      stage: 'Superstructure',
      timestamp: 'Today · 11:24 AM EAT',
      weather: '23°C · Clear',
      verifier: {
        name: 'Eng. Kelvin Ochieng, PE',
        role: 'Structural Engineer',
        regNumber: 'EBK M.2891',
      },
      imageUrl: APP_IMAGES.siteInspectionFoundation,
      caption:
        'Suspended first-floor slab rebar check completed prior to concrete pour. High-yield Y12 reinforcement spaced accurately with precast 25mm cover blocks and braced acro-props checked for level.',
      technicalDetails: {
        checkType: 'Pre-Pour Rebar & Shuttering Sign-Off',
        result: 'PASSED · Ready for Concrete Pour',
      },
      linkedMilestone: {
        id: 'ms-frame',
        title: 'Stage 3: Ground Floor Superstructure Frame',
        amountKes: 1420000,
        status: 'Verified - Ready to Pay',
      },
      likes: 42,
      commentsCount: 6,
    },
    {
      id: 'post-2',
      projectTitle: 'Kilifi Coral-Stone Eco-Lodge',
      location: 'Bofa Beach, Kilifi County',
      stage: 'Substructure',
      timestamp: 'Yesterday · 03:15 PM EAT',
      weather: '29°C · Coastal Breeze',
      verifier: {
        name: 'Arch. Peter Kamau',
        role: 'Consulting Architect',
        regNumber: 'BORAQS A/1890',
      },
      imageUrl: APP_IMAGES.projectKarenVilla,
      caption:
        'Dressed stone masonry walling raised on strip footings with 1000-gauge damp proof membrane laid beneath the ground slab and plinth beam cured.',
      technicalDetails: {
        checkType: 'Substructure Plinth & DPC Inspection',
        result: 'PASSED · Moisture Barrier Verified',
      },
      linkedMilestone: {
        id: 'ms-found',
        title: 'Stage 2: Substructure & Foundation Strip',
        amountKes: 890000,
        status: 'Paid',
      },
      likes: 38,
      commentsCount: 4,
    },
    {
      id: 'post-3',
      projectTitle: 'Parklands Commercial Office Block',
      location: 'Westlands, Nairobi',
      stage: 'Superstructure',
      timestamp: '26 Oct 2026 · 10:00 AM EAT',
      weather: '21°C · Overcast',
      verifier: {
        name: 'QS David Ndegwa',
        role: 'Clerk of Works',
        regNumber: 'BORAQS QS/981',
      },
      imageUrl: APP_IMAGES.projectKilimaniApartments,
      caption:
        'Ready-mix concrete batch pour on Level 2 suspended slab. On-site slump check at 75mm and six concrete test cubes sampled for 7-day and 28-day crushing lab verification.',
      technicalDetails: {
        checkType: 'Concrete Slump & Test Cubes',
        result: 'PASSED · 75mm Slump',
      },
      linkedMilestone: {
        id: 'ms-slab',
        title: 'Stage 4: Multi-Storey Suspended Slab Pour',
        amountKes: 1850000,
        status: 'Verified - Ready to Pay',
      },
      likes: 65,
      commentsCount: 9,
    },
    {
      id: 'post-4',
      projectTitle: 'Runda Townhouse Cluster',
      location: 'Runda, Nairobi',
      stage: 'MEP',
      timestamp: '25 Oct 2026 · 04:40 PM EAT',
      weather: '24°C · Sunny',
      verifier: {
        name: 'Eng. Fatuma Salim',
        role: 'Building Services Engineer',
        regNumber: 'EBK M.3412',
      },
      imageUrl: APP_IMAGES.productSiteMixer,
      caption:
        'Concealed PPR hot and cold plumbing lines pressure-tested cleanly for 2 hours prior to internal wall plastering and bathroom screed finishes.',
      technicalDetails: {
        checkType: 'Pipework Pressure Test',
        result: 'PASSED · Zero Pressure Drop',
      },
      linkedMilestone: {
        id: 'ms-mep',
        title: 'Stage 5: Electrical & Plumbing Rough-In',
        amountKes: 950000,
        status: 'Under Inspection',
      },
      likes: 29,
      commentsCount: 2,
    },
  ];

  const filteredPosts =
    selectedStage === 'all'
      ? posts
      : posts.filter((p) => p.stage.toLowerCase() === selectedStage.toLowerCase());

  const toggleLike = (id: string) => {
    setLikedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        kicker="Live Site Photo Logs"
        title="Verified Field Inspections & Stage Sign-Offs"
        subtitle="Timestamped concrete pours, steel rebar inspections, and engineer sign-offs directly linking on-site field proof to milestone payments."
        imageSrc={APP_IMAGES.siteInspectionFoundation}
        imageAlt="Live construction site inspection and foundation verification"
        metrics={[
          { label: 'Active Feeds', value: '4 Live Sites', hint: 'Nairobi & Kilifi' },
          { label: 'Engineer Sign-Off', value: '100% Stamped', hint: 'EBK / BORAQS checks', accent: 'emerald' },
        ]}
        actions={
          <Link
            to="/app/projects/proj-karen-villa"
            className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Open Active Site Workspace
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Stage Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['all', 'Substructure', 'Superstructure', 'MEP', 'Roofing', 'Finishes'].map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setSelectedStage(stage)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedStage === stage
                  ? 'bg-[#121417] text-white shadow-xs'
                  : 'glass-panel-light text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {stage === 'all' ? 'All Inspection Feeds' : stage}
            </button>
          ))}
        </div>

        {/* Feed Grid */}
        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPosts.map((post) => {
            const isLiked = !!likedPosts[post.id];
            return (
              <StaggerItem key={post.id}>
                <article className="bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#121417]/40 transition-all overflow-hidden flex flex-col justify-between h-full">
                  <div>
                    <div className="p-5 flex items-center justify-between gap-3 border-b border-[#E5E7EB]">
                      <div>
                        <div className="font-display font-bold text-sm text-[#111827]">
                          {post.projectTitle}
                        </div>
                        <div className="text-[11px] text-[#6B7280] flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#EA580C]" />
                          <span>{post.location}</span>
                          <span>·</span>
                          <Clock className="w-3 h-3" />
                          <span>{post.timestamp}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-[#111827]">
                        {post.stage}
                      </span>
                    </div>

                    <div
                      onClick={() => setActiveModalImage(post)}
                      className="relative aspect-16/9 w-full bg-[#121417] overflow-hidden cursor-pointer group"
                    >
                      <img
                        src={post.imageUrl}
                        alt={post.caption}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 p-2 glass-nav-obsidian text-white rounded-lg border border-white/15">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 glass-nav-obsidian text-white rounded text-[11px] font-mono border border-white/15">
                        {post.technicalDetails.checkType} · {post.technicalDetails.result}
                      </div>
                    </div>

                    <div className="p-5 space-y-4">
                      <p className="text-xs sm:text-sm text-[#111827] leading-relaxed">
                        {post.caption}
                      </p>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E5E7EB]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          <span className="font-semibold text-[#111827]">{post.verifier.name}</span>
                          <span className="text-[#6B7280] font-mono text-[11px]">
                            ({post.verifier.regNumber})
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[#6B7280]">{post.weather}</span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] flex items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="font-semibold text-[#111827]">{post.linkedMilestone.title}</div>
                          <div className="font-mono text-[#6B7280] mt-0.5 tabular-nums">
                            Stage Amount: {api.formatMoney(post.linkedMilestone.amountKes * 100, currency)}
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-mono font-bold ${
                            post.linkedMilestone.status === 'Paid'
                              ? 'text-[#16A34A]'
                              : 'text-[#EA580C]'
                          }`}
                        >
                          {post.linkedMilestone.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-[#E5E7EB] bg-[#F7F7F5]/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleLike(post.id)}
                        className={`flex items-center gap-1.5 font-semibold cursor-pointer ${
                          isLiked ? 'text-[#EA580C]' : 'text-[#4B5563] hover:text-[#111827]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#EA580C]' : ''}`} />
                        <span>{post.likes + (isLiked ? 1 : 0)}</span>
                      </button>
                      <span className="flex items-center gap-1.5 text-[#4B5563]">
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.commentsCount}</span>
                      </span>
                    </div>

                    <Link
                      to="/app/projects/proj-karen-villa"
                      className="text-xs font-semibold text-[#111827] hover:text-[#EA580C] flex items-center gap-1"
                    >
                      <span>Open Workspace</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>

      {/* Photo Modal */}
      {activeModalImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveModalImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeModalImage.imageUrl}
              alt={activeModalImage.caption}
              className="w-full max-h-[65vh] object-cover"
            />
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-base text-[#111827]">
                  {activeModalImage.projectTitle}
                </h3>
                <p className="text-xs text-[#4B5563] mt-1">{activeModalImage.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalImage(null)}
                className="px-4 py-2 bg-[#121417] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
