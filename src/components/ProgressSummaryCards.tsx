import React from 'react';
import { RotateCw, CheckCircle2, AlertTriangle, PhoneOff, Clock } from 'lucide-react';

interface ProgressSummaryCardsProps {
  totalProcessed?: number;
  verifiedCount?: number;
  flaggedCount?: number;
  unreachableCount?: number;
  timeSavedHours?: number;
  totalBatchSize?: number;
}

export const ProgressSummaryCards: React.FC<ProgressSummaryCardsProps> = ({
  totalProcessed = 153,
  verifiedCount = 112,
  flaggedCount = 28,
  unreachableCount = 13,
  timeSavedHours = 42.5,
  totalBatchSize = 153,
}) => {
  const verifiedPct = totalBatchSize > 0 ? ((verifiedCount / totalBatchSize) * 100).toFixed(1) : '73.2';
  const flaggedPct = totalBatchSize > 0 ? ((flaggedCount / totalBatchSize) * 100).toFixed(1) : '18.3';
  const unreachablePct = totalBatchSize > 0 ? ((unreachableCount / totalBatchSize) * 100).toFixed(1) : '8.5';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 mb-6">
      {/* Total Processed */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>TOTAL PROCESSED</span>
          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
            <RotateCw className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{totalProcessed}</span>
          <span className="text-xs font-semibold text-emerald-600 flex items-center">
            ↗ 12%
          </span>
        </div>
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="bg-slate-900 h-full rounded-full w-full" />
        </div>
      </div>

      {/* Verified */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>VERIFIED</span>
          <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{verifiedCount}</span>
          <span className="text-xs font-medium text-slate-500">{verifiedPct}%</span>
        </div>
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-[#008751] h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(10, Number(verifiedPct)))}%` }}
          />
        </div>
      </div>

      {/* Flagged */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>FLAGGED</span>
          <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{flaggedCount}</span>
          <span className="text-xs font-medium text-slate-500">{flaggedPct}%</span>
        </div>
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-amber-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(10, Number(flaggedPct)))}%` }}
          />
        </div>
      </div>

      {/* Unreachable */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>UNREACHABLE</span>
          <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <PhoneOff className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{unreachableCount}</span>
          <span className="text-xs font-medium text-slate-500">{unreachablePct}%</span>
        </div>
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-slate-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(10, Number(unreachablePct)))}%` }}
          />
        </div>
      </div>

      {/* Est. Time Saved */}
      <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between col-span-2 sm:col-span-1">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>EST. TIME SAVED</span>
          <div className="w-6 h-6 rounded-full bg-teal-50 flex items-center justify-center text-teal-600">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 tracking-tight">{timeSavedHours}</span>
          <span className="text-xs font-semibold text-slate-500">hrs</span>
        </div>
        <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="bg-[#002147] h-full rounded-full w-4/5" />
        </div>
      </div>
    </div>
  );
};
