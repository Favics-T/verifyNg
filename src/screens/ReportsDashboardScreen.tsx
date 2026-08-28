import React, { useState } from 'react';
import {
  FileSpreadsheet,
  SlidersHorizontal,
  MoreVertical,
  ChevronRight,
  Sparkles,
  Download,
  Filter,
  Check,
  Search,
} from 'lucide-react';
import { BeneficiaryRecord, ColumnDef, ScreenId } from '../types';
import { ProgressSummaryCards } from '../components/ProgressSummaryCards';
import { BeneficiaryTable } from '../components/BeneficiaryTable';
import { StatusBadge } from '../components/StatusBadge';

interface ReportsDashboardScreenProps {
  beneficiaries: BeneficiaryRecord[];
  onSelectBeneficiaryForReview: (beneficiary: BeneficiaryRecord) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (message: string) => void;
}

export const ReportsDashboardScreen: React.FC<ReportsDashboardScreenProps> = ({
  beneficiaries,
  onSelectBeneficiaryForReview,
  onNavigate,
  onShowToast,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  // Filtered dataset
  const filtered = beneficiaries.filter((b) => {
    const statusMatch =
      filterStatus === 'all'
        ? true
        : filterStatus === 'flagged'
        ? b.currentStatus === 'flagged' || b.expectedOutcome === 'flagged'
        : filterStatus === 'verified'
        ? b.currentStatus === 'verified' || b.expectedOutcome === 'verified'
        : filterStatus === 'unreachable'
        ? b.currentStatus === 'unreachable' || b.expectedOutcome === 'unreachable'
        : true;

    const queryMatch =
      searchTerm === '' ||
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.enumeratorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.phone.includes(searchTerm);

    return statusMatch && queryMatch;
  });

  const handleSyncToSheets = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      onShowToast('Report synced to Google Sheets');
    }, 600);
  };

  const handleViewDetails = (record: BeneficiaryRecord) => {
    onSelectBeneficiaryForReview(record);
    onNavigate('flagged_review');
  };

  // Table columns definition
  const columns: ColumnDef<BeneficiaryRecord>[] = [
    {
      key: 'name',
      header: 'NAME',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
              row.avatarColor || 'bg-slate-100 text-slate-700'
            }`}
          >
            {row.avatarInitials ||
              row.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
          </div>
          <div>
            <div className="font-semibold text-slate-900">{row.name}</div>
            <div className="text-xs text-slate-400 font-mono sm:hidden">{row.enumeratorId}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (row) => {
        const displayStatus =
          row.currentStatus === 'pending' ? row.expectedOutcome : row.currentStatus;
        return <StatusBadge status={displayStatus} />;
      },
    },
    {
      key: 'enumeratorId',
      header: 'ENUMERATOR ID',
      className: 'hidden sm:table-cell',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-slate-600">
          {row.enumeratorId}
        </span>
      ),
    },
    {
      key: 'lastContactAttempt',
      header: 'LAST CONTACT ATTEMPT',
      render: (row) => (
        <span className="text-xs text-slate-500 font-medium">
          {row.lastContactAttempt}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'ACTION',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleViewDetails(row);
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  // Count summaries
  const verifiedCount = beneficiaries.filter(
    (b) => b.currentStatus === 'verified' || b.expectedOutcome === 'verified'
  ).length;
  const flaggedCount = beneficiaries.filter(
    (b) => b.currentStatus === 'flagged' || b.expectedOutcome === 'flagged'
  ).length;
  const unreachableCount = beneficiaries.filter(
    (b) => b.currentStatus === 'unreachable' || b.expectedOutcome === 'unreachable'
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
            <span>SYSTEM DIAGNOSTICS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#000a1e] tracking-tight">
            Verification Reports
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Comprehensive overview of all processed beneficiary records, flagging anomalies and highlighting successful verifications for administrative review.
          </p>
        </div>

        {/* Sync to Google Sheet Button */}
        <button
          type="button"
          onClick={handleSyncToSheets}
          className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-blue-50/80 hover:bg-blue-100/80 text-[#002147] border border-blue-200/90 text-xs font-bold shadow-xs transition-all self-start md:self-auto cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{isSyncing ? 'Syncing to Cloud...' : 'Export/Sync to Google Sheet'}</span>
        </button>
      </div>

      {/* ProgressSummaryCards */}
      <ProgressSummaryCards
        totalProcessed={beneficiaries.length}
        verifiedCount={verifiedCount}
        flaggedCount={flaggedCount}
        unreachableCount={unreachableCount}
        timeSavedHours={42.5}
        totalBatchSize={beneficiaries.length}
      />

      {/* DETAILED BENEFICIARY REPORT CARD */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900">Detailed Beneficiary Report</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[11px] font-bold border border-blue-200">
              {filtered.length} RECORDS
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  filterStatus === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('flagged')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  filterStatus === 'flagged'
                    ? 'bg-amber-100 text-amber-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Flagged ({flaggedCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('verified')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  filterStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Verified ({verifiedCount})
              </button>
            </div>

            <button
              type="button"
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              title="Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              title="Options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BeneficiaryTable */}
        <BeneficiaryTable
          columns={columns}
          data={filtered}
          keyExtractor={(row) => row.id}
          onRowClick={(row) => handleViewDetails(row)}
        />

        {/* Footer pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing 1-5 of {beneficiaries.length}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Previous
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
