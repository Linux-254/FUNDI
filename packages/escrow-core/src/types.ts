/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI ESCROW CORE - Pure, deterministic escrow types and money structures.
 * All monetary amounts are integer minor units (e.g. Kenya Shillings Cents or USD Cents).
 * No floating point mathematics allowed.
 */

export type CurrencyCode = 'KES' | 'USD';

export type MinorUnits = bigint | number;

/**
 * 11-State Formal Milestone Lifecycle State Machine
 */
export type MilestoneState =
  | 'DRAFT'
  | 'DEPOSITED'
  | 'LOCKED'
  | 'SUBMITTED'
  | 'IN_INSPECTION'
  | 'APPROVED'
  | 'RELEASED'
  | 'DISPUTED'
  | 'FROZEN'
  | 'REFUNDED'
  | 'CANCELLED';

export type MilestoneEvent =
  | { type: 'DEPOSIT'; amount: MinorUnits; payerId: string; reference: string }
  | { type: 'LOCK'; contractId: string }
  | { type: 'SUBMIT_WORK'; contractorId: string; deliverables: string[] }
  | { type: 'START_INSPECTION'; inspectorId: string; role: 'QS' | 'ENGINEER' | 'ARCHITECT' }
  | { type: 'APPROVE'; approverId: string; signoffDoc: string }
  | { type: 'RELEASE'; triggeredBy: string }
  | { type: 'RAISE_DISPUTE'; claimantId: string; reason: string }
  | { type: 'RESOLVE_DISPUTE'; resolution: 'RELEASE_TO_CONTRACTOR' | 'REFUND_TO_OWNER' | 'SPLIT'; splitBasisPoints?: number }
  | { type: 'EMERGENCY_FREEZE'; adminId: string; reason: string }
  | { type: 'UNFREEZE'; adminId: string }
  | { type: 'REFUND'; toId: string; reason: string }
  | { type: 'CANCEL'; cancelledBy: string };

/**
 * Basis-point split breakdown rule
 * 10,000 basis points = 100.00%
 */
export interface WaterfallRule {
  key: string;
  recipientId: string;
  label: string;
  basisPoints: number; // e.g. 8500 = 85.00%
  minFeeMinorUnits?: number;
  priority: number; // lower number = calculated first
}

export interface WaterfallSlice {
  key: string;
  recipientId: string;
  label: string;
  basisPoints: number;
  exactShareMinorUnits: number;
  adjustedShareMinorUnits: number;
  remainderFraction: number;
}

export interface WaterfallResult {
  grossMinorUnits: number;
  totalDistributedMinorUnits: number;
  unallocatedMinorUnits: number;
  slices: WaterfallSlice[];
  isBalanced: boolean;
  computedAt: string;
}

/**
 * Double-entry ledger entry
 */
export type AccountType =
  | 'ESCROW_CUSTODY_CBK'
  | 'OWNER_CLEARING'
  | 'CONTRACTOR_PAYABLE'
  | 'VERIFIER_PAYABLE'
  | 'SAFETY_POOL'
  | 'MATERIAL_RESERVE'
  | 'PLATFORM_REVENUE'
  | 'WITHHOLDING_TAX_KRA';

export interface LedgerEntry {
  id: string;
  transactionId: string;
  timestamp: string;
  debitAccount: AccountType;
  creditAccount: AccountType;
  amountMinorUnits: number;
  currency: CurrencyCode;
  memo: string;
  referenceId: string;
}
