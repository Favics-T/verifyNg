import React from 'react';
import { CheckCircle2, AlertTriangle, PhoneOff, Clock, RotateCcw } from 'lucide-react';
import { VerificationOutcome } from '../types';

interface StatusBadgeProps {
  status: VerificationOutcome | 'scheduled_retry' | 'ringing' | 'in_queue' | 'connected';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
  customLabel?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
  className = '',
  customLabel,
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs font-semibold px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-semibold px-3.5 py-1.5 gap-2',
  };

  switch (status) {
    case 'verified':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-[#dcfce7] text-[#006d40] border border-[#86efac]/80 font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-[#006d40]" />}
          <span>{customLabel || 'VERIFIED'}</span>
        </span>
      );
    case 'flagged':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-[#fef3c7] text-[#b45309] border border-[#fde68a] font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          {showIcon && <AlertTriangle className="w-3.5 h-3.5 text-[#b45309]" />}
          <span>{customLabel || 'FLAGGED'}</span>
        </span>
      );
    case 'unreachable':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1] font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          {showIcon && <PhoneOff className="w-3.5 h-3.5 text-[#64748b]" />}
          <span>{customLabel || 'UNREACHABLE'}</span>
        </span>
      );
    case 'scheduled_retry':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe] font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          {showIcon && <RotateCcw className="w-3.5 h-3.5 text-[#2563eb]" />}
          <span>{customLabel || 'SCHEDULED RETRY'}</span>
        </span>
      );
    case 'ringing':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-600"></span>
          </span>
          <span>{customLabel || 'RINGING...'}</span>
        </span>
      );
    case 'connected':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{customLabel || 'CONNECTED'}</span>
        </span>
      );
    case 'in_queue':
    case 'pending':
    default:
      return (
        <span
          className={`inline-flex items-center rounded-full bg-[#eff6ff] text-[#1d4ed8] border border-[#dbeafe] font-medium tracking-wide uppercase ${sizeClasses[size]} ${className}`}
        >
          {showIcon && <Clock className="w-3.5 h-3.5 text-[#3b82f6]" />}
          <span>{customLabel || 'PENDING'}</span>
        </span>
      );
  }
};
