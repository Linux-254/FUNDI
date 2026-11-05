/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI ESCROW CORE - Double-Entry Ledger Engine
 * Enforces sum(debits) === sum(credits) for every financial movement.
 */

import { LedgerEntry, AccountType, CurrencyCode } from './types';

export interface JournalBatch {
  batchId: string;
  referenceId: string;
  timestamp: string;
  currency: CurrencyCode;
  entries: LedgerEntry[];
  totalDebitMinorUnits: number;
  totalCreditMinorUnits: number;
  isBalanced: boolean;
}

export function createDoubleEntryBatch(
  batchId: string,
  referenceId: string,
  currency: CurrencyCode,
  transfers: Array<{
    debitAccount: AccountType;
    creditAccount: AccountType;
    amountMinorUnits: number;
    memo: string;
  }>
): JournalBatch {
  let totalDebit = 0;
  let totalCredit = 0;
  const timestamp = new Date().toISOString();

  const entries: LedgerEntry[] = transfers.map((t, index) => {
    totalDebit += t.amountMinorUnits;
    totalCredit += t.amountMinorUnits;

    return {
      id: `${batchId}-ent-${index + 1}`,
      transactionId: batchId,
      timestamp,
      debitAccount: t.debitAccount,
      creditAccount: t.creditAccount,
      amountMinorUnits: t.amountMinorUnits,
      currency,
      memo: t.memo,
      referenceId,
    };
  });

  return {
    batchId,
    referenceId,
    timestamp,
    currency,
    entries,
    totalDebitMinorUnits: totalDebit,
    totalCreditMinorUnits: totalCredit,
    isBalanced: totalDebit === totalCredit,
  };
}
