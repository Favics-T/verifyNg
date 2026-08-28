import { BeneficiaryRecord } from '../types';

export interface ParsedCsvRow {
  citizenId: string;
  name: string;
  phone: string;
  address: string;
  householdSize: number;
  occupation?: string;
  enumeratorId?: string;
  status?: 'synced' | 'pending_ai_check' | 'correction_req';
  expectedOutcome?: 'verified' | 'flagged' | 'unreachable';
}

/**
 * Parses raw CSV text into structured rows with intelligent column header matching.
 */
export function parseBeneficiaryCsv(csvContent: string): ParsedCsvRow[] {
  const lines = csvContent
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length <= 1) {
    return [];
  }

  // Parse header line (handling quoted commas if needed)
  const headerLine = lines[0];
  const headers = splitCsvLine(headerLine).map((h) => h.toLowerCase().replace(/[^a-z0-9_]/g, ''));

  // Header index resolution
  const nameIdx = headers.findIndex((h) => h.includes('name') || h.includes('citizen') || h.includes('beneficiary'));
  const phoneIdx = headers.findIndex((h) => h.includes('phone') || h.includes('mobile') || h.includes('tel') || h.includes('number'));
  const addressIdx = headers.findIndex((h) => h.includes('address') || h.includes('location') || h.includes('ward') || h.includes('lga') || h.includes('state'));
  const idIdx = headers.findIndex((h) => h.includes('id') || h.includes('nin') || h.includes('code') || h.includes('serial'));
  const householdIdx = headers.findIndex((h) => h.includes('house') || h.includes('size') || h.includes('dep') || h.includes('family'));
  const occupationIdx = headers.findIndex((h) => h.includes('job') || h.includes('occ') || h.includes('trade') || h.includes('work'));
  const enumIdx = headers.findIndex((h) => h.includes('enum') || h.includes('agent') || h.includes('officer'));

  const parsedRows: ParsedCsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i];
    const cells = splitCsvLine(rawLine);
    if (cells.length === 0 || cells.every((c) => c.trim() === '')) continue;

    const name = nameIdx !== -1 && cells[nameIdx] ? cells[nameIdx].trim() : `Beneficiary ${i}`;
    const phone = phoneIdx !== -1 && cells[phoneIdx] ? formatNigerianPhone(cells[phoneIdx].trim()) : `+234 80${Math.floor(10000000 + Math.random() * 90000000)}`;
    const address = addressIdx !== -1 && cells[addressIdx] ? cells[addressIdx].trim() : 'Lagos South, Ward 04';
    const citizenId = idIdx !== -1 && cells[idIdx] ? cells[idIdx].trim() : `NG-${Math.floor(1000 + Math.random() * 9000)}-${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i * 3) % 26))}`;
    const householdSize = householdIdx !== -1 && cells[householdIdx] ? parseInt(cells[householdIdx], 10) || 4 : Math.floor(2 + Math.random() * 6);
    const occupation = occupationIdx !== -1 && cells[occupationIdx] ? cells[occupationIdx].trim() : 'Smallholder Trader';
    const enumeratorId = enumIdx !== -1 && cells[enumIdx] ? cells[enumIdx].trim() : 'ENUM-042';

    // Assign realistic verification variance for testing
    const statusRandom = Math.random();
    const status: 'synced' | 'pending_ai_check' | 'correction_req' =
      statusRandom > 0.65 ? 'synced' : statusRandom > 0.25 ? 'pending_ai_check' : 'correction_req';

    const expectedOutcome =
      status === 'correction_req' ? 'flagged' : status === 'synced' ? 'verified' : 'verified';

    parsedRows.push({
      citizenId,
      name,
      phone,
      address,
      householdSize,
      occupation,
      enumeratorId,
      status,
      expectedOutcome,
    });
  }

  return parsedRows;
}

/**
 * Splits a CSV line taking quotes into account
 */
function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if ((char === ',' || char === '\t' || char === ';') && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Normalizes phone numbers to standard format (+234 80X XXX XXXX)
 */
function formatNigerianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('234') && digits.length === 13) {
    return `+234 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `+234 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `+234 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return raw || '+234 803 123 4567';
}

/**
 * Converts a ParsedCsvRow into a full BeneficiaryRecord
 */
export function convertToBeneficiaryRecord(row: ParsedCsvRow, index: number): BeneficiaryRecord {
  const colors = [
    'bg-blue-100 text-blue-900 border border-blue-300',
    'bg-emerald-100 text-emerald-900 border border-emerald-300',
    'bg-purple-100 text-purple-900 border border-purple-300',
    'bg-amber-100 text-amber-900 border border-amber-300',
    'bg-teal-100 text-teal-900 border border-teal-300',
  ];

  const initials = row.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return {
    id: row.citizenId,
    name: row.name,
    phone: row.phone,
    address: row.address,
    householdSize: row.householdSize,
    occupation: row.occupation || 'Farmer / Trader',
    enumeratorId: row.enumeratorId || 'ENUM-042',
    lastContactAttempt: 'Pending verification call',
    expectedOutcome: row.expectedOutcome || 'verified',
    currentStatus: 'pending',
    queueStatus: 'waiting',
    confidenceScore: row.expectedOutcome === 'flagged' ? 45 : 94,
    avatarColor: colors[index % colors.length],
    avatarInitials: initials,
    primaryReason:
      row.expectedOutcome === 'flagged'
        ? 'Address mismatch between enumerator GPS and verbal confirmation'
        : undefined,
  };
}

/**
 * Generates ready-to-download sample CSV template string
 */
export function generateSampleCsv(): string {
  return `Citizen ID,Full Name,Phone Number,Residential Address,Household Size,Occupation,Enumerator ID
NG-8472-AB,Amina Bello,+234 803 451 9021,"Lagos Island, Ward 04, Lagos",4,Market Trader,ENUM-042
NG-9931-CX,Chukwudi Okafor,+234 802 319 8840,"Broad Street, Lagos Island",5,Artisan,ENUM-042
NG-2204-KL,Fatima Yusuf,+234 814 559 1204,"Surulere, Ward F, Lagos",6,Caterer,ENUM-018
NG-1055-MP,Oluwatobi Ojo,+234 809 112 3456,"Adeniran Ogunsanya, Surulere",3,Driver,ENUM-018
NG-3829-RT,Babajide Sanwo,+234 805 678 1234,"Ikeja GRA, Lagos",4,Civil Servant,ENUM-042
NG-7412-ZY,Zainab Abubakar,+234 813 901 2345,"Nassarawa Ward, Kano",7,Farmer,ENUM-KN-012
NG-5619-WE,Emeka Nwosu,+234 802 789 3456,"Ogui Road, Enugu North",5,Shop Owner,ENUM-018
NG-9014-HQ,Halima Danjuma,+234 818 234 5678,"Gwagwalada Area Council, FCT",4,Teacher,ENUM-KD-004`;
}
