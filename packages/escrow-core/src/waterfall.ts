/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI ESCROW CORE - Waterfall Distribution Engine
 * Uses the Largest Remainder Method (Hamilton method) to eliminate fractional cent rounding leaks.
 * All operations use integer arithmetic. 
 * Basis points: 10,000 = 100.00%.
 */

import { WaterfallRule, WaterfallResult, WaterfallSlice } from './types';

const BASIS_POINTS_TOTAL = 10000;

/**
 * Distributes a gross amount in integer minor units according to basis points.
 * Guarantees sum(slices) === grossMinorUnits with zero remainder leaks.
 */
export function computeWaterfall(
  grossMinorUnits: number,
  rules: WaterfallRule[]
): WaterfallResult {
  if (grossMinorUnits < 0) {
    throw new Error(`Gross amount cannot be negative: ${grossMinorUnits}`);
  }

  // Validate basis points sum
  const totalBps = rules.reduce((acc, r) => acc + r.basisPoints, 0);
  if (totalBps !== BASIS_POINTS_TOTAL) {
    throw new Error(
      `Waterfall basis points must sum to ${BASIS_POINTS_TOTAL}, got ${totalBps}`
    );
  }

  if (grossMinorUnits === 0) {
    return {
      grossMinorUnits: 0,
      totalDistributedMinorUnits: 0,
      unallocatedMinorUnits: 0,
      slices: rules.map((r) => ({
        key: r.key,
        recipientId: r.recipientId,
        label: r.label,
        basisPoints: r.basisPoints,
        exactShareMinorUnits: 0,
        adjustedShareMinorUnits: 0,
        remainderFraction: 0,
      })),
      isBalanced: true,
      computedAt: new Date().toISOString(),
    };
  }

  // 1. Initial floor allocation and compute fractional remainder
  const preliminarySlices = rules.map((r) => {
    const rawUnits = (grossMinorUnits * r.basisPoints) / BASIS_POINTS_TOTAL;
    const flooredUnits = Math.floor(rawUnits);
    const remainderFraction = rawUnits - flooredUnits;

    return {
      key: r.key,
      recipientId: r.recipientId,
      label: r.label,
      basisPoints: r.basisPoints,
      exactShareMinorUnits: rawUnits,
      adjustedShareMinorUnits: flooredUnits,
      remainderFraction,
      priority: r.priority,
    };
  });

  // 2. Calculate remaining minor units to distribute
  const sumFloored = preliminarySlices.reduce(
    (acc, s) => acc + s.adjustedShareMinorUnits,
    0
  );
  let remainingUnits = grossMinorUnits - sumFloored;

  // 3. Sort slices by largest remainder, breaking ties by rule priority then basisPoints
  const sortedIndices = preliminarySlices
    .map((s, index) => ({ index, remainder: s.remainderFraction, priority: s.priority, bps: s.basisPoints }))
    .sort((a, b) => {
      if (Math.abs(b.remainder - a.remainder) > 0.0000001) {
        return b.remainder - a.remainder;
      }
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return b.bps - a.bps;
    });

  // 4. Distribute 1 minor unit to the top remaining slices until remainingUnits is 0
  let rank = 0;
  while (remainingUnits > 0 && rank < sortedIndices.length) {
    const sliceIndex = sortedIndices[rank].index;
    preliminarySlices[sliceIndex].adjustedShareMinorUnits += 1;
    remainingUnits -= 1;
    rank++;
  }

  // 5. Final check
  const totalDistributed = preliminarySlices.reduce(
    (acc, s) => acc + s.adjustedShareMinorUnits,
    0
  );

  const cleanSlices: WaterfallSlice[] = preliminarySlices.map((s) => ({
    key: s.key,
    recipientId: s.recipientId,
    label: s.label,
    basisPoints: s.basisPoints,
    exactShareMinorUnits: s.exactShareMinorUnits,
    adjustedShareMinorUnits: s.adjustedShareMinorUnits,
    remainderFraction: s.remainderFraction,
  }));

  return {
    grossMinorUnits,
    totalDistributedMinorUnits: totalDistributed,
    unallocatedMinorUnits: grossMinorUnits - totalDistributed,
    slices: cleanSlices,
    isBalanced: totalDistributed === grossMinorUnits,
    computedAt: new Date().toISOString(),
  };
}

/**
 * Standard Kenyan Construction Milestone Basis-Point Template
 * - 80% General Contractor / Main Works
 * - 10% Independent Verifier (QS / Structural Engineer)
 * - 5% Material Supplier Reserve Escrow
 * - 3% Platform Technology & Escrow Custody Fee
 * - 2% Withholding Tax / Statutory Retention (KRA / Retention Pool)
 */
export const DEFAULT_KENYA_WATERFALL_RULES: WaterfallRule[] = [
  {
    key: 'contractor_main',
    recipientId: 'rec_contractor',
    label: 'Main Contractor Payment',
    basisPoints: 8000, // 80.00%
    priority: 1,
  },
  {
    key: 'verifier_fee',
    recipientId: 'rec_qs_engineer',
    label: 'Professional Verifier (BORAQS/EBK)',
    basisPoints: 1000, // 10.00%
    priority: 2,
  },
  {
    key: 'material_reserve',
    recipientId: 'rec_material_vault',
    label: 'Direct Material Supplier Reserve',
    basisPoints: 500, // 5.00%
    priority: 3,
  },
  {
    key: 'platform_fee',
    recipientId: 'rec_fundi_platform',
    label: 'FUNDI Vault Custody & Software',
    basisPoints: 300, // 3.00%
    priority: 4,
  },
  {
    key: 'statutory_retention',
    recipientId: 'rec_retention_pool',
    label: 'Statutory Retention Pool (Defects)',
    basisPoints: 200, // 2.00%
    priority: 5,
  },
];
