import type { ReactNode } from 'react';

export type VerificationOutcome = 'verified' | 'flagged' | 'unreachable' | 'pending';

export type ScreenId = 
  | 'portal_login'
  | 'dashboard'
  | 'batch_uploads'
  | 'verification_queue'
  | 'reports'
  | 'enumerator_dashboard'
  | 'flagged_review';

export interface DiscrepancyField {
  fieldName: string;
  enumeratorValue: string;
  beneficiaryValue: string;
  match: boolean;
  /** One-sentence plain-language reasoning from Claude explaining the match/mismatch judgment. */
  note?: string;
}

export interface CallTranscriptMessage {
  speaker: 'agent' | 'beneficiary';
  speakerName: string;
  text: string;
  highlightKeyword?: string;
  timestamp: string;
}

export interface BeneficiaryRecord {
  id: string;
  name: string;
  phone: string;
  address: string;
  householdSize: number;
  occupation: string;
  enumeratorId: string;
  lastContactAttempt: string;
  expectedOutcome: 'verified' | 'flagged' | 'unreachable';
  currentStatus: VerificationOutcome;
  queueStatus: 'waiting' | 'ringing' | 'connected' | 'verifying' | 'completed' | 'unreachable';
  discrepancies?: DiscrepancyField[];
  transcript?: CallTranscriptMessage[];
  /** Pre-written mock text standing in for the not-yet-built telephony/STT layer. Fed to Claude as the beneficiary's actual words; absence simulates no answer. */
  simulatedTranscriptText?: string;
  /** Officer-facing summary written by Claude from the real verification call, not a hardcoded string. */
  aiOfficerNote?: string;
  primaryReason?: string;
  confidenceScore?: number;
  audioDuration?: string;
  resolutionStatus?: 'pending' | 'resolved' | 'escalated';
  resolutionNotes?: string;
  avatarColor?: string;
  avatarInitials?: string;
}

export interface ColumnDef<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
}
