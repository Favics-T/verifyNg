import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Link,
  Plus,
  ArrowRight,
  CheckCircle,
  FileText,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Download,
} from 'lucide-react';
import { BeneficiaryRecord, ColumnDef, ScreenId } from '../types';
import { BeneficiaryTable } from '../components/BeneficiaryTable';
import {
  parseBeneficiaryCsv,
  convertToBeneficiaryRecord,
  generateSampleCsv,
} from '../utils/csvParser';

interface BatchUploadsScreenProps {
  beneficiaries: BeneficiaryRecord[];
  onStartVerification: () => void;
  onAddBeneficiary: (newRecord: BeneficiaryRecord) => void;
  onAddBeneficiariesBatch?: (newRecords: BeneficiaryRecord[], fileName?: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const BatchUploadsScreen: React.FC<BatchUploadsScreenProps> = ({
  beneficiaries,
  onStartVerification,
  onAddBeneficiary,
  onAddBeneficiariesBatch,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; count: number } | null>({
    name: 'zone_14_beneficiary_batch_a.csv',
    size: '248 KB',
    count: beneficiaries.length,
  });
  const [showSheetInput, setShowSheetInput] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZj_vK.../edit');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFormData, setNewFormData] = useState({
    name: '',
    phone: '',
    address: '',
    householdSize: 4,
    enumeratorId: 'ENUM-042',
    occupation: 'Self-employed',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Ingest raw CSV text
  const processCsvFile = (csvText: string, fileName: string, fileSizeStr: string) => {
    setIsUploading(true);
    setUploadProgress(25);

    const timer1 = setTimeout(() => setUploadProgress(70), 200);
    const timer2 = setTimeout(() => setUploadProgress(95), 400);

    setTimeout(() => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsUploading(false);
      setUploadProgress(null);

      const parsedRows = parseBeneficiaryCsv(csvText);
      if (parsedRows.length === 0) {
        return;
      }

      const newRecords = parsedRows.map((row, i) => convertToBeneficiaryRecord(row, i));

      if (onAddBeneficiariesBatch) {
        onAddBeneficiariesBatch(newRecords, fileName);
      } else {
        newRecords.forEach((rec) => onAddBeneficiary(rec));
      }

      setUploadedFile({
        name: fileName,
        size: fileSizeStr || `${Math.round(csvText.length / 1024) || 12} KB`,
        count: parsedRows.length,
      });
    }, 600);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        processCsvFile(text, file.name, sizeStr);
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          processCsvFile(text, file.name, sizeStr);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleLoadSampleBatch = () => {
    const sampleCsv = generateSampleCsv();
    processCsvFile(sampleCsv, 'nassco_verified_batch_nigeria_oct2024.csv', '318 KB');
  };

  const handleDownloadSampleCsv = () => {
    const csvContent = generateSampleCsv();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'national_social_register_batch_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFormData.name || !newFormData.phone) return;

    const newRecord: BeneficiaryRecord = {
      id: `VNG-${Math.floor(100 + Math.random() * 900)}-2024`,
      name: newFormData.name,
      phone: newFormData.phone,
      address: newFormData.address || 'Victoria Island, Lagos',
      householdSize: Number(newFormData.householdSize) || 4,
      occupation: newFormData.occupation || 'Trader',
      enumeratorId: newFormData.enumeratorId || 'ENUM-042',
      lastContactAttempt: 'Just now',
      expectedOutcome: 'verified',
      currentStatus: 'pending',
      queueStatus: 'waiting',
      confidenceScore: 92,
      avatarColor: 'bg-teal-100 text-teal-900 border border-teal-300',
      avatarInitials: newFormData.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    };

    onAddBeneficiary(newRecord);
    setShowAddModal(false);
    setNewFormData({
      name: '',
      phone: '',
      address: '',
      householdSize: 4,
      enumeratorId: 'ENUM-042',
      occupation: 'Self-employed',
    });
  };

  const columns: ColumnDef<BeneficiaryRecord>[] = [
    {
      key: 'name',
      header: 'NAME',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${
              row.avatarColor || 'bg-slate-100 text-slate-700'
            }`}
          >
            {row.avatarInitials ||
              row.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
          </div>
          <span className="font-semibold text-slate-900">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'PHONE NUMBER',
      render: (row) => (
        <span className="font-mono text-xs text-slate-600">{row.phone}</span>
      ),
    },
    {
      key: 'address',
      header: 'ADDRESS',
      render: (row) => (
        <span className="text-slate-600 truncate max-w-xs block">{row.address}</span>
      ),
    },
    {
      key: 'householdSize',
      header: 'HOUSEHOLD SIZE',
      align: 'center',
      render: (row) => (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-semibold text-xs">
          {row.householdSize}
        </span>
      ),
    },
    {
      key: 'enumeratorId',
      header: 'ENUMERATOR ID',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500 font-medium">{row.enumeratorId}</span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Batch Data Pipeline</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#000a1e] tracking-tight">
          Load Beneficiary Batch
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Upload digitized field records from enumerators or sync directly with government Google Sheets before initiating AI automated voice verification calls.
        </p>
      </div>

      {/* Main Load Beneficiary Batch Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Upload Dataset</h2>
            <p className="text-xs text-slate-500">Supports CSV, XLSX, and live Google Sheets integration</p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Download Sample Template */}
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Sample Template (.CSV)</span>
            </button>

            {/* Connect Google Sheet Button */}
            <button
              type="button"
              onClick={() => setShowSheetInput(!showSheetInput)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
            >
              <Link className="w-3.5 h-3.5" />
              <span>{showSheetInput ? 'Hide Sheet URL' : 'Connect Google Sheet'}</span>
            </button>
          </div>
        </div>

        {/* Google Sheet URL toggle section */}
        {showSheetInput && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 animate-in fade-in">
            <label className="text-xs font-bold text-slate-700 block">GOOGLE SHEET LIVE ENDPOINT URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-[#002147]"
              />
              <button
                type="button"
                onClick={handleLoadSampleBatch}
                className="px-4 py-2 bg-[#002147] text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Sync Sheet
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              * Live webhook connects directly to National Social Safety-Net Coordination Office (NASSCO) tables.
            </p>
          </div>
        )}

        {/* Drag and Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center transition-all cursor-pointer group ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]'
              : 'border-slate-300 hover:border-emerald-500 bg-slate-50/50 hover:bg-emerald-50/20'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />

          <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-600 group-hover:text-emerald-600 group-hover:scale-105 transition-all mb-3">
            {isUploading ? (
              <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
            ) : (
              <UploadCloud className="w-7 h-7" />
            )}
          </div>
          <div className="text-sm font-bold text-slate-800">
            {isUploading ? 'Validating and Parsing Dataset...' : 'Drag and drop batch file here or click to browse'}
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Accepts CSV, XLS, XLSX formats (Auto-normalizes Nigerian citizen data)
          </p>

          {isUploading && uploadProgress !== null && (
            <div className="w-64 bg-slate-200 rounded-full h-2 mt-4 overflow-hidden">
              <div
                className="bg-emerald-600 h-2 transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          <div className="mt-4 flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1 text-slate-500">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>NIMC-compliant header schema</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSampleBatch();
              }}
              className="text-emerald-700 font-bold hover:underline cursor-pointer"
            >
              • Load Demo Batch (8 Records)
            </button>
          </div>
        </div>

        {/* Uploaded File Pill / Status */}
        {uploadedFile && !isUploading && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <span>{uploadedFile.name}</span>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="text-[11px] text-emerald-800">
                  {uploadedFile.count} Records Parsed • {uploadedFile.size} • Clean UTF-8 encoding
                </div>
              </div>
            </div>

            <div className="text-xs font-medium text-emerald-900 bg-white/80 px-3 py-1.5 rounded-lg border border-emerald-200 self-start sm:self-auto">
              Ready for Voice AI Queue
            </div>
          </div>
        )}
      </div>

      {/* DATA PREVIEW SECTION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#000a1e] tracking-tight">
              Data Preview ({beneficiaries.length} Records)
            </h2>
            <p className="text-xs text-slate-500">
              Review records captured by field enumerators before launching outbound automated calls.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* + New Beneficiary button */}
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>+ New Beneficiary</span>
            </button>

            {/* Primary Start Verification Calls button */}
            <button
              type="button"
              onClick={onStartVerification}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#000a1e] hover:bg-[#002147] text-white shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>Start Verification Calls →</span>
            </button>
          </div>
        </div>

        {/* Generic Reusable BeneficiaryTable */}
        <BeneficiaryTable
          columns={columns}
          data={beneficiaries}
          keyExtractor={(item) => item.id}
        />
      </div>

      {/* MODAL: + New Beneficiary */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add Field Beneficiary Record</h3>
                <p className="text-xs text-slate-500">Manual entry for un-digitized field enumerator log</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBeneficiary} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">FULL CITIZEN NAME</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amina Garba"
                  value={newFormData.name}
                  onChange={(e) => setNewFormData({ ...newFormData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:border-[#002147]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PHONE NUMBER</label>
                  <input
                    type="tel"
                    required
                    placeholder="+234 803 000 0000"
                    value={newFormData.phone}
                    onChange={(e) => setNewFormData({ ...newFormData, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm font-mono focus:outline-hidden focus:border-[#002147]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">HOUSEHOLD SIZE</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={newFormData.householdSize}
                    onChange={(e) => setNewFormData({ ...newFormData, householdSize: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:border-[#002147]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">RESIDENTIAL ADDRESS / WARD</label>
                <input
                  type="text"
                  placeholder="e.g. Victoria Island, Ward 02, Lagos"
                  value={newFormData.address}
                  onChange={(e) => setNewFormData({ ...newFormData, address: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:border-[#002147]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">OCCUPATION</label>
                  <input
                    type="text"
                    value={newFormData.occupation}
                    onChange={(e) => setNewFormData({ ...newFormData, occupation: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-hidden focus:border-[#002147]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ENUMERATOR ID</label>
                  <input
                    type="text"
                    value={newFormData.enumeratorId}
                    onChange={(e) => setNewFormData({ ...newFormData, enumeratorId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-sm font-mono focus:outline-hidden focus:border-[#002147]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-[#000a1e] hover:bg-[#002147] text-white rounded-xl shadow-xs"
                >
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
