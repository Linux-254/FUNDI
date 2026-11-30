/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Currency, MarketplaceEntity, FundiHomeUnit } from '../types';

export interface AiBudgetPhase {
  phase: string;
  sharePct: number;
  estimatedCost: number;
  plainExplanation: string;
}

export interface AiBudgetEstimateResponse {
  summary: string;
  currency: string;
  estimatedLow: number;
  estimatedTarget: number;
  estimatedHigh: number;
  estimatedDurationWeeks: number;
  recommendedScopeNote: string;
  phaseBreakdown: AiBudgetPhase[];
  keyRequirements: string[];
  disclaimer: string;
}

export interface AiProMatchResponse {
  summary: string;
  recommendedPackage: string;
  topMatches: Array<{
    entityId: string;
    matchScore: number;
    reason: string;
  }>;
}

export interface AiHomeMatchResponse {
  summary: string;
  matches: Array<{
    listingId: string;
    fitLabel: string;
    matchReason: string;
  }>;
}

export interface PaystackInitResponse {
  mode: 'live' | 'sandbox_preview';
  reference: string;
  authorizationUrl: string | null;
  accessCode: string | null;
  currency: string;
  amountMinor: number;
  note?: string;
}

export interface SystemArchitectureResponse {
  paystackLiveConfigured: boolean;
  geminiConfigured: boolean;
  privacyPolicy: string;
  rateLimits: Array<{
    id: string;
    label: string;
    routeGroup: string;
    limitPerMinute: number;
  }>;
  appflowSteps: Array<{
    step: number;
    title: string;
    desc: string;
  }>;
  securitySafeguards: string[];
  rateLimitHeaders?: {
    limit: string | null;
    remaining: string | null;
    reset: string | null;
  };
}

export interface PlatformRoleRule {
  id: string;
  name: string;
  plainDescription: string;
  canCreateProjects: boolean;
  canApproveStages: boolean;
  canManageListings: boolean;
  canViewPrivateContacts: boolean;
  approvalCapKes: number;
}

export type CrudResourceType = 'pro' | 'supply' | 'home' | 'project';

export interface PlatformCrudRecord {
  id: string;
  resource: CrudResourceType;
  title: string;
  category: string;
  location: string;
  priceDisplay: string;
  status: 'Active' | 'Pending Review' | 'Paused';
  contactMasked: boolean;
  updatedAt: string;
}

export interface PayflowLedgerEvent {
  id: string;
  reference: string;
  purpose: string;
  amountMinor: number;
  currency: string;
  channel: string;
  mode: 'live' | 'sandbox_preview';
  status: 'Initialized' | 'Verified';
  createdAt: string;
}

export const aiClient = {
  async estimateBudget(payload: {
    description?: string;
    buildingType?: string;
    country?: string;
    region?: string;
    currency: Currency;
    floors?: number;
    areaSqm?: number;
    finishLevel?: string;
  }): Promise<AiBudgetEstimateResponse> {
    const res = await fetch('/api/ai/estimate-budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not calculate AI budget estimate.');
    }
    return data as AiBudgetEstimateResponse;
  },

  async matchPros(payload: {
    needDescription: string;
    county: string;
    candidates: MarketplaceEntity[];
  }): Promise<AiProMatchResponse> {
    const res = await fetch('/api/ai/match-pros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not match professionals.');
    }
    return data as AiProMatchResponse;
  },

  async matchHomes(payload: {
    preferenceQuery: string;
    listings: FundiHomeUnit[];
  }): Promise<AiHomeMatchResponse> {
    const res = await fetch('/api/ai/match-homes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not match home listings.');
    }
    return data as AiHomeMatchResponse;
  },

  async initializePaystack(payload: {
    email: string;
    amountMinor: number;
    currency: string;
    channel?: 'mpesa' | 'mpesa_or_card';
    purpose: string;
    metadata?: Record<string, string | number | boolean>;
  }): Promise<PaystackInitResponse> {
    const res = await fetch('/api/paystack/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to start Paystack payment.');
    }
    return data as PaystackInitResponse;
  },

  async verifyPaystack(reference: string): Promise<{
    mode: 'live' | 'sandbox_preview';
    verified: boolean;
    status: string;
    reference: string;
  }> {
    const res = await fetch('/api/paystack/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to verify Paystack payment.');
    }
    return data;
  },

  async getArchitecture(): Promise<SystemArchitectureResponse> {
    const res = await fetch('/api/system/architecture');
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to load architecture summary.');
    }
    return data as SystemArchitectureResponse;
  },

  async adminAuthStatus(token?: string): Promise<{
    isAuthenticated: boolean;
    needsSetup: boolean;
    authSource: 'env' | 'claimed' | 'unclaimed';
    rateLimitHeaders: { limit: string | null; remaining: string | null; reset: string | null };
  }> {
    const res = await fetch('/api/admin/auth/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Unable to check CTO Admin access.');
    }
    return {
      ...data,
      rateLimitHeaders: {
        limit: res.headers.get('X-RateLimit-Limit'),
        remaining: res.headers.get('X-RateLimit-Remaining'),
        reset: res.headers.get('X-RateLimit-Reset'),
      },
    };
  },

  async adminClaim(passcode: string): Promise<{ token: string; message: string }> {
    const res = await fetch('/api/admin/auth/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to set CTO passphrase.');
    return data;
  },

  async adminLogin(passcode: string): Promise<{ token: string }> {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Incorrect CTO passphrase.');
    return data;
  },

  async adminLogout(token: string): Promise<void> {
    await fetch('/api/admin/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async adminGetRoles(token: string): Promise<PlatformRoleRule[]> {
    const res = await fetch('/api/admin/roles', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to load role permissions.');
    return data.roles as PlatformRoleRule[];
  },

  async adminUpdateRole(
    token: string,
    roleId: string,
    patch: Partial<PlatformRoleRule>
  ): Promise<PlatformRoleRule> {
    const res = await fetch(`/api/admin/roles/${encodeURIComponent(roleId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to update role access.');
    return data.role as PlatformRoleRule;
  },

  async adminGetRecords(
    token: string,
    resource = 'all',
    search = ''
  ): Promise<PlatformCrudRecord[]> {
    const params = new URLSearchParams({ resource, search });
    const res = await fetch(`/api/admin/records?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to fetch records.');
    return data.records as PlatformCrudRecord[];
  },

  async adminCreateRecord(
    token: string,
    payload: Omit<PlatformCrudRecord, 'id' | 'updatedAt'>
  ): Promise<PlatformCrudRecord> {
    const res = await fetch('/api/admin/records', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to create listing.');
    return data.record as PlatformCrudRecord;
  },

  async adminUpdateRecord(
    token: string,
    id: string,
    patch: Partial<Omit<PlatformCrudRecord, 'id' | 'resource' | 'updatedAt'>>
  ): Promise<PlatformCrudRecord> {
    const res = await fetch(`/api/admin/records/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to update listing.');
    return data.record as PlatformCrudRecord;
  },

  async adminDeleteRecord(token: string, id: string): Promise<void> {
    const res = await fetch(`/api/admin/records/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to remove listing.');
  },

  async adminGetPayflow(token: string): Promise<{
    paystackLiveConfigured: boolean;
    events: PayflowLedgerEvent[];
  }> {
    const res = await fetch('/api/admin/payflow', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to load Payflow audit feed.');
    return data;
  },
};
