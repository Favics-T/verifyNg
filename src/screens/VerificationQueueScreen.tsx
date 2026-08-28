import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  SlidersHorizontal,
  Download,
  ArrowRight,
  Zap,
  Radio,
  CheckCircle2,
  AlertTriangle,
  PhoneOff,
} from 'lucide-react';
import { BeneficiaryRecord, ScreenId } from '../types';
import { CallStatusRow } from '../components/CallStatusRow';
import { verifyBeneficiary } from '../lib/ai-agent';

interface VerificationQueueScreenProps {
  beneficiaries: BeneficiaryRecord[];
  onUpdateBeneficiaries: (records: BeneficiaryRecord[]) => void;
  onUpdateBeneficiary: (id: string, patch: Partial<BeneficiaryRecord>) => void;
  onNavigate: (screen: ScreenId) => void;
  onSelectBeneficiaryForReview: (beneficiary: BeneficiaryRecord) => void;
}

export const VerificationQueueScreen: React.FC<VerificationQueueScreenProps> = ({
  beneficiaries,
  onUpdateBeneficiaries,
  onUpdateBeneficiary,
  onNavigate,
  onSelectBeneficiaryForReview,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [processingSpeed, setProcessingSpeed] = useState<'normal' | 'fast'>(
    'normal'
  );
  const [currentPage, setCurrentPage] = useState(1);
  // Guards against duplicate Claude calls for the same record (e.g. React StrictMode's
  // intentional double-invoke of effects in dev) — each in-flight verification call costs
  // real money, so it must fire exactly once per record.
  const inFlightIds = useRef<Set<string>>(new Set());

  // Compute processed counts
  const total = beneficiaries.length;
  const processedCount = beneficiaries.filter(
    (b) => b.queueStatus === 'completed' || b.queueStatus === 'unreachable'
  ).length;
  const isFinished = processedCount >= total && total > 0;
  const progressPercent = total > 0 ? Math.round((processedCount / total) * 100) : 0;

  // Auto-advance verification processing loop.
  // "waiting" -> "ringing" -> "connected" are timed UI simulation (standing in for the not-yet-built
  // telephony layer). From "connected" onward there is no fixed delay: a real Claude API call runs,
  // and the row stays in "verifying" until the actual response comes back.
  useEffect(() => {
    if (!isPlaying || isFinished) return;

    const nextIndex = beneficiaries.findIndex(
      (b) => b.queueStatus === 'waiting' || b.queueStatus === 'ringing' || b.queueStatus === 'connected'
    );

    if (nextIndex === -1) {
      setIsPlaying(false);
      return;
    }

    setCurrentIndex(nextIndex);
    const target = beneficiaries[nextIndex];
    const delay = processingSpeed === 'fast' ? 400 : 1100;

    if (target.queueStatus === 'waiting') {
      const timer = setTimeout(() => {
        onUpdateBeneficiary(target.id, { queueStatus: 'ringing' });
      }, delay);
      return () => clearTimeout(timer);
    }

    if (target.queueStatus === 'ringing') {
      const timer = setTimeout(() => {
        if (!target.simulatedTranscriptText) {
          // No transcript simulates an unanswered call.
          onUpdateBeneficiary(target.id, { queueStatus: 'unreachable', currentStatus: 'unreachable' });
        } else {
          onUpdateBeneficiary(target.id, { queueStatus: 'connected' });
        }
      }, delay);
      return () => clearTimeout(timer);
    }

    if (target.queueStatus === 'connected') {
      if (inFlightIds.current.has(target.id)) return;
      inFlightIds.current.add(target.id);

      onUpdateBeneficiary(target.id, { queueStatus: 'verifying' });

      verifyBeneficiary(
        {
          name: target.name,
          phone: target.phone,
          address: target.address,
          householdSize: target.householdSize,
        },
        target.simulatedTranscriptText || ''
      )
        .then((result) => {
          const matchedCount = result.fields.filter((f) => f.match).length;
          onUpdateBeneficiary(target.id, {
            queueStatus: 'completed',
            currentStatus: result.status,
            discrepancies: result.fields.map((f) => ({
              fieldName: f.fieldName,
              enumeratorValue: f.enumeratorValue,
              beneficiaryValue: f.beneficiaryStatedValue,
              match: f.match,
              note: f.note,
            })),
            aiOfficerNote: result.officerNote,
            primaryReason: result.officerNote,
            confidenceScore: result.fields.length
              ? Math.round((matchedCount / result.fields.length) * 100)
              : undefined,
          });
        })
        .catch((err: Error) => {
          onUpdateBeneficiary(target.id, {
            queueStatus: 'completed',
            currentStatus: 'flagged',
            aiOfficerNote: `AI verification call failed: ${err.message}`,
            primaryReason: `AI verification call failed: ${err.message}`,
          });
        })
        .finally(() => {
          inFlightIds.current.delete(target.id);
        });
    }
  }, [isPlaying, isFinished, beneficiaries, processingSpeed, onUpdateBeneficiary]);

  // Explicit scripted shortcut for demoing the UI without spending real API calls on the whole
  // batch at once — unlike the row-by-row auto-call above, this does NOT call Claude and reuses
  // the seed expectedOutcome field directly. Left un-cleared aiOfficerNote signals to Case Detail
  // that these rows were not genuinely verified.
  const handleQuickCompleteAll = () => {
    const allCompleted = beneficiaries.map((b) => ({
      ...b,
      queueStatus: (b.expectedOutcome === 'unreachable' ? 'unreachable' : 'completed') as any,
      currentStatus: b.expectedOutcome,
      aiOfficerNote: undefined,
      primaryReason: 'Preview shortcut — not verified by the AI agent (skipped for demo speed).',
    }));
    onUpdateBeneficiaries(allCompleted);
    setIsPlaying(false);
  };

  const handleResetQueue = () => {
    const reset = beneficiaries.map((b) => ({
      ...b,
      queueStatus: 'waiting' as const,
      currentStatus: 'pending' as const,
      discrepancies: undefined,
      aiOfficerNote: undefined,
    }));
    onUpdateBeneficiaries(reset);
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleRowClick = (b: BeneficiaryRecord) => {
    onSelectBeneficiaryForReview(b);
    onNavigate('flagged_review');
  };

  return (
    <div className="space-y-6">
      {/* QUEUE PROGRESS HERO CARD */}
      <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/60 rounded-2xl border border-blue-200/80 p-6 sm:p-7 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-wider text-blue-800 uppercase flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
              <span>VOICE AI AGENT LIVE DISPATCH</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#000a1e] tracking-tight mt-1">
              Queue Progress
            </h1>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-4">
              <span>Started: 09:00 AM</span>
              <span>•</span>
              <span>Est. Completion: 11:30 AM</span>
            </div>
          </div>

          {/* Big Number Statistic (as in mockup "47 of 200") */}
          <div className="text-right flex sm:flex-col items-baseline sm:items-end justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
              PROCESSING
            </span>
            <div className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
              {processedCount}{' '}
              <span className="text-lg sm:text-2xl font-bold text-slate-400">of {total}</span>
            </div>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-5">
          <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300 relative overflow-hidden"
              style={{ width: `${Math.max(5, progressPercent)}%` }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.25)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.25)_50%,rgba(255,255,255,0.25)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] animate-[progress-bar-stripes_1s_linear_infinite]" />
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2 font-medium">
            <span>Progress: {progressPercent}% Completed</span>
            <span>
              {isFinished ? 'All calls dispatched' : 'Simulating concurrent voice telephony in English & Hausa/Yoruba/Igbo'}
            </span>
          </div>
        </div>

        {/* Control Bar */}
        <div className="mt-5 pt-4 border-t border-blue-200/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                isPlaying
                  ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause Auto-Call' : 'Resume Auto-Call'}</span>
            </button>

            <button
              type="button"
              onClick={() => setProcessingSpeed(processingSpeed === 'normal' ? 'fast' : 'normal')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                processingSpeed === 'fast'
                  ? 'bg-purple-50 text-purple-800 border-purple-300 font-bold'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{processingSpeed === 'fast' ? 'Speed: 2.5x' : 'Speed: 1x'}</span>
            </button>

            <button
              type="button"
              onClick={handleQuickCompleteAll}
              title="Preview shortcut — skips the real AI verification calls for demo speed"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-all"
            >
              <span>Skip to End (Preview Only)</span>
            </button>

            <button
              type="button"
              onClick={handleResetQueue}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition-all"
              title="Reset Queue"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* View Results Button */}
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isFinished
                ? 'bg-[#008751] hover:bg-emerald-700 text-white ring-2 ring-emerald-400 ring-offset-2 animate-bounce'
                : 'bg-[#000a1e] hover:bg-[#002147] text-white'
            }`}
          >
            <span>View Results</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* LIVE QUEUE TABLE SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Title & Filter Tools */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Live Verification Queue</h2>
            <p className="text-xs text-slate-500">Live feed of outbound telephonic verification attempts</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Filter Queue"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Export Log"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#f8faff] text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 sm:px-6">BENEFICIARY NAME</th>
                <th className="py-3.5 px-4 sm:px-6 hidden sm:table-cell">PHONE NUMBER</th>
                <th className="py-3.5 px-4 sm:px-6">STATUS</th>
                <th className="py-3.5 px-4 sm:px-6">OUTCOME</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {beneficiaries.map((b, idx) => (
                <CallStatusRow
                  key={b.id}
                  beneficiary={b}
                  isActiveCalling={b.queueStatus === 'ringing' || b.queueStatus === 'connected' || b.queueStatus === 'verifying'}
                  onViewDetails={handleRowClick}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing 5 of {total} remaining</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
              disabled
            >
              &lt; Prev
            </button>
            <button type="button" className="px-2.5 py-1 rounded-lg bg-[#000a1e] text-white font-bold">
              1
            </button>
            <button type="button" className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50">
              2
            </button>
            <button type="button" className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50">
              3
            </button>
            <button type="button" className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50">
              Next &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
