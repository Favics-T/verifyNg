import React, { useState, useRef } from 'react';
import {
  RefreshCw,
  Plus,
  CheckCheck,
  CloudOff,
  ClipboardList,
  FileText,
  UploadCloud,
  CheckCircle2,
  Table2,
  ArrowRight,
  Check,
  Clock,
  AlertTriangle,
  X,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  Download,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { BeneficiaryRecord, ScreenId } from '../types';
import {
  parseBeneficiaryCsv,
  convertToBeneficiaryRecord,
  generateSampleCsv,
} from '../utils/csvParser';

export interface SubmissionItem {
  id: string;
  citizenId: string;
  name: string;
  timestamp: string;
  location: string;
  status: 'synced' | 'pending_ai_check' | 'correction_req';
  phone?: string;
  householdSize?: number;
}

const INITIAL_SUBMISSIONS: SubmissionItem[] = [
  {
    id: 'sub-1',
    citizenId: 'NG-8472-AB',
    name: 'Amina Bello',
    timestamp: '10:42 AM',
    location: 'Lagos Island, W...',
    status: 'synced',
    phone: '+234 803 451 9021',
    householdSize: 4,
  },
  {
    id: 'sub-2',
    citizenId: 'NG-9931-CX',
    name: 'Chukwudi Okafor',
    timestamp: '09:15 AM',
    location: 'Lagos Island, W...',
    status: 'pending_ai_check',
    phone: '+234 802 319 8840',
    householdSize: 5,
  },
  {
    id: 'sub-3',
    citizenId: 'NG-2204-KL',
    name: 'Fatima Yusuf',
    timestamp: 'Yesterday',
    location: 'Surulere, Ward F',
    status: 'correction_req',
    phone: '+234 814 559 1204',
    householdSize: 6,
  },
  {
    id: 'sub-4',
    citizenId: 'NG-1055-MP',
    name: 'Oluwatobi Ojo',
    timestamp: 'Yesterday',
    location: 'Surulere, Ward B',
    status: 'synced',
    phone: '+234 809 112 3456',
    householdSize: 3,
  },
];

interface DashboardScreenProps {
  beneficiaries: BeneficiaryRecord[];
  onNavigate: (screen: ScreenId) => void;
  onSelectBeneficiaryForReview: (beneficiary: BeneficiaryRecord) => void;
  onShowToast: (message: string) => void;
  onAddBeneficiariesBatch?: (records: BeneficiaryRecord[], fileName?: string) => void;
  onAddBeneficiary?: (record: BeneficiaryRecord) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  beneficiaries,
  onNavigate,
  onSelectBeneficiaryForReview,
  onShowToast,
  onAddBeneficiariesBatch,
  onAddBeneficiary,
}) => {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>(INITIAL_SUBMISSIONS);
  const [submissionsCount, setSubmissionsCount] = useState(42);
  const [pendingSyncCount, setPendingSyncCount] = useState(7);
  const [assignedTasksCount, setAssignedTasksCount] = useState(15);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [syncedFile, setSyncedFile] = useState({
    name: 'zone_14_batch_a.csv',
    time: 'Synced successfully • 2 mins ago',
    recordCount: 4,
  });

  // Modal for new household entry
  const [isNewEntryModalOpen, setIsNewEntryModalOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newLocation, setNewLocation] = useState('Lagos Island, Ward 04');
  const [newHouseholdSize, setNewHouseholdSize] = useState('4');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync handler
  const handleSyncAllData = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setPendingSyncCount(0);
      setSubmissions((prev) =>
        prev.map((item) => ({
          ...item,
          status: item.status === 'pending_ai_check' ? 'synced' : item.status,
        }))
      );
      setSyncedFile({
        name: 'zone_14_live_telemetry.csv',
        time: 'Synced successfully • Just now',
        recordCount: submissions.length,
      });
      onShowToast('All offline records synchronized with National Social Register cloud.');
    }, 850);
  };

  // Add Household Entry manually
  const handleCreateHousehold = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const citizenId = `NG-${randomNum}-LK`;
    const newRecord: SubmissionItem = {
      id: `sub-${Date.now()}`,
      citizenId,
      name: newFullName.trim(),
      timestamp: 'Just now',
      location: newLocation,
      status: 'pending_ai_check',
      phone: newPhone || '+234 803 000 1234',
      householdSize: parseInt(newHouseholdSize, 10) || 4,
    };

    setSubmissions((prev) => [newRecord, ...prev]);
    setSubmissionsCount((prev) => prev + 1);
    setAssignedTasksCount((prev) => Math.max(0, prev - 1));

    if (onAddBeneficiary) {
      onAddBeneficiary({
        id: citizenId,
        name: newFullName.trim(),
        phone: newPhone || '+234 803 000 1234',
        address: newLocation,
        householdSize: parseInt(newHouseholdSize, 10) || 4,
        occupation: 'Self-employed / Trader',
        enumeratorId: 'ENUM-042',
        lastContactAttempt: 'Just recorded',
        expectedOutcome: 'verified',
        currentStatus: 'pending',
        queueStatus: 'waiting',
        confidenceScore: 95,
        avatarColor: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
        avatarInitials: newFullName.trim().slice(0, 2).toUpperCase(),
      });
    }

    setIsNewEntryModalOpen(false);
    setNewFullName('');
    setNewPhone('');
    onShowToast(`Household entry for ${newRecord.name} recorded & queued for AI check.`);
  };

  // Process and ingest parsed CSV data
  const processCsvText = (csvText: string, fileName: string) => {
    setIsUploading(true);
    setUploadProgress(20);

    const timer1 = setTimeout(() => setUploadProgress(65), 200);
    const timer2 = setTimeout(() => setUploadProgress(90), 450);

    setTimeout(() => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsUploading(false);
      setUploadProgress(null);

      const parsedRows = parseBeneficiaryCsv(csvText);
      if (parsedRows.length === 0) {
        onShowToast(`File ${fileName} was empty or could not be parsed.`);
        return;
      }

      // Convert to SubmissionItems
      const newSubmissions: SubmissionItem[] = parsedRows.map((r, i) => ({
        id: `csv-${Date.now()}-${i}`,
        citizenId: r.citizenId,
        name: r.name,
        timestamp: 'Just now',
        location: r.address,
        status: r.status || 'pending_ai_check',
        phone: r.phone,
        householdSize: r.householdSize,
      }));

      // Convert to BeneficiaryRecords
      const newBeneficiaries: BeneficiaryRecord[] = parsedRows.map((r, i) =>
        convertToBeneficiaryRecord(r, i)
      );

      setSubmissions((prev) => [...newSubmissions, ...prev]);
      setSubmissionsCount((prev) => prev + parsedRows.length);
      setPendingSyncCount((prev) => prev + parsedRows.filter((p) => p.status === 'pending_ai_check').length);

      if (onAddBeneficiariesBatch) {
        onAddBeneficiariesBatch(newBeneficiaries, fileName);
      }

      setSyncedFile({
        name: fileName,
        time: `Synced successfully • Just now (${parsedRows.length} records)`,
        recordCount: parsedRows.length,
      });

      onShowToast(`Successfully imported ${parsedRows.length} records from ${fileName}.`);
    }, 700);
  };

  // File Upload via HTML input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        processCsvText(text, file.name);
      }
    };
    reader.onerror = () => {
      onShowToast(`Failed to read file ${file.name}`);
    };
    reader.readAsText(file);

    // Reset input so re-selecting same file triggers onChange
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag and drop handler
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          processCsvText(text, file.name);
        }
      };
      reader.onerror = () => {
        onShowToast(`Failed to read file ${file.name}`);
      };
      reader.readAsText(file);
    }
  };

  // Download Sample Template CSV
  const handleDownloadSampleTemplate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const csvContent = generateSampleCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'national_social_register_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast('Sample CSV template downloaded successfully.');
  };

  // Quick Load Demo CSV Batch
  const handleLoadDemoBatch = (e: React.MouseEvent) => {
    e.stopPropagation();
    const sampleCsv = generateSampleCsv();
    processCsvText(sampleCsv, 'zone_14_lagos_field_batch.csv');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#050e1d] tracking-tight">
            Enumerator Workspace:{' '}
            <span className="font-extrabold text-[#050e1d]">Oluwaseun Adebayo</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
            Region: Lagos South • Zone: 14
          </p>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          {/* SYNC ALL DATA BUTTON */}
          <button
            type="button"
            onClick={handleSyncAllData}
            disabled={isSyncing}
            className="px-4 py-2 rounded-xl bg-[#dce8f8] hover:bg-[#cee0f7] text-[#051c38] text-[11px] font-extrabold uppercase tracking-wide border border-blue-200/60 shadow-2xs transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : 'text-[#051c38]'}`} />
            <div className="leading-tight text-left">
              <span>SYNC ALL DATA</span>
            </div>
          </button>

          {/* + NEW HOUSEHOLD ENTRY BUTTON */}
          <button
            type="button"
            onClick={() => setIsNewEntryModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#050e1d] hover:bg-[#0c1f3c] text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="tracking-wide uppercase text-[11px]">NEW HOUSEHOLD ENTRY</span>
          </button>
        </div>
      </div>

      {/* 2. THREE KPI METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: SUBMISSIONS TODAY */}
        <div className="bg-[#ebf4fd] rounded-2xl p-6 border border-blue-100/70 relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div>
            <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              SUBMISSIONS TODAY
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-black text-[#050e1d] tracking-tight">
                {submissionsCount}
              </span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                <span>↑ 12% vs yesterday</span>
              </span>
            </div>
          </div>

          {/* Watermark Icon */}
          <CheckCheck className="w-12 h-12 text-blue-200/50 absolute right-5 top-5 pointer-events-none" />
        </div>

        {/* Card 2: PENDING SYNC */}
        <div className="bg-[#ebf4fd] rounded-2xl p-6 border border-blue-100/70 relative overflow-hidden flex flex-col justify-between min-h-[120px]">
          <div>
            <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              PENDING SYNC
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-black text-[#dc2626] tracking-tight">
                {pendingSyncCount}
              </span>
              <span className="text-xs font-medium text-slate-500">
                records offline
              </span>
            </div>
          </div>

          {/* Watermark Icon */}
          <CloudOff className="w-12 h-12 text-rose-200/40 absolute right-5 top-5 pointer-events-none" />
        </div>

        {/* Card 3: FIELD TASKS ASSIGNED */}
        <div className="bg-[#050e1d] text-white rounded-2xl p-6 border border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[120px] shadow-sm">
          <div>
            <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              FIELD TASKS ASSIGNED
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-black text-white tracking-tight">
                {assignedTasksCount}
              </span>
              <span className="text-xs font-medium text-slate-300">
                households remaining
              </span>
            </div>
          </div>

          {/* Watermark Icon */}
          <ClipboardList className="w-12 h-12 text-slate-700/50 absolute right-5 top-5 pointer-events-none" />
        </div>
      </div>

      {/* 3. BOTTOM SECTION: QUICK UPLOAD (LEFT) & RECENT SUBMISSIONS (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Quick Upload */}
        <div className="lg:col-span-5 bg-[#ebf4fd] rounded-2xl p-6 border border-blue-100/70 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            {/* Header with Quick Actions */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#050e1d]" />
                  <h2 className="text-base font-extrabold text-[#050e1d]">Quick Upload</h2>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Drag and drop offline field data files (CSV/Excel) to initiate batch sync.
                </p>
              </div>

              {/* Download Sample Button */}
              <button
                type="button"
                onClick={handleDownloadSampleTemplate}
                title="Download Sample CSV Template"
                className="text-[11px] font-bold text-blue-800 hover:text-blue-950 bg-blue-100/70 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Template</span>
              </button>
            </div>

            {/* Drag and Drop Zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center flex flex-col items-center justify-center cursor-pointer transition-all relative overflow-hidden group ${
                isDragging
                  ? 'border-blue-600 bg-blue-50/80 scale-[1.01]'
                  : 'border-slate-300/90 bg-white/80 hover:bg-white hover:border-blue-500'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />

              {isUploading ? (
                <div className="py-4 space-y-3 flex flex-col items-center">
                  <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                  <div className="text-xs font-bold text-[#050e1d]">
                    Parsing & Ingesting Dataset...
                  </div>
                  {uploadProgress !== null && (
                    <div className="w-48 bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-blue-600 h-2 transition-all duration-300 rounded-full"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-11 h-11 rounded-full bg-white shadow-2xs border border-slate-200/80 flex items-center justify-center text-slate-700 group-hover:scale-110 group-hover:text-blue-600 transition-all">
                    <UploadCloud className="w-5 h-5 text-slate-800 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <div className="text-xs font-bold text-slate-900 mt-2.5">
                    Drag & Drop files here
                  </div>
                  <div className="text-xs font-semibold text-blue-700 hover:underline mt-0.5">
                    or <span className="underline font-bold">browse from computer</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Supports .CSV, .XLSX, .XLS (auto-normalizes phone numbers & NINs)
                  </p>
                </>
              )}
            </div>

            {/* Quick Demo Batch Loader Button */}
            <div className="flex items-center justify-between text-[11px] px-1 pt-1">
              <span className="text-slate-500">Need sample test records?</span>
              <button
                type="button"
                onClick={handleLoadDemoBatch}
                className="font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Load Demo Batch (8 Records)</span>
              </button>
            </div>
          </div>

          {/* Uploaded / Synced Status Pill */}
          <div className="bg-[#dce9f8] border border-blue-200/80 rounded-xl p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="leading-tight min-w-0">
                <div className="text-xs font-bold text-[#050e1d] truncate">
                  {syncedFile.name}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {syncedFile.time}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('verification_queue')}
              className="text-[10px] font-extrabold text-blue-800 hover:text-blue-950 bg-white/70 hover:bg-white px-2.5 py-1 rounded-lg border border-blue-200/80 transition-colors shrink-0 cursor-pointer"
            >
              View in Queue →
            </button>
          </div>
        </div>

        {/* Right Column: Recent Submissions */}
        <div className="lg:col-span-7 bg-[#ebf4fd] rounded-2xl p-6 border border-blue-100/70 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Table2 className="w-4 h-4 text-[#050e1d]" />
                <h2 className="text-base font-extrabold text-[#050e1d]">Recent Submissions</h2>
                <span className="text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-blue-200/60">
                  {submissions.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('verification_queue')}
                className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Submissions Table */}
            <div className="overflow-x-auto max-h-[320px] overflow-y-auto rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-[#ebf4fd] z-10 shadow-2xs">
                  <tr className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-blue-200/50">
                    <th className="pb-2.5 pt-1 px-3">CITIZEN ID</th>
                    <th className="pb-2.5 pt-1 px-3">NAME</th>
                    <th className="pb-2.5 pt-1 px-3">TIMESTAMP</th>
                    <th className="pb-2.5 pt-1 px-3">LOCATION</th>
                    <th className="pb-2.5 pt-1 px-3">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-200/40 text-slate-800 bg-white/40">
                  {submissions.map((sub) => (
                    <tr
                      key={sub.id}
                      onClick={() => {
                        const matched = beneficiaries.find(
                          (b) =>
                            b.id === sub.citizenId ||
                            b.name.toLowerCase() === sub.name.toLowerCase()
                        ) || {
                          id: sub.citizenId,
                          name: sub.name,
                          phone: sub.phone || '+234 803 123 4567',
                          address: sub.location,
                          householdSize: sub.householdSize || 4,
                          occupation: 'Trader',
                          enumeratorId: 'ENUM-042',
                          lastContactAttempt: sub.timestamp,
                          expectedOutcome: sub.status === 'correction_req' ? 'flagged' : 'verified',
                          currentStatus: sub.status === 'synced' ? 'verified' : 'pending',
                          queueStatus: 'waiting',
                          confidenceScore: sub.status === 'correction_req' ? 48 : 94,
                          avatarColor: 'bg-blue-100 text-blue-900 border border-blue-300',
                          avatarInitials: sub.name.slice(0, 2).toUpperCase(),
                        };
                        onSelectBeneficiaryForReview(matched);
                        if (sub.status === 'correction_req') {
                          onNavigate('flagged_review');
                        } else {
                          onNavigate('verification_queue');
                        }
                      }}
                      className="hover:bg-white transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3 font-mono font-semibold text-slate-800">
                        {sub.citizenId}
                      </td>

                      <td className="py-3 px-3 font-bold text-[#050e1d]">
                        {sub.name}
                      </td>

                      <td className="py-3 px-3 text-slate-600">
                        {sub.timestamp}
                      </td>

                      <td className="py-3 px-3 text-slate-600 max-w-[140px] truncate" title={sub.location}>
                        {sub.location}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        {sub.status === 'synced' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#c9f6dc] text-[#056a38] uppercase">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>SYNCED</span>
                          </span>
                        )}

                        {sub.status === 'pending_ai_check' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#dce9fa] text-[#0b4b9b] uppercase">
                            <Clock className="w-3 h-3 stroke-[2.5]" />
                            <span>PENDING AI CHECK</span>
                          </span>
                        )}

                        {sub.status === 'correction_req' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#feddd7] text-[#ab2111] uppercase">
                            <AlertTriangle className="w-3 h-3 stroke-[2.5]" />
                            <span>CORRECTION REQ.</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 text-right">
            <span className="text-[11px] text-slate-500">
              Click any row to view full biometric & GPS verification telemetry
            </span>
          </div>
        </div>
      </div>

      {/* 4. MODAL: + NEW HOUSEHOLD ENTRY */}
      {isNewEntryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#050e1d] flex items-center justify-center text-white text-xs font-bold">
                  +
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#050e1d]">New Household Registration</h3>
                  <p className="text-[11px] text-slate-500">Zone 14 • Lagos South Field Register</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewEntryModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateHousehold} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Citizen / Head of Household Name
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bamidele Adeyemi"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#050e1d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="+234 80..."
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#050e1d]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                    Family Dependents
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={newHouseholdSize}
                    onChange={(e) => setNewHouseholdSize(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#050e1d]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1">
                  Residential Ward / Address
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#050e1d]"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>GPS coordinates and device cryptographic signature are automatically attached upon submission.</span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsNewEntryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#050e1d] hover:bg-[#0c1f3c] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save & Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
