/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * CTO MAIN ADMIN DASHBOARD (/admin)
 * Layman-friendly, pitch-ready operations console featuring:
 * - In-memory Bearer Auth (First-run Claim or Passphrase Sign-In, zero localStorage tokens)
 * - Appflow Overview (Plan -> Match -> Track -> Settle)
 * - Roles & Access (Interactive RBAC toggles & KES approval caps)
 * - Real Listings CRUD (Pros, Machinery/Supply, Homes, Projects) with 4/3/2 grid + Pagination + Slide-Over Drawer
 * - Payflow (Paystack direct stage ledger & visual flow)
 * - Security & Rate Limiting (Live sliding-window rules + real header probe test)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Edit3,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  aiClient,
  CrudResourceType,
  PayflowLedgerEvent,
  PlatformCrudRecord,
  PlatformRoleRule,
  SystemArchitectureResponse,
} from '../lib/ai';
import { APP_IMAGES } from '../lib/images';
import { AtmosphericSubHero } from '../components/motion/ScrollPrimitives';
import { Pagination } from '../components/common/Pagination';

type AdminTab = 'appflow' | 'roles' | 'crud' | 'payflow' | 'security';

const PAGE_SIZE = 8;

export const AdminConsolePage: React.FC = () => {
  // Token kept strictly in React component memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [authSource, setAuthSource] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('appflow');
  const [architecture, setArchitecture] = useState<SystemArchitectureResponse | null>(null);
  const [roles, setRoles] = useState<PlatformRoleRule[]>([]);
  const [records, setRecords] = useState<PlatformCrudRecord[]>([]);
  const [payflowEvents, setPayflowEvents] = useState<PayflowLedgerEvent[]>([]);
  const [paystackLive, setPaystackLive] = useState(false);

  // CRUD Filters & Pagination
  const [crudResourceFilter, setCrudResourceFilter] = useState<'all' | CrudResourceType>('all');
  const [crudSearch, setCrudSearch] = useState('');
  const [crudPage, setCrudPage] = useState(1);

  // CRUD Slide-Over Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PlatformCrudRecord | null>(null);
  const [formResource, setFormResource] = useState<CrudResourceType>('pro');
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formLocation, setFormLocation] = useState('Nairobi');
  const [formPrice, setFormPrice] = useState('');
  const [formStatus, setFormStatus] = useState<PlatformCrudRecord['status']>('Active');
  const [formMasked, setFormMasked] = useState(true);
  const [crudSaving, setCrudSaving] = useState(false);
  const [crudFeedback, setCrudFeedback] = useState<string | null>(null);

  // Live Rate-Limit Probe Result
  const [rateLimitProbe, setRateLimitProbe] = useState<{
    limit: string | null;
    remaining: string | null;
    reset: string | null;
    checkedAt: string;
  } | null>(null);

  const loadProtectedData = useCallback(async (token: string) => {
    const [rolesData, recordsData, payflowData] = await Promise.all([
      aiClient.adminGetRoles(token),
      aiClient.adminGetRecords(token, 'all', ''),
      aiClient.adminGetPayflow(token),
    ]);
    setRoles(rolesData);
    setRecords(recordsData);
    setPayflowEvents(payflowData.events);
    setPaystackLive(payflowData.paystackLiveConfigured);
  }, []);

  useEffect(() => {
    aiClient.getArchitecture().then(setArchitecture).catch(() => {});
    aiClient
      .adminAuthStatus()
      .then((status) => {
        setNeedsSetup(status.needsSetup);
        setAuthSource(status.authSource);
        setRateLimitProbe({
          ...status.rateLimitHeaders,
          checkedAt: new Date().toLocaleTimeString(),
        });
      })
      .catch(() => {});
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphraseInput.trim()) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = needsSetup
        ? await aiClient.adminClaim(passphraseInput.trim())
        : await aiClient.adminLogin(passphraseInput.trim());
      setAdminToken(res.token);
      setNeedsSetup(false);
      setPassphraseInput('');
      await loadProtectedData(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (adminToken) {
      await aiClient.adminLogout(adminToken).catch(() => {});
    }
    setAdminToken('');
    setRoles([]);
    setRecords([]);
    setPayflowEvents([]);
  };

  const handleToggleRoleRule = async (
    role: PlatformRoleRule,
    key: 'canCreateProjects' | 'canApproveStages' | 'canManageListings' | 'canViewPrivateContacts'
  ) => {
    if (!adminToken) return;
    const updated = await aiClient.adminUpdateRole(adminToken, role.id, {
      [key]: !role[key],
    });
    setRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleUpdateRoleCap = async (role: PlatformRoleRule, newCapKes: number) => {
    if (!adminToken || Number.isNaN(newCapKes)) return;
    const updated = await aiClient.adminUpdateRole(adminToken, role.id, {
      approvalCapKes: Math.max(0, newCapKes),
    });
    setRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const openCreateDrawer = () => {
    setEditingRecord(null);
    setFormResource('pro');
    setFormTitle('');
    setFormCategory('Architecture & Design');
    setFormLocation('Nairobi');
    setFormPrice('KES 75,000');
    setFormStatus('Active');
    setFormMasked(true);
    setDrawerOpen(true);
  };

  const openEditDrawer = (rec: PlatformCrudRecord) => {
    setEditingRecord(rec);
    setFormResource(rec.resource);
    setFormTitle(rec.title);
    setFormCategory(rec.category);
    setFormLocation(rec.location);
    setFormPrice(rec.priceDisplay);
    setFormStatus(rec.status);
    setFormMasked(rec.contactMasked);
    setDrawerOpen(true);
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !formTitle.trim()) return;
    setCrudSaving(true);
    try {
      if (editingRecord) {
        const updated = await aiClient.adminUpdateRecord(adminToken, editingRecord.id, {
          title: formTitle.trim(),
          category: formCategory.trim(),
          location: formLocation.trim(),
          priceDisplay: formPrice.trim(),
          status: formStatus,
          contactMasked: formMasked,
        });
        setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setCrudFeedback(`Updated "${updated.title}".`);
      } else {
        const created = await aiClient.adminCreateRecord(adminToken, {
          resource: formResource,
          title: formTitle.trim(),
          category: formCategory.trim(),
          location: formLocation.trim(),
          priceDisplay: formPrice.trim(),
          status: formStatus,
          contactMasked: formMasked,
        });
        setRecords((prev) => [created, ...prev]);
        setCrudFeedback(`Created "${created.title}".`);
      }
      setDrawerOpen(false);
    } finally {
      setCrudSaving(false);
    }
  };

  const handleDeleteRecord = async (rec: PlatformCrudRecord) => {
    if (!adminToken) return;
    await aiClient.adminDeleteRecord(adminToken, rec.id);
    setRecords((prev) => prev.filter((r) => r.id !== rec.id));
    setDrawerOpen(false);
    setCrudFeedback(`Removed "${rec.title}".`);
  };

  const handleProbeRateLimit = async () => {
    const status = await aiClient.adminAuthStatus(adminToken || undefined);
    setRateLimitProbe({
      ...status.rateLimitHeaders,
      checkedAt: new Date().toLocaleTimeString(),
    });
  };

  const filteredRecords = records.filter((rec) => {
    if (crudResourceFilter !== 'all' && rec.resource !== crudResourceFilter) return false;
    if (crudSearch.trim()) {
      const q = crudSearch.toLowerCase();
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q) ||
        rec.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCrudPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safeCrudPage = Math.min(crudPage, totalCrudPages);
  const pagedRecords = filteredRecords.slice(
    (safeCrudPage - 1) * PAGE_SIZE,
    safeCrudPage * PAGE_SIZE
  );

  const resourceLabel = (r: CrudResourceType) => {
    if (r === 'pro') return 'Verified Pro';
    if (r === 'supply') return 'Machinery & Materials';
    if (r === 'home') return 'Home Listing';
    return 'Active Project';
  };

  return (
    <div className="min-h-screen surface-cement text-[#16181D] w-full max-w-full overflow-x-clip">
      <AtmosphericSubHero
        compact
        kicker="CTO Operations & Governance"
        title="BuildGrid Control Center"
        subtitle="Manage roles and permissions, edit live marketplace listings, inspect Paystack payments, and review platform security and rate limits."
        imageSrc={APP_IMAGES.heroBlueprint}
        imageAlt="BuildGrid architectural governance console"
        rightSlot={
          adminToken ? (
            <div className="glass-panel-dark rounded-2xl p-4 flex items-center justify-between gap-4 min-w-[230px]">
              <div>
                <span className="text-[11px] text-[#4ADE80] font-semibold block">CTO Session Active</span>
                <span className="text-xs text-white font-semibold">Protected Bearer Memory</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-[#DF551E] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer min-h-[40px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          ) : (
            <div className="glass-panel-dark rounded-2xl p-4 min-w-[230px]">
              <span className="text-[11px] text-[#DF551E] font-semibold block">Admin Gate</span>
              <span className="text-xs text-white font-semibold">
                {needsSetup ? 'First-Run Passphrase Setup' : 'Passphrase Required'}
              </span>
            </div>
          )
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
        {/* Clean In-Memory Auth Card if Not Authenticated */}
        {!adminToken ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAuthSubmit}
              className="lg:col-span-5 bg-white/95 rounded-2xl border border-black/[0.06] p-6 sm:p-8 space-y-4 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#DF551E]/10 text-[#DF551E] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#16181D]">
                    {needsSetup ? 'Claim CTO Admin Access' : 'Sign In as CTO / Admin'}
                  </h2>
                  <p className="text-xs text-[#4E5460]">
                    {needsSetup
                      ? 'Set your private CTO passphrase (min 6 characters) to unlock Roles & CRUD.'
                      : `Enter your ${authSource === 'env' ? 'configured server' : 'CTO'} passphrase.`}
                  </p>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#16181D] mb-1.5">
                  Admin Passphrase
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passphraseInput}
                  onChange={(e) => setPassphraseInput(e.target.value)}
                  placeholder="Enter at least 6 characters..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F4F3EF] border border-black/10 text-xs sm:text-sm min-h-[44px]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer min-h-[46px]"
              >
                {authLoading
                  ? 'Verifying...'
                  : needsSetup
                  ? 'Set Passphrase & Open Console'
                  : 'Unlock CTO Console'}
              </button>

              <p className="text-[11px] text-[#4E5460] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#DF551E] shrink-0" />
                <span>Session token stays strictly in browser memory and clears on lock or refresh.</span>
              </p>
            </form>

            {/* Pitch-Ready Appflow Preview even before login */}
            <div className="lg:col-span-7 bg-white/95 rounded-2xl border border-black/[0.06] p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#DF551E]">
                  Platform Flow Summary
                </span>
                <h2 className="font-display font-bold text-lg text-[#16181D] mt-0.5">
                  How BuildGrid Runs End-to-End
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {(architecture?.appflowSteps || [
                  { step: 1, title: 'Scope & Estimate', desc: 'Clients configure storeys or ask AI for clear budget guides.' },
                  { step: 2, title: 'Match Verified Pros', desc: 'Book architects, engineers, and builders with hidden private contacts.' },
                  { step: 3, title: 'Track Progress', desc: 'Monitor start dates, stage timelines, and site photos.' },
                  { step: 4, title: 'Paystack Stage Release', desc: 'Pay milestones, plant hire, and homes directly via M-Pesa or card.' },
                ]).map((s) => (
                  <div key={s.step} className="p-4 rounded-xl bg-[#F4F3EF] space-y-1">
                    <span className="text-[11px] font-bold text-[#DF551E]">Step {s.step}</span>
                    <div className="font-bold text-[#16181D]">{s.title}</div>
                    <p className="text-[#4E5460] leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Horizontal Pill Console Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {[
                { id: 'appflow' as const, label: 'Overview & Appflow', icon: Activity },
                { id: 'roles' as const, label: `Roles & Access (${roles.length})`, icon: Users },
                { id: 'crud' as const, label: `Listings CRUD (${records.length})`, icon: Sliders },
                { id: 'payflow' as const, label: `Payflow (${payflowEvents.length})`, icon: CreditCard },
                { id: 'security' as const, label: 'Security & Limits', icon: ShieldCheck },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer min-h-[42px] transition-colors ${
                      active
                        ? 'bg-[#1A1D22] text-white'
                        : 'bg-[#E6EFE9]/85 text-[#4E5460] hover:text-[#16181D]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#DF551E]' : ''}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: OVERVIEW & APPFLOW */}
            {activeTab === 'appflow' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl surface-card-stone">
                    <span className="text-xs text-[#4E5460] block">Paystack Engine</span>
                    <strong className="font-display text-xl text-[#16181D] mt-1 block">
                      {paystackLive ? 'Live Keys' : 'Sandbox Preview'}
                    </strong>
                  </div>
                  <div className="p-5 rounded-2xl surface-card-stone">
                    <span className="text-xs text-[#4E5460] block">AI Assistant</span>
                    <strong className="font-display text-xl text-[#16181D] mt-1 block">
                      {architecture?.geminiConfigured ? 'Gemini Ready' : 'Smart Fallback'}
                    </strong>
                  </div>
                  <div className="p-5 rounded-2xl surface-card-stone">
                    <span className="text-xs text-[#4E5460] block">Managed Listings</span>
                    <strong className="font-display text-xl text-[#DF551E] mt-1 block tabular-nums">
                      {records.length} Records
                    </strong>
                  </div>
                  <div className="p-5 rounded-2xl surface-card-stone">
                    <span className="text-xs text-[#4E5460] block">Role Profiles</span>
                    <strong className="font-display text-xl text-[#16A34A] mt-1 block tabular-nums">
                      {roles.length} Active
                    </strong>
                  </div>
                </div>

                <div className="bg-white/95 rounded-2xl border border-black/[0.06] p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#16181D]">
                    Appflow: How Users Move Through BuildGrid
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    {(architecture?.appflowSteps || []).map((step) => (
                      <div key={step.step} className="p-4 rounded-2xl bg-[#F4F3EF] space-y-2">
                        <span className="text-xs font-bold text-[#DF551E]">Stage 0{step.step}</span>
                        <h3 className="font-display font-bold text-sm text-[#16181D]">{step.title}</h3>
                        <p className="text-[#4E5460] leading-relaxed">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ROLES & ACCESS CONTROL (RBAC) */}
            {activeTab === 'roles' && (
              <div className="bg-white/95 rounded-2xl border border-black/[0.06] p-5 sm:p-7 space-y-5">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#16181D]">
                    Roles &amp; Access Rules
                  </h2>
                  <p className="text-xs text-[#4E5460] mt-0.5">
                    Toggle what each user group can do and adjust approval limits in plain English. Changes save immediately to the server.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {roles.map((role) => (
                    <div
                      key={role.id}
                      className="p-5 rounded-2xl bg-[#F4F3EF] border border-black/[0.05] space-y-4 text-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display font-bold text-sm text-[#16181D]">{role.name}</h3>
                          <p className="text-[#4E5460] mt-0.5">{role.plainDescription}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#DF551E] shrink-0">
                          {role.id}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            ['canCreateProjects', 'Create Projects'],
                            ['canApproveStages', 'Approve Stages'],
                            ['canManageListings', 'Manage Listings'],
                            ['canViewPrivateContacts', 'See Private Contacts'],
                          ] as const
                        ).map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white cursor-pointer min-h-[40px]"
                          >
                            <span className="font-medium text-[#16181D]">{label}</span>
                            <input
                              type="checkbox"
                              checked={role[key]}
                              onChange={() => handleToggleRoleRule(role, key)}
                              className="accent-[#DF551E] w-4 h-4"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="font-semibold text-[#16181D]">Stage Sign-Off Cap (KES)</span>
                        <input
                          type="number"
                          step={100000}
                          value={role.approvalCapKes}
                          onChange={(e) => handleUpdateRoleCap(role, Number(e.target.value))}
                          className="w-40 px-3 py-2 rounded-xl bg-white border border-black/10 text-xs font-bold text-right tabular-nums min-h-[38px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: LIVE LISTINGS CRUD */}
            {activeTab === 'crud' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#4E5460] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={crudSearch}
                      onChange={(e) => {
                        setCrudSearch(e.target.value);
                        setCrudPage(1);
                      }}
                      placeholder="Search pros, machinery, homes, or projects..."
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white/95 border border-black/[0.08] rounded-xl min-h-[44px]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={openCreateDrawer}
                    className="px-4 py-2.5 bg-[#DF551E] hover:bg-[#C24515] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Listing</span>
                  </button>
                </div>

                {crudFeedback && (
                  <div className="p-3 rounded-xl bg-[#E6EFE9] text-xs font-semibold text-[#16181D] flex items-center justify-between">
                    <span>{crudFeedback}</span>
                    <button
                      type="button"
                      onClick={() => setCrudFeedback(null)}
                      className="text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                  {[
                    { id: 'all' as const, label: 'All Records' },
                    { id: 'pro' as const, label: 'Verified Pros' },
                    { id: 'supply' as const, label: 'Machinery & Materials' },
                    { id: 'home' as const, label: 'Homes' },
                    { id: 'project' as const, label: 'Projects' },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        setCrudResourceFilter(pill.id);
                        setCrudPage(1);
                      }}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[36px] ${
                        crudResourceFilter === pill.id
                          ? 'bg-[#1A1D22] text-white'
                          : 'bg-[#E6EFE9]/80 text-[#4E5460]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                {/* 4 Laptop / 3 Tablet / 2 Mobile Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {pagedRecords.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => openEditDrawer(rec)}
                      className="text-left bg-white/95 rounded-2xl border border-black/[0.06] hover:border-[#DF551E]/60 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <div className="text-[11px] text-[#DF551E] font-semibold truncate">
                          {resourceLabel(rec.resource)} · {rec.status}
                        </div>
                        <h3 className="font-display font-bold text-xs sm:text-sm text-[#16181D] line-clamp-2 mt-1">
                          {rec.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-black/[0.05]">
                        <span className="font-bold text-[#16181D] truncate tabular-nums">
                          {rec.priceDisplay}
                        </span>
                        <Edit3 className="w-3.5 h-3.5 text-[#4E5460] shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>

                <Pagination
                  currentPage={safeCrudPage}
                  totalItems={filteredRecords.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCrudPage}
                />
              </div>
            )}

            {/* TAB 4: PAYFLOW (PAYSTACK) */}
            {activeTab === 'payflow' && (
              <div className="space-y-6">
                <div className="bg-white/95 rounded-2xl border border-black/[0.06] p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#16181D]">
                    Payflow: Direct Paystack Stage Checkout (No Middleman Holdback)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#F4F3EF] space-y-1">
                      <span className="font-bold text-[#DF551E]">1. Initialize</span>
                      <p className="text-[#4E5460]">
                        Client selects M-Pesa, card, or bank transfer for a verified stage, rental, supply cart, or home hold.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F4F3EF] space-y-1">
                      <span className="font-bold text-[#DF551E]">2. Verify Reference</span>
                      <p className="text-[#4E5460]">
                        Server confirms the Paystack transaction reference before unlocking private seller/pro contact details.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#E6EFE9]/80 space-y-1">
                      <span className="font-bold text-[#16A34A]">3. Audit Receipt</span>
                      <p className="text-[#4E5460]">
                        Every transaction logs automatically below for finance reconciliation and project receipts.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/95 rounded-2xl border border-black/[0.06] overflow-hidden">
                  <div className="p-4 border-b border-black/[0.06] flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#16181D]">
                      Live Paystack Transaction Feed
                    </span>
                    <span className="text-xs text-[#4E5460]">
                      Mode: {paystackLive ? 'Live Paystack' : 'Sandbox Preview'}
                    </span>
                  </div>
                  <div className="divide-y divide-black/[0.06] text-xs">
                    {payflowEvents.map((ev) => (
                      <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <strong className="text-[#16181D] block">{ev.purpose}</strong>
                          <span className="text-[#4E5460]">
                            Ref: {ev.reference} · {ev.channel} · {ev.status}
                          </span>
                        </div>
                        <strong className="text-[#16181D] tabular-nums shrink-0">
                          {ev.currency} {(ev.amountMinor / 100).toLocaleString()}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: SECURITY & RATE LIMITING */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-white/95 rounded-2xl border border-black/[0.06] p-6 space-y-4">
                    <h2 className="font-display font-bold text-lg text-[#16181D]">
                      Active API Rate Limits
                    </h2>
                    <div className="divide-y divide-black/[0.06] text-xs">
                      {(architecture?.rateLimits || []).map((rl) => (
                        <div key={rl.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <strong className="text-[#16181D] block">{rl.label}</strong>
                            <span className="text-[#4E5460]">{rl.routeGroup}</span>
                          </div>
                          <strong className="text-[#DF551E] tabular-nums shrink-0">
                            {rl.limitPerMinute} req / min
                          </strong>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleProbeRateLimit}
                      className="px-4 py-2.5 bg-[#1A1D22] hover:bg-[#DF551E] text-white text-xs font-semibold rounded-xl cursor-pointer min-h-[42px]"
                    >
                      Test Live Rate-Limit Headers
                    </button>

                    {rateLimitProbe && (
                      <div className="p-3.5 rounded-xl bg-[#F4F3EF] text-xs space-y-1 tabular-nums">
                        <div>Checked at: <strong>{rateLimitProbe.checkedAt}</strong></div>
                        <div>X-RateLimit-Limit: <strong>{rateLimitProbe.limit || 'N/A'}</strong></div>
                        <div>X-RateLimit-Remaining: <strong>{rateLimitProbe.remaining || 'N/A'}</strong></div>
                      </div>
                    )}
                  </div>

                  <div className="bg-white/95 rounded-2xl border border-black/[0.06] p-6 space-y-4">
                    <h2 className="font-display font-bold text-lg text-[#16181D]">
                      Platform Security Safeguards
                    </h2>
                    <ul className="space-y-2.5 text-xs text-[#4E5460]">
                      {(architecture?.securitySafeguards || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* SLIDE-OVER CRUD CREATE / EDIT / DELETE DRAWER */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24 }}
              className="surface-marble w-full max-w-md h-full p-5 sm:p-6 overflow-y-auto flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <form id="crud-record-form" onSubmit={handleSaveRecord} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
                  <h3 className="font-display font-bold text-lg text-[#16181D]">
                    {editingRecord ? 'Edit Listing' : 'New Platform Listing'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-2 text-[#4E5460] hover:text-[#16181D] cursor-pointer"
                    aria-label="Close drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {!editingRecord && (
                  <div>
                    <label className="block font-semibold text-[#16181D] mb-1">Listing Type</label>
                    <select
                      value={formResource}
                      onChange={(e) => setFormResource(e.target.value as CrudResourceType)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                    >
                      <option value="pro">Verified Pro</option>
                      <option value="supply">Machinery &amp; Material</option>
                      <option value="home">Home Listing</option>
                      <option value="project">Active Project</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-[#16181D] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#16181D] mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#16181D] mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#16181D] mb-1">Primary Price / Budget</label>
                  <input
                    type="text"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#16181D] mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as PlatformCrudRecord['status'])}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F4F3EF] border border-black/10 min-h-[42px]"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Paused">Paused</option>
                  </select>
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl bg-[#F4F3EF] cursor-pointer">
                  <span className="font-semibold text-[#16181D]">Mask Direct Contact Publicly</span>
                  <input
                    type="checkbox"
                    checked={formMasked}
                    onChange={(e) => setFormMasked(e.target.checked)}
                    className="accent-[#DF551E] w-4 h-4"
                  />
                </label>
              </form>

              <div className="pt-4 border-t border-black/[0.06] flex items-center gap-2 mt-6">
                {editingRecord && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(editingRecord)}
                    className="px-4 py-3 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                )}
                <button
                  type="submit"
                  form="crud-record-form"
                  disabled={crudSaving}
                  className="flex-1 py-3 bg-[#DF551E] hover:bg-[#C24515] disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer min-h-[44px]"
                >
                  {crudSaving ? 'Saving...' : editingRecord ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
