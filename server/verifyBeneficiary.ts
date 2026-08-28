// Server-only module. Talks to the real Claude API using a server-side API key.
// Never import this from src/ — it must not be bundled into client code.
import Anthropic from '@anthropic-ai/sdk';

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

const MODEL = 'claude-sonnet-4-6';

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        'ANTHROPIC_API_KEY is not set. Add it to .env.local (see .env.example) and restart the dev server.'
      );
    }
    client = new Anthropic();
  }
  return client;
}

const VERIFICATION_TOOL: Anthropic.Tool = {
  name: 'record_verification_result',
  description:
    'Record the structured result of comparing enumerator-recorded beneficiary data against what the beneficiary actually said in a verification call transcript.',
  input_schema: {
    type: 'object',
    properties: {
      fields: {
        type: 'array',
        description: 'One entry per compared field (name, phone, address, household size).',
        items: {
          type: 'object',
          properties: {
            fieldName: { type: 'string' },
            enumeratorValue: {
              type: 'string',
              description: 'The value as recorded by the field enumerator.',
            },
            beneficiaryStatedValue: {
              type: 'string',
              description:
                "The value as the beneficiary actually stated it, in your own words based on the transcript (e.g. interpret 'five of us dey house' as household size 5).",
            },
            match: {
              type: 'boolean',
              description: 'Whether the beneficiary-stated value matches the enumerator-recorded value.',
            },
            note: {
              type: 'string',
              description:
                'One plain-language sentence. If it matches, briefly confirm. If it mismatches, explain the discrepancy.',
            },
          },
          required: ['fieldName', 'enumeratorValue', 'beneficiaryStatedValue', 'match', 'note'],
          additionalProperties: false,
        },
      },
      officerNote: {
        type: 'string',
        description:
          'A short officer-facing summary (1-2 sentences) of the overall verification outcome for administrative review, written in plain English regardless of the transcript language.',
      },
    },
    required: ['fields', 'officerNote'],
    additionalProperties: false,
  },
};

const SYSTEM_PROMPT = `You are a verification analyst for VerifyNG, a Nigerian federal cash transfer program's beneficiary verification system.

You will be given the data a field enumerator originally recorded for a beneficiary, and a transcript of what the beneficiary said during an outbound verification phone call. The beneficiary may speak in Nigerian Pidgin English, mix Pidgin with standard English, or phrase things indirectly.

Your job is to compare each enumerator-recorded field (Full Name, Phone Number, Residential Address, Household Size) against what the beneficiary actually stated, using genuine comprehension rather than exact string matching. For example:
- "Na five of us dey house" means household size = 5.
- "I don relocate go [new address]" means the address has changed and no longer matches.
- Minor phrasing, spelling, or formatting differences that don't change the underlying fact should still count as a match.

For each field, report the beneficiary's stated value as you understood it (not a copy of the enumerator's value), whether it matches, and a one-sentence plain-language note. Then write a short officer-facing summary of the overall result.

Call the record_verification_result tool with your findings. Do not include any text outside the tool call.`;

export async function verifyBeneficiaryWithClaude(
  enumeratorRecord: EnumeratorRecordInput,
  transcriptText: string
): Promise<AIVerificationResult> {
  if (!transcriptText || !transcriptText.trim()) {
    return {
      status: 'unreachable',
      fields: [],
      officerNote: 'Beneficiary could not be reached during this verification call attempt — no transcript was captured.',
    };
  }

  const userPrompt = `ENUMERATOR RECORD:
Full Name: ${enumeratorRecord.name}
Phone Number: ${enumeratorRecord.phone}
Residential Address: ${enumeratorRecord.address}
Household Size: ${enumeratorRecord.householdSize}

BENEFICIARY CALL TRANSCRIPT (what the beneficiary said, transcribed):
"""
${transcriptText}
"""

Compare the enumerator record against the transcript field by field and call record_verification_result.`;

  const anthropic = getClient();
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
    tools: [VERIFICATION_TOOL],
    tool_choice: { type: 'tool', name: 'record_verification_result' },
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use'
  );

  if (!toolUse) {
    throw new Error('Claude did not return a structured verification result.');
  }

  const parsed = toolUse.input as { fields: AIFieldResult[]; officerNote: string };
  const anyMismatch = parsed.fields.some((f) => !f.match);

  return {
    status: anyMismatch ? 'flagged' : 'verified',
    fields: parsed.fields,
    officerNote: parsed.officerNote,
  };
}
