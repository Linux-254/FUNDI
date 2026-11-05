/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Unit tests for pure escrow-core package.
 */

import { computeWaterfall, DEFAULT_KENYA_WATERFALL_RULES } from '../src/waterfall';
import { transitionMilestone } from '../src/milestoneMachine';
import { createDoubleEntryBatch } from '../src/ledger';

export function runEscrowCoreTests() {
  const results: { test: string; passed: boolean; details?: string }[] = [];

  // Test 1: Zero amount
  try {
    const res = computeWaterfall(0, DEFAULT_KENYA_WATERFALL_RULES);
    const passed = res.isBalanced && res.totalDistributedMinorUnits === 0;
    results.push({ test: 'Waterfall zero amount', passed });
  } catch (err: any) {
    results.push({ test: 'Waterfall zero amount', passed: false, details: err.message });
  }

  // Test 2: Odd minor units largest remainder test (e.g. 100,001 cents)
  try {
    const oddAmount = 100001; // e.g. KES 1,000.01
    const res = computeWaterfall(oddAmount, DEFAULT_KENYA_WATERFALL_RULES);
    const sumAdjusted = res.slices.reduce((acc, s) => acc + s.adjustedShareMinorUnits, 0);
    const passed = res.isBalanced && sumAdjusted === oddAmount && res.unallocatedMinorUnits === 0;
    results.push({ test: 'Waterfall odd amount largest-remainder test (100,001)', passed });
  } catch (err: any) {
    results.push({ test: 'Waterfall odd amount', passed: false, details: err.message });
  }

  // Test 3: Realistic milestone KES 2,500,000.00 (250,000,000 minor units)
  try {
    const milestoneAmount = 250000000;
    const res = computeWaterfall(milestoneAmount, DEFAULT_KENYA_WATERFALL_RULES);
    const sumAdjusted = res.slices.reduce((acc, s) => acc + s.adjustedShareMinorUnits, 0);
    const passed = res.isBalanced && sumAdjusted === milestoneAmount;
    results.push({ test: 'Waterfall realistic KES 2.5M milestone', passed });
  } catch (err: any) {
    results.push({ test: 'Waterfall realistic milestone', passed: false, details: err.message });
  }

  // Test 4: State Machine - Valid flow: DRAFT -> DEPOSITED -> LOCKED -> SUBMITTED -> IN_INSPECTION -> APPROVED -> RELEASED
  try {
    let t = transitionMilestone('DRAFT', { type: 'DEPOSIT', amount: 100, payerId: 'user1', reference: 'ref1' });
    let passed = t.success && t.nextState === 'DEPOSITED';

    t = transitionMilestone('DEPOSITED', { type: 'LOCK', contractId: 'c1' });
    passed = passed && t.success && t.nextState === 'LOCKED';

    t = transitionMilestone('LOCKED', { type: 'SUBMIT_WORK', contractorId: 'cont1', deliverables: ['doc1'] });
    passed = passed && t.success && t.nextState === 'SUBMITTED';

    t = transitionMilestone('SUBMITTED', { type: 'START_INSPECTION', inspectorId: 'insp1', role: 'QS' });
    passed = passed && t.success && t.nextState === 'IN_INSPECTION';

    t = transitionMilestone('IN_INSPECTION', { type: 'APPROVE', approverId: 'insp1', signoffDoc: 'sign.pdf' });
    passed = passed && t.success && t.nextState === 'APPROVED';

    t = transitionMilestone('APPROVED', { type: 'RELEASE', triggeredBy: 'vault' });
    passed = passed && t.success && t.nextState === 'RELEASED';

    results.push({ test: 'Milestone State Machine happy path', passed });
  } catch (err: any) {
    results.push({ test: 'Milestone State Machine happy path', passed: false, details: err.message });
  }

  // Test 5: State Machine - Illegal transition rejected
  try {
    const t = transitionMilestone('DRAFT', { type: 'RELEASE', triggeredBy: 'hacker' });
    const passed = !t.success && t.nextState === 'DRAFT';
    results.push({ test: 'Milestone State Machine illegal transition blocked', passed });
  } catch (err: any) {
    results.push({ test: 'Milestone State Machine illegal transition', passed: false, details: err.message });
  }

  // Test 6: Ledger double entry balance
  try {
    const batch = createDoubleEntryBatch('batch-101', 'ref-milestone-3', 'KES', [
      {
        debitAccount: 'ESCROW_CUSTODY_CBK',
        creditAccount: 'CONTRACTOR_PAYABLE',
        amountMinorUnits: 200000000,
        memo: 'Contractor 80% disbursement',
      },
      {
        debitAccount: 'ESCROW_CUSTODY_CBK',
        creditAccount: 'VERIFIER_PAYABLE',
        amountMinorUnits: 25000000,
        memo: 'QS 10% inspection disbursement',
      },
    ]);
    const passed = batch.isBalanced && batch.totalDebitMinorUnits === batch.totalCreditMinorUnits;
    results.push({ test: 'Double-Entry Ledger reconciliation balanced', passed });
  } catch (err: any) {
    results.push({ test: 'Double-Entry Ledger', passed: false, details: err.message });
  }

  return results;
}
