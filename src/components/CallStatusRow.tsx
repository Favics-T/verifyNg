import React from 'react';
import { Phone, ChevronRight, PhoneCall, Radio, MoreHorizontal, BrainCircuit } from 'lucide-react';
import { BeneficiaryRecord } from '../types';
import { StatusBadge } from './StatusBadge';

interface CallStatusRowProps {
  beneficiary: BeneficiaryRecord;
  isActiveCalling?: boolean;
  onViewDetails?: (beneficiary: BeneficiaryRecord) => void;
}

export const CallStatusRow: React.FC<CallStatusRowProps> = ({
  beneficiary,
  isActiveCalling = false,
  onViewDetails,
}) => {
  const isCompleted = beneficiary.queueStatus === 'completed';
  const isRinging = beneficiary.queueStatus === 'ringing';
  const isConnected = beneficiary.queueStatus === 'connected';
  const isVerifying = beneficiary.queueStatus === 'verifying';
  const isUnreachable = beneficiary.queueStatus === 'unreachable';

  return (
    <tr
      className={`transition-all duration-300 ${
        isActiveCalling || isRinging || isConnected
          ? 'bg-blue-50/50'
          : 'hover:bg-slate-50/80'
      } border-b border-slate-100`}
    >
      {/* Name + Avatar */}
      <td className="py-3.5 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
              beneficiary.avatarColor || 'bg-slate-100 text-slate-700'
            }`}
          >
            {beneficiary.avatarInitials ||
              beneficiary.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
          </div>
          <div>
            <div className="font-semibold text-slate-900">{beneficiary.name}</div>
            <div className="text-xs text-slate-400 font-mono sm:hidden">{beneficiary.phone}</div>
          </div>
        </div>
      </td>

      {/* Phone Number */}
      <td className="py-3.5 px-4 sm:px-6 text-slate-600 font-mono text-xs hidden sm:table-cell">
        {beneficiary.phone}
      </td>

      {/* Live Call / Network Status */}
      <td className="py-3.5 px-4 sm:px-6">
        {isRinging && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            <span>Ringing...</span>
          </div>
        )}
        {isConnected && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>Connected</span>
          </div>
        )}
        {isVerifying && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
            <BrainCircuit className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
            <span>AI Analyzing Transcript...</span>
          </div>
        )}
        {isUnreachable && (
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Unreachable</span>
          </div>
        )}
        {!isRinging && !isConnected && !isVerifying && !isUnreachable && (
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            <span>{isCompleted ? 'Finished' : 'In Queue'}</span>
          </div>
        )}
      </td>

      {/* Outcome / Status Badge */}
      <td className="py-3.5 px-4 sm:px-6">
        {isCompleted || isUnreachable ? (
          <StatusBadge
            status={beneficiary.currentStatus}
            customLabel={
              beneficiary.currentStatus === 'verified'
                ? 'Verified'
                : beneficiary.currentStatus === 'flagged'
                ? 'Flagged'
                : beneficiary.currentStatus === 'unreachable'
                ? 'Scheduled Retry'
                : 'Pending'
            }
          />
        ) : (
          <StatusBadge status="pending" customLabel="Pending" />
        )}
      </td>

      {/* Action button */}
      <td className="py-3.5 px-4 sm:px-6 text-right">
        {isRinging || isConnected || isVerifying ? (
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-50 text-red-600 border border-red-200 animate-pulse">
            <Phone className="w-4 h-4 rotate-135" />
          </div>
        ) : (
          <button
            type="button"
            title="View Details"
            onClick={() => onViewDetails && onViewDetails(beneficiary)}
            className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {isCompleted ? (
              <ChevronRight className="w-5 h-5 text-slate-600" />
            ) : (
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            )}
          </button>
        )}
      </td>
    </tr>
  );
};
