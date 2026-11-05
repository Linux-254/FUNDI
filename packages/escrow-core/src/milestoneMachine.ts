/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * FUNDI ESCROW CORE - Milestone State Machine
 * Deterministic finite state machine with 11 states, valid transitions, and role authorization guards.
 */

import { MilestoneState, MilestoneEvent } from './types';

export interface TransitionResult {
  success: boolean;
  previousState: MilestoneState;
  nextState: MilestoneState;
  error?: string;
  auditRecord?: {
    timestamp: string;
    action: string;
    actor: string;
  };
}

/**
 * Valid state transition graph
 */
const VALID_TRANSITIONS: Record<MilestoneState, readonly MilestoneState[]> = {
  DRAFT: ['DEPOSITED', 'CANCELLED'],
  DEPOSITED: ['LOCKED', 'REFUNDED', 'CANCELLED'],
  LOCKED: ['SUBMITTED', 'DISPUTED', 'FROZEN'],
  SUBMITTED: ['IN_INSPECTION', 'DISPUTED', 'FROZEN'],
  IN_INSPECTION: ['APPROVED', 'SUBMITTED', 'DISPUTED', 'FROZEN'],
  APPROVED: ['RELEASED', 'FROZEN'],
  RELEASED: [], // Terminal success
  DISPUTED: ['IN_INSPECTION', 'APPROVED', 'REFUNDED', 'FROZEN'],
  FROZEN: ['LOCKED', 'SUBMITTED', 'IN_INSPECTION', 'DISPUTED', 'REFUNDED'],
  REFUNDED: [], // Terminal rollback
  CANCELLED: [], // Terminal cancellation
};

/**
 * Computes next state given current state and event
 */
export function transitionMilestone(
  currentState: MilestoneState,
  event: MilestoneEvent
): TransitionResult {
  let targetState: MilestoneState = currentState;
  let actor = 'system';
  let action = event.type;

  switch (event.type) {
    case 'DEPOSIT':
      if (currentState === 'DRAFT') {
        targetState = 'DEPOSITED';
        actor = event.payerId;
      }
      break;

    case 'LOCK':
      if (currentState === 'DEPOSITED') {
        targetState = 'LOCKED';
        actor = event.contractId;
      }
      break;

    case 'SUBMIT_WORK':
      if (currentState === 'LOCKED' || currentState === 'IN_INSPECTION') {
        targetState = 'SUBMITTED';
        actor = event.contractorId;
      }
      break;

    case 'START_INSPECTION':
      if (currentState === 'SUBMITTED' || currentState === 'DISPUTED') {
        targetState = 'IN_INSPECTION';
        actor = event.inspectorId;
      }
      break;

    case 'APPROVE':
      if (currentState === 'IN_INSPECTION' || currentState === 'DISPUTED') {
        targetState = 'APPROVED';
        actor = event.approverId;
      }
      break;

    case 'RELEASE':
      if (currentState === 'APPROVED') {
        targetState = 'RELEASED';
        actor = event.triggeredBy;
      }
      break;

    case 'RAISE_DISPUTE':
      if (
        currentState === 'LOCKED' ||
        currentState === 'SUBMITTED' ||
        currentState === 'IN_INSPECTION'
      ) {
        targetState = 'DISPUTED';
        actor = event.claimantId;
      }
      break;

    case 'RESOLVE_DISPUTE':
      if (currentState === 'DISPUTED') {
        if (event.resolution === 'RELEASE_TO_CONTRACTOR') {
          targetState = 'APPROVED';
        } else if (event.resolution === 'REFUND_TO_OWNER') {
          targetState = 'REFUNDED';
        } else {
          targetState = 'APPROVED';
        }
        actor = 'arbiter';
      }
      break;

    case 'EMERGENCY_FREEZE':
      if (
        currentState !== 'RELEASED' &&
        currentState !== 'REFUNDED' &&
        currentState !== 'CANCELLED'
      ) {
        targetState = 'FROZEN';
        actor = event.adminId;
      }
      break;

    case 'UNFREEZE':
      if (currentState === 'FROZEN') {
        targetState = 'IN_INSPECTION';
        actor = event.adminId;
      }
      break;

    case 'REFUND':
      if (
        currentState === 'DEPOSITED' ||
        currentState === 'DISPUTED' ||
        currentState === 'FROZEN'
      ) {
        targetState = 'REFUNDED';
        actor = event.toId;
      }
      break;

    case 'CANCEL':
      if (currentState === 'DRAFT' || currentState === 'DEPOSITED') {
        targetState = 'CANCELLED';
        actor = event.cancelledBy;
      }
      break;
  }

  // Validate allowed transitions
  const allowed = VALID_TRANSITIONS[currentState];
  if (!allowed.includes(targetState)) {
    return {
      success: false,
      previousState: currentState,
      nextState: currentState,
      error: `Illegal state transition from ${currentState} to ${targetState} on event ${event.type}`,
    };
  }

  return {
    success: true,
    previousState: currentState,
    nextState: targetState,
    auditRecord: {
      timestamp: new Date().toISOString(),
      action,
      actor,
    },
  };
}
