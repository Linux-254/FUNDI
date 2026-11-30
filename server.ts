/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import crypto from 'crypto';
import http from 'http';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getPaystackSecret(): string | null {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || secret === 'MY_PAYSTACK_SECRET_KEY') {
    return null;
  }
  return secret;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanText(val: unknown, maxLen = 160): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

// ============================================================================
// 1. REAL SLIDING-WINDOW RATE LIMITER
// ============================================================================
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

interface RateLimitRule {
  id: string;
  label: string;
  routeGroup: string;
  windowMs: number;
  maxRequests: number;
}

const RATE_LIMIT_RULES: RateLimitRule[] = [
  {
    id: 'rl-ai',
    label: 'AI Estimators & Matchers',
    routeGroup: '/api/ai/*',
    windowMs: 60_000,
    maxRequests: 20,
  },
  {
    id: 'rl-paystack',
    label: 'Paystack Checkout & Verify',
    routeGroup: '/api/paystack/*',
    windowMs: 60_000,
    maxRequests: 15,
  },
  {
    id: 'rl-admin',
    label: 'CTO Admin & CRUD Mutations',
    routeGroup: '/api/admin/*',
    windowMs: 60_000,
    maxRequests: 60,
  },
];

function createRateLimiter(rule: RateLimitRule) {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';
    const key = `${rule.id}:${clientIp}`;
    const now = Date.now();
    const cutoff = now - rule.windowMs;

    const bucket = rateBuckets.get(key) || { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    const remaining = Math.max(0, rule.maxRequests - bucket.timestamps.length);
    const resetEpochSec = Math.ceil((now + rule.windowMs) / 1000);

    res.setHeader('X-RateLimit-Limit', String(rule.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, remaining - 1)));
    res.setHeader('X-RateLimit-Reset', String(resetEpochSec));

    if (bucket.timestamps.length >= rule.maxRequests) {
      return res.status(429).json({
        error: `Rate limit reached for ${rule.label}. Please wait a few seconds before trying again.`,
        retryAfterSeconds: Math.ceil(rule.windowMs / 1000),
      });
    }

    bucket.timestamps.push(now);
    rateBuckets.set(key, bucket);
    return next();
  };
}

// ============================================================================
// 2. CTO ADMIN AUTHENTICATION (scrypt + timingSafeEqual + in-memory Bearer)
// ============================================================================
interface AdminAuthState {
  claimedHash: string | null;
  claimedSalt: string | null;
  sessions: Map<string, { expiresAt: number; role: 'cto_admin' }>;
}

const adminAuth: AdminAuthState = {
  claimedHash: null,
  claimedSalt: null,
  sessions: new Map(),
};

function getEnvAdminPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE;
  if (!raw || !raw.trim()) return null;
  return raw.trim();
}

function hashPasscode(passcode: string, saltHex?: string): { hashHex: string; saltHex: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { hashHex: derived, saltHex: salt };
}

function verifyPasscode(passcode: string): boolean {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  if (!adminAuth.claimedHash || !adminAuth.claimedSalt) return false;
  const { hashHex } = hashPasscode(passcode, adminAuth.claimedSalt);
  const a = Buffer.from(hashHex, 'hex');
  const b = Buffer.from(adminAuth.claimedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function issueAdminSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminAuth.sessions.set(token, {
    expiresAt: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
    role: 'cto_admin',
  });
  return token;
}

function requireCtoAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'CTO Admin sign-in is required for this action.' });
  }
  const token = authHeader.slice(7).trim();
  const session = adminAuth.sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    adminAuth.sessions.delete(token);
    return res.status(401).json({ error: 'Session expired. Please sign in to CTO Admin again.' });
  }
  return next();
}

// ============================================================================
// 3. SERVER-BACKED PLATFORM ROLES, CRUD RECORDS & PAYFLOW LEDGER
// ============================================================================
interface PlatformRoleRule {
  id: string;
  name: string;
  plainDescription: string;
  canCreateProjects: boolean;
  canApproveStages: boolean;
  canManageListings: boolean;
  canViewPrivateContacts: boolean;
  approvalCapKes: number;
}

const platformRoles: PlatformRoleRule[] = [
  {
    id: 'owner',
    name: 'Project Owner / Buyer',
    plainDescription: 'Plans builds, approves stage payouts via Paystack, and buys or rents homes.',
    canCreateProjects: true,
    canApproveStages: true,
    canManageListings: false,
    canViewPrivateContacts: false,
    approvalCapKes: 50_000_000,
  },
  {
    id: 'pro',
    name: 'Verified Pro / Freelancer',
    plainDescription: 'Architects, engineers, quantity surveyors, and vetted site artisans.',
    canCreateProjects: false,
    canApproveStages: false,
    canManageListings: true,
    canViewPrivateContacts: false,
    approvalCapKes: 0,
  },
  {
    id: 'verifier',
    name: 'Site Inspector / Clerk of Works',
    plainDescription: 'Reviews stage site photos and quality checklists before payout release.',
    canCreateProjects: false,
    canApproveStages: true,
    canManageListings: false,
    canViewPrivateContacts: false,
    approvalCapKes: 15_000_000,
  },
  {
    id: 'supplier',
    name: 'Supplier & Machinery Fleet',
    plainDescription: 'Lists building materials and equipment rentals with live availability.',
    canCreateProjects: false,
    canApproveStages: false,
    canManageListings: true,
    canViewPrivateContacts: false,
    approvalCapKes: 0,
  },
  {
    id: 'admin',
    name: 'CTO / Platform Admin',
    plainDescription: 'Full governance across verification, roles, listings CRUD, Payflow, and security.',
    canCreateProjects: true,
    canApproveStages: true,
    canManageListings: true,
    canViewPrivateContacts: true,
    approvalCapKes: 500_000_000,
  },
];

export type CrudResourceType = 'pro' | 'supply' | 'home' | 'project';

interface PlatformCrudRecord {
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

const platformRecords: PlatformCrudRecord[] = [
  {
    id: 'rec-pro-1',
    resource: 'pro',
    title: 'ArchiLine Studio (BORAQS Verified)',
    category: 'Architecture & Design',
    location: 'Nairobi, Kenya',
    priceDisplay: 'KES 95,000 / package',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-28',
  },
  {
    id: 'rec-pro-2',
    resource: 'pro',
    title: 'Apex Civil & Structural Engineers',
    category: 'Structural Engineering',
    location: 'Kiambu, Kenya',
    priceDisplay: 'KES 120,000 / package',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-27',
  },
  {
    id: 'rec-sup-1',
    resource: 'supply',
    title: 'Bamburi PowerPlus 42.5N Cement (50kg)',
    category: 'Materials Store',
    location: 'Athi River Hub',
    priceDisplay: 'KES 740 / bag',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-29',
  },
  {
    id: 'rec-sup-2',
    resource: 'supply',
    title: '20-Ton Excavator (Operator Included)',
    category: 'Machinery Rental',
    location: 'Nairobi & Kiambu',
    priceDisplay: 'KES 55,000 / day',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-26',
  },
  {
    id: 'rec-home-1',
    resource: 'home',
    title: 'Oak Ridge 3BR Townhouse',
    category: 'For Sale',
    location: 'Ruaka, Kiambu',
    priceDisplay: 'KES 14,500,000',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-25',
  },
  {
    id: 'rec-home-2',
    resource: 'home',
    title: 'Kilimani Courtyard 2BR Apartment',
    category: 'For Rent',
    location: 'Kilimani, Nairobi',
    priceDisplay: 'KES 85,000 / mo',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-24',
  },
  {
    id: 'rec-proj-1',
    resource: 'project',
    title: 'Karen Family Residence (44 Weeks)',
    category: 'Active Build · 68%',
    location: 'Karen, Nairobi',
    priceDisplay: 'KES 48,500,000 est.',
    status: 'Active',
    contactMasked: true,
    updatedAt: '2026-11-30',
  },
];

interface PayflowEvent {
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

const payflowLedger: PayflowEvent[] = [
  {
    id: 'pf-1',
    reference: 'BG-179510200-STAGE1',
    purpose: 'Karen Residence · Foundation Stage Release',
    amountMinor: 1150000000,
    currency: 'KES',
    channel: 'M-Pesa / Bank Transfer',
    mode: 'sandbox_preview',
    status: 'Verified',
    createdAt: '2026-11-20T09:15:00.000Z',
  },
  {
    id: 'pf-2',
    reference: 'BG-179532100-SUPPLY',
    purpose: 'Bamburi Cement & D16 Steel Batch Delivery',
    amountMinor: 38500000,
    currency: 'KES',
    channel: 'M-Pesa / Card',
    mode: 'sandbox_preview',
    status: 'Verified',
    createdAt: '2026-11-26T14:40:00.000Z',
  },
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Baseline Security Headers (iframe-safe: never sets X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'buildgrid-api',
      geminiConfigured: Boolean(getGeminiClient()),
      paystackLiveConfigured: Boolean(getPaystackSecret()),
      timestamp: new Date().toISOString(),
    });
  });

  // Public Pitch-Ready Architecture & Security Snapshot
  app.get('/api/system/architecture', (_req, res) => {
    res.json({
      paystackLiveConfigured: Boolean(getPaystackSecret()),
      geminiConfigured: Boolean(getGeminiClient()),
      privacyPolicy: 'Public phone numbers and license numbers remain masked until booking confirmation.',
      rateLimits: RATE_LIMIT_RULES.map((r) => ({
        id: r.id,
        label: r.label,
        routeGroup: r.routeGroup,
        limitPerMinute: r.maxRequests,
      })),
      appflowSteps: [
        { step: 1, title: 'Estimate & Plan', desc: 'Owner enters simple build goals for instant AI budget & timeline.' },
        { step: 2, title: 'Match & Hire Safely', desc: 'Hire verified pros or rent machinery with private contact protection.' },
        { step: 3, title: 'Track Progress', desc: 'Follow start date, duration, completion %, and non-liable site photos.' },
        { step: 4, title: 'Paystack Release', desc: 'Pay stage-by-stage via M-Pesa, card, or bank without escrow custody.' },
      ],
      securitySafeguards: [
        'API keys and Paystack secret tokens remain strictly on the server',
        'Sliding-window rate limiting on AI, Paystack, and Admin endpoints',
        'scrypt password hashing and in-memory Bearer tokens for CTO Admin',
        'Public contact privacy masking on pro and property cards',
      ],
    });
  });

  // ============================================================================
  // AI ENDPOINTS (RATE-LIMITED)
  // ============================================================================
  const aiRateLimiter = createRateLimiter(RATE_LIMIT_RULES[0]);

  app.post('/api/ai/estimate-budget', aiRateLimiter, async (req, res) => {
    try {
      const {
        description,
        buildingType,
        country = 'Kenya',
        region = 'Nairobi',
        currency = 'KES',
        floors = 1,
        areaSqm = 180,
        finishLevel = 'standard',
      } = req.body || {};

      const promptText =
        typeof description === 'string' && description.trim().length > 0
          ? description.trim().slice(0, 1200)
          : `Build a ${floors}-storey ${buildingType || 'residential house'} of ${areaSqm} sqm with ${finishLevel} finishes in ${region}, ${country}.`;

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI estimator requires GEMINI_API_KEY in server environment.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `You are a practical construction cost planner helping an everyday property owner (layman-friendly language, minimal jargon).
Analyze this project request and provide an indicative budget range, realistic schedule duration, phase breakdown, and required documents/steps.
Start with realistic market pricing for ${region}, ${country} converted cleanly into ${currency}.
Always include a short plain-English non-liability note stating this is an indicative planning estimate and a qualified QS/engineer should verify site drawings.

Project request:
- Request summary: ${promptText}
- Building type: ${buildingType || 'Not specified'}
- Floors: ${Number(floors) || 1}
- Approximate area (m2): ${Number(areaSqm) || 180}
- Finish tier: ${finishLevel}
- Target currency: ${currency}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              currency: { type: Type.STRING },
              estimatedLow: { type: Type.NUMBER },
              estimatedTarget: { type: Type.NUMBER },
              estimatedHigh: { type: Type.NUMBER },
              estimatedDurationWeeks: { type: Type.NUMBER },
              recommendedScopeNote: { type: Type.STRING },
              phaseBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING },
                    sharePct: { type: Type.NUMBER },
                    estimatedCost: { type: Type.NUMBER },
                    plainExplanation: { type: Type.STRING },
                  },
                  required: ['phase', 'sharePct', 'estimatedCost', 'plainExplanation'],
                },
              },
              keyRequirements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              disclaimer: { type: Type.STRING },
            },
            required: [
              'summary',
              'currency',
              'estimatedLow',
              'estimatedTarget',
              'estimatedHigh',
              'estimatedDurationWeeks',
              'recommendedScopeNote',
              'phaseBreakdown',
              'keyRequirements',
              'disclaimer',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from AI estimator.' });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      console.error('AI budget estimate error:', error);
      return res.status(500).json({ error: 'Unable to generate AI budget estimate right now.' });
    }
  });

  app.post('/api/ai/match-pros', aiRateLimiter, async (req, res) => {
    try {
      const { needDescription, county = 'Nairobi', candidates = [] } = req.body || {};
      if (!needDescription || typeof needDescription !== 'string') {
        return res.status(400).json({ error: 'Please describe the work or service you need.' });
      }
      if (!Array.isArray(candidates) || candidates.length === 0) {
        return res.status(400).json({ error: 'Candidate list is required.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI job matcher requires GEMINI_API_KEY in server environment.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const safeCandidates = candidates.slice(0, 20).map((c: Record<string, unknown>) => ({
        id: String(c.id || ''),
        category: String(c.category || ''),
        title: String(c.title || ''),
        subtitle: String(c.subtitle || ''),
        county: String(c.county || ''),
        rating: Number(c.rating || 0),
        rateDisplay: String(c.rateDisplay || ''),
        skills: Array.isArray(c.skills) ? c.skills.slice(0, 6) : [],
      }));

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Match this construction or property service need in ${county} against the verified catalog items below. Rank the best 1 to 3 matches in plain, easy-to-understand language. Never expose private phone numbers or addresses.

User need: "${needDescription.slice(0, 600)}"

Catalog options JSON:
${JSON.stringify(safeCandidates)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              recommendedPackage: { type: Type.STRING },
              topMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    entityId: { type: Type.STRING },
                    matchScore: { type: Type.NUMBER },
                    reason: { type: Type.STRING },
                  },
                  required: ['entityId', 'matchScore', 'reason'],
                },
              },
            },
            required: ['summary', 'recommendedPackage', 'topMatches'],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from AI job matcher.' });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      console.error('AI match-pros error:', error);
      return res.status(500).json({ error: 'Unable to run AI pro matching right now.' });
    }
  });

  app.post('/api/ai/match-homes', aiRateLimiter, async (req, res) => {
    try {
      const { preferenceQuery, listings = [] } = req.body || {};
      if (!preferenceQuery || typeof preferenceQuery !== 'string') {
        return res.status(400).json({ error: 'Please describe your preferred home, budget, or neighborhood.' });
      }
      if (!Array.isArray(listings) || listings.length === 0) {
        return res.status(400).json({ error: 'Home listings catalog is required.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI home finder requires GEMINI_API_KEY in server environment.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const safeListings = listings.slice(0, 24).map((h: Record<string, unknown>) => ({
        id: String(h.id || ''),
        title: String(h.propertyName || ''),
        intent: String(h.intent || 'rent'),
        propertyCategory: String(h.propertyCategory || ''),
        unitType: String(h.unitType || ''),
        county: String(h.county || ''),
        area: String(h.areaNeighborhood || ''),
        monthlyRentMinor: Number(h.monthlyRentMinor || 0),
        salePriceMinor: Number(h.salePriceMinor || 0),
        nightlyRateMinor: Number(h.nightlyRateMinor || 0),
        floorPlanSqm: Number(h.floorPlanSqm || 0),
        bedrooms: Number(h.bedrooms || 0),
        status: String(h.status || ''),
      }));

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Help a user pick the best matching properties from the listings JSON for their preference below. Return up to 3 best matches with clear, helpful plain-language reasons (noting whether it's Buy, Rent, or Short Let).

User preference: "${preferenceQuery.slice(0, 600)}"

Listings JSON:
${JSON.stringify(safeListings)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    listingId: { type: Type.STRING },
                    fitLabel: { type: Type.STRING },
                    matchReason: { type: Type.STRING },
                  },
                  required: ['listingId', 'fitLabel', 'matchReason'],
                },
              },
            },
            required: ['summary', 'matches'],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({ error: 'Empty response from AI home matcher.' });
      }
      return res.json(JSON.parse(rawText));
    } catch (error) {
      console.error('AI match-homes error:', error);
      return res.status(500).json({ error: 'Unable to match homes right now.' });
    }
  });

  // ============================================================================
  // PAYSTACK PAYFLOW ENDPOINTS (RATE-LIMITED)
  // ============================================================================
  const paystackLimiter = createRateLimiter(RATE_LIMIT_RULES[1]);

  app.post('/api/paystack/initialize', paystackLimiter, async (req, res) => {
    try {
      const {
        email,
        amountMinor,
        currency = 'KES',
        channel = 'mpesa_or_card',
        purpose = 'milestone_payment',
        metadata = {},
      } = req.body || {};

      if (!email || typeof email !== 'string' || !isValidEmail(email)) {
        return res.status(400).json({ error: 'A valid payer email address is required for Paystack checkout.' });
      }
      const parsedAmount = Math.round(Number(amountMinor));
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({ error: 'Payment amount must be a positive integer.' });
      }

      const allowedCurrencies = new Set(['KES', 'USD', 'NGN', 'GHS', 'ZAR']);
      const safeCurrency = allowedCurrencies.has(String(currency).toUpperCase())
        ? String(currency).toUpperCase()
        : 'KES';

      const reference = `BG-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const paystackSecret = getPaystackSecret();

      if (paystackSecret) {
        const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${paystackSecret}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            amount: parsedAmount,
            currency: safeCurrency,
            reference,
            channels: channel === 'mpesa' ? ['mobile_money'] : ['card', 'mobile_money', 'bank'],
            metadata: {
              purpose: cleanText(purpose, 80),
              ...metadata,
            },
          }),
        });

        const data = (await paystackRes.json()) as {
          status?: boolean;
          message?: string;
          data?: { authorization_url?: string; access_code?: string; reference?: string };
        };

        if (!paystackRes.ok || !data.status) {
          return res.status(502).json({
            error: data.message || 'Paystack initialization failed.',
          });
        }

        const liveRef = data.data?.reference || reference;
        payflowLedger.unshift({
          id: `pf-${Date.now()}`,
          reference: liveRef,
          purpose: cleanText(purpose, 80) || 'Paystack checkout',
          amountMinor: parsedAmount,
          currency: safeCurrency,
          channel: channel === 'mpesa' ? 'M-Pesa' : 'M-Pesa / Card / Bank',
          mode: 'live',
          status: 'Initialized',
          createdAt: new Date().toISOString(),
        });

        return res.json({
          mode: 'live',
          reference: liveRef,
          authorizationUrl: data.data?.authorization_url || null,
          accessCode: data.data?.access_code || null,
          currency: safeCurrency,
          amountMinor: parsedAmount,
        });
      }

      payflowLedger.unshift({
        id: `pf-${Date.now()}`,
        reference,
        purpose: cleanText(purpose, 80) || 'Paystack checkout',
        amountMinor: parsedAmount,
        currency: safeCurrency,
        channel: channel === 'mpesa' ? 'M-Pesa' : 'M-Pesa / Card / Bank',
        mode: 'sandbox_preview',
        status: 'Initialized',
        createdAt: new Date().toISOString(),
      });

      return res.json({
        mode: 'sandbox_preview',
        reference,
        authorizationUrl: null,
        accessCode: `SANDBOX_${reference}`,
        currency: safeCurrency,
        amountMinor: parsedAmount,
        note: 'Paystack sandbox preview active. Add PAYSTACK_SECRET_KEY in environment settings for live transactions.',
      });
    } catch (error) {
      console.error('Paystack initialize error:', error);
      return res.status(500).json({ error: 'Unable to initialize Paystack checkout.' });
    }
  });

  app.post('/api/paystack/verify', paystackLimiter, async (req, res) => {
    try {
      const { reference } = req.body || {};
      if (!reference || typeof reference !== 'string' || reference.trim().length < 5) {
        return res.status(400).json({ error: 'Valid Paystack transaction reference is required.' });
      }

      const safeRef = reference.trim().slice(0, 80);
      const paystackSecret = getPaystackSecret();

      if (paystackSecret && !safeRef.startsWith('BG-')) {
        const verifyRes = await fetch(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(safeRef)}`,
          {
            headers: {
              Authorization: `Bearer ${paystackSecret}`,
            },
          }
        );
        const data = (await verifyRes.json()) as {
          status?: boolean;
          message?: string;
          data?: { status?: string; reference?: string; amount?: number; currency?: string };
        };
        if (!verifyRes.ok || !data.status) {
          return res.status(502).json({ error: data.message || 'Paystack verification failed.' });
        }
        const entry = payflowLedger.find((e) => e.reference === safeRef);
        if (entry && data.data?.status === 'success') entry.status = 'Verified';

        return res.json({
          mode: 'live',
          verified: data.data?.status === 'success',
          status: data.data?.status || 'unknown',
          reference: data.data?.reference || safeRef,
          amountMinor: data.data?.amount || 0,
          currency: data.data?.currency || 'KES',
        });
      }

      const entry = payflowLedger.find((e) => e.reference === safeRef);
      if (entry) entry.status = 'Verified';

      return res.json({
        mode: 'sandbox_preview',
        verified: true,
        status: 'success',
        reference: safeRef,
      });
    } catch (error) {
      console.error('Paystack verify error:', error);
      return res.status(500).json({ error: 'Unable to verify Paystack transaction.' });
    }
  });

  // ============================================================================
  // CTO ADMIN AUTH & REAL CRUD ENDPOINTS (RATE-LIMITED + SERVER-VERIFIED)
  // ============================================================================
  const adminLimiter = createRateLimiter(RATE_LIMIT_RULES[2]);

  app.get('/api/admin/auth/status', adminLimiter, (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = token ? adminAuth.sessions.get(token) : null;
    const isAuthenticated = Boolean(session && session.expiresAt > Date.now());
    const envConfigured = Boolean(getEnvAdminPasscode());
    const needsSetup = !envConfigured && !adminAuth.claimedHash;

    res.json({
      isAuthenticated,
      needsSetup,
      authSource: envConfigured ? 'env' : adminAuth.claimedHash ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/auth/claim', adminLimiter, (req, res) => {
    if (getEnvAdminPasscode() || adminAuth.claimedHash) {
      return res.status(409).json({
        error: 'CTO Admin passphrase is already configured. Sign in with your passphrase.',
      });
    }
    const { passcode } = req.body || {};
    if (typeof passcode !== 'string' || passcode.trim().length < 6) {
      return res.status(400).json({ error: 'Please choose a passphrase of at least 6 characters.' });
    }
    const { hashHex, saltHex } = hashPasscode(passcode.trim());
    adminAuth.claimedHash = hashHex;
    adminAuth.claimedSalt = saltHex;
    const token = issueAdminSession();
    return res.json({ token, message: 'CTO Admin passphrase set and workspace unlocked.' });
  });

  app.post('/api/admin/auth/login', adminLimiter, (req, res) => {
    if (!getEnvAdminPasscode() && !adminAuth.claimedHash) {
      return res.status(400).json({ error: 'No CTO Admin passphrase set yet. Claim access first.' });
    }
    const { passcode } = req.body || {};
    if (typeof passcode !== 'string' || !verifyPasscode(passcode.trim())) {
      return res.status(401).json({ error: 'Incorrect CTO Admin passphrase.' });
    }
    const token = issueAdminSession();
    return res.json({ token });
  });

  app.post('/api/admin/auth/logout', adminLimiter, (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) adminAuth.sessions.delete(token);
    res.json({ ok: true });
  });

  // CRUD: Roles & Permissions
  app.get('/api/admin/roles', adminLimiter, requireCtoAdmin, (_req, res) => {
    res.json({ roles: platformRoles });
  });

  app.patch('/api/admin/roles/:roleId', adminLimiter, requireCtoAdmin, (req, res) => {
    const role = platformRoles.find((r) => r.id === req.params.roleId);
    if (!role) {
      return res.status(404).json({ error: 'Role not found.' });
    }
    const {
      canCreateProjects,
      canApproveStages,
      canManageListings,
      canViewPrivateContacts,
      approvalCapKes,
    } = req.body || {};

    if (typeof canCreateProjects === 'boolean') role.canCreateProjects = canCreateProjects;
    if (typeof canApproveStages === 'boolean') role.canApproveStages = canApproveStages;
    if (typeof canManageListings === 'boolean') role.canManageListings = canManageListings;
    if (typeof canViewPrivateContacts === 'boolean') role.canViewPrivateContacts = canViewPrivateContacts;
    if (typeof approvalCapKes === 'number' && Number.isFinite(approvalCapKes) && approvalCapKes >= 0) {
      role.approvalCapKes = Math.round(approvalCapKes);
    }

    return res.json({ role });
  });

  // CRUD: Platform Records (Pros, Supply, Homes, Projects)
  app.get('/api/admin/records', adminLimiter, requireCtoAdmin, (req, res) => {
    const resource = cleanText(req.query.resource, 20);
    const search = cleanText(req.query.search, 80).toLowerCase();
    const filtered = platformRecords.filter((rec) => {
      if (resource && resource !== 'all' && rec.resource !== resource) return false;
      if (search) {
        const hay = `${rec.title} ${rec.category} ${rec.location}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    res.json({ records: filtered });
  });

  app.post('/api/admin/records', adminLimiter, requireCtoAdmin, (req, res) => {
    const { resource, title, category, location, priceDisplay, status, contactMasked } = req.body || {};
    const validResources = new Set<CrudResourceType>(['pro', 'supply', 'home', 'project']);
    if (!validResources.has(resource)) {
      return res.status(400).json({ error: 'Select a valid listing type (pro, supply, home, or project).' });
    }
    const cleanTitle = cleanText(title, 120);
    const cleanCategory = cleanText(category, 80);
    const cleanLocation = cleanText(location, 80);
    const cleanPrice = cleanText(priceDisplay, 60);
    if (!cleanTitle || !cleanCategory || !cleanLocation || !cleanPrice) {
      return res.status(400).json({ error: 'Title, category, location, and price are required.' });
    }
    const safeStatus =
      status === 'Pending Review' || status === 'Paused' ? status : 'Active';

    const created: PlatformCrudRecord = {
      id: `rec-${resource}-${Date.now()}`,
      resource,
      title: cleanTitle,
      category: cleanCategory,
      location: cleanLocation,
      priceDisplay: cleanPrice,
      status: safeStatus,
      contactMasked: contactMasked !== false,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    platformRecords.unshift(created);
    return res.status(201).json({ record: created });
  });

  app.patch('/api/admin/records/:id', adminLimiter, requireCtoAdmin, (req, res) => {
    const idx = platformRecords.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    const current = platformRecords[idx];
    const { title, category, location, priceDisplay, status, contactMasked } = req.body || {};

    if (typeof title === 'string' && cleanText(title, 120)) current.title = cleanText(title, 120);
    if (typeof category === 'string' && cleanText(category, 80)) current.category = cleanText(category, 80);
    if (typeof location === 'string' && cleanText(location, 80)) current.location = cleanText(location, 80);
    if (typeof priceDisplay === 'string' && cleanText(priceDisplay, 60)) {
      current.priceDisplay = cleanText(priceDisplay, 60);
    }
    if (status === 'Active' || status === 'Pending Review' || status === 'Paused') {
      current.status = status;
    }
    if (typeof contactMasked === 'boolean') {
      current.contactMasked = contactMasked;
    }
    current.updatedAt = new Date().toISOString().split('T')[0];

    return res.json({ record: current });
  });

  app.delete('/api/admin/records/:id', adminLimiter, requireCtoAdmin, (req, res) => {
    const idx = platformRecords.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    const [removed] = platformRecords.splice(idx, 1);
    return res.json({ deletedId: removed.id });
  });

  // CTO Payflow Ledger
  app.get('/api/admin/payflow', adminLimiter, requireCtoAdmin, (_req, res) => {
    res.json({
      paystackLiveConfigured: Boolean(getPaystackSecret()),
      events: payflowLedger.slice(0, 25),
    });
  });

  const httpServer = http.createServer(app);

  // Serve Vite middleware in dev, or built /dist static assets in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BuildGrid server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
