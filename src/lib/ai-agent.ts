// Client-side entry point for real AI verification. Calls the local /api/verify-beneficiary
// endpoint (see vite.config.ts), which runs the actual Claude API call server-side.

export interface EnumeratorRecordInput {
  name: string;
  phone: string;
  address: string;
  householdSize: number;
}

export interface AIFieldResult {
  fieldName: string;
  enumeratorValue: string;
  beneficiaryStatedValue: string;
  match: boolean;
  note: string;
}

export interface AIVerificationResult {
  status: 'verified' | 'flagged' | 'unreachable';
  fields: AIFieldResult[];
  officerNote: string;
}

/**
 * Sends the enumerator's recorded fields and a beneficiary call transcript to Claude for
 * genuine field-by-field reasoning (not string matching), and returns the structured
 * verification result: per-field match judgments, the beneficiary's stated values as
 * understood, and an officer-facing summary note.
 *
 * transcriptText === '' simulates an unanswered call and short-circuits to 'unreachable'
 * without making an API call.
 */
export async function verifyBeneficiary(
  enumeratorRecord: EnumeratorRecordInput,
  transcriptText: string
): Promise<AIVerificationResult> {
  const response = await fetch('/api/verify-beneficiary', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({enumeratorRecord, transcriptText}),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Verification request failed (${response.status})`);
  }

  return response.json();
}
