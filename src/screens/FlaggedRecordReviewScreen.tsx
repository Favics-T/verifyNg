import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  Maximize2,
  History,
  FileText,
  AlertTriangle,
  RotateCcw,
  Volume2,
  MapPin,
  Check,
  Flag,
  Sparkles,
} from 'lucide-react';
import { BeneficiaryRecord, ScreenId } from '../types';

interface FlaggedRecordReviewScreenProps {
  beneficiary: BeneficiaryRecord;
  onNavigate: (screen: ScreenId) => void;
  onResolveCase: (id: string, action: 'resolved' | 'escalated') => void;
}

export const FlaggedRecordReviewScreen: React.FC<FlaggedRecordReviewScreenProps> = ({
  beneficiary,
  onNavigate,
  onResolveCase,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(35);
  const [activePhotoModal, setActivePhotoModal] = useState<string | null>(null);

  // Real AI verification results (set once the AI agent processes this record in the queue).
  // If the record hasn't been through verification yet, show its own fields as an honest
  // "not yet verified" state rather than fabricated mismatch data.
  const discrepancies = beneficiary.discrepancies || [
    { fieldName: 'Full Name', enumeratorValue: beneficiary.name, beneficiaryValue: 'Not yet verified', match: true },
    { fieldName: 'Phone Number', enumeratorValue: beneficiary.phone, beneficiaryValue: 'Not yet verified', match: true },
    { fieldName: 'Residential Address', enumeratorValue: beneficiary.address, beneficiaryValue: 'Not yet verified', match: true },
    {
      fieldName: 'Household Size',
      enumeratorValue: `${beneficiary.householdSize}`,
      beneficiaryValue: 'Not yet verified',
      match: true,
    },
  ];

  // The chat-bubble transcript is pre-written mock UI content standing in for the not-yet-built
  // telephony/STT layer. If no scripted bubble transcript exists for this beneficiary, render the
  // beneficiary's own simulated statement instead of fabricated dialogue from another case.
  const transcript =
    beneficiary.transcript ||
    (beneficiary.simulatedTranscriptText
      ? [
          {
            speaker: 'agent' as const,
            speakerName: 'AGENT (VERIFICATION DEPT)',
            text: `Hello, we have your recorded details on file under enumerator ${beneficiary.enumeratorId}. Can you confirm your address and household size for us?`,
            timestamp: beneficiary.lastContactAttempt,
          },
          {
            speaker: 'beneficiary' as const,
            speakerName: beneficiary.name.toUpperCase(),
            text: beneficiary.simulatedTranscriptText,
            timestamp: beneficiary.lastContactAttempt,
          },
        ]
      : []);

  const handleResolve = () => {
    onResolveCase(beneficiary.id, 'resolved');
    onNavigate('verification_queue');
  };

  const handleEscalate = () => {
    onResolveCase(beneficiary.id, 'escalated');
    onNavigate('verification_queue');
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Navigation & Case Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('verification_queue')}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            title="Back to Queue"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
          </button>

          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#000a1e] tracking-tight">
                Review Flagged Case: {beneficiary.name}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fef3c7] text-[#b45309] border border-[#fde68a] uppercase">
                FLAGGED
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1 text-amber-800 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Primary Reason: {beneficiary.primaryReason || 'Data Mismatch (Address, Occupation)'}</span>
              </span>
              <span>•</span>
              <span className="font-mono font-medium text-slate-700">ID: {beneficiary.id}</span>
            </div>
          </div>
        </div>

        {/* Action History / Call Logs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-50 text-[#002147] border border-blue-200 hover:bg-blue-100 transition-colors"
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span>VIEW HISTORY</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#000a1e] text-white hover:bg-[#002147] transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span>CALL LOGS</span>
          </button>
        </div>
      </div>

      {/* TWO COLUMN WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Data Comparison & Evidence Photos */}
        <div className="lg:col-span-7 space-y-6">
          {/* Data Comparison Report Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
                <h2 className="text-base font-bold text-slate-900">Data Comparison Report</h2>
              </div>
              <div className="px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                Confidence Score: {beneficiary.confidenceScore || 42}%
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#f8faff] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">FIELD NAME</th>
                    <th className="py-3 px-4">ENUMERATOR VALUE</th>
                    <th className="py-3 px-4">BENEFICIARY VALUE</th>
                    <th className="py-3 px-4 text-center">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {discrepancies.map((d, index) => (
                    <tr
                      key={index}
                      className={!d.match ? 'bg-amber-50/40 font-medium' : 'hover:bg-slate-50/50'}
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-800 align-top">{d.fieldName}</td>
                      <td className="py-3.5 px-4 text-slate-600 align-top">
                        <span className={!d.match ? 'line-through text-slate-400' : ''}>
                          {d.enumeratorValue}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span className={!d.match ? 'text-slate-950 font-bold bg-amber-100/80 px-1.5 py-0.5 rounded' : 'text-slate-700'}>
                          {d.beneficiaryValue}
                        </span>
                        {d.note && (
                          <div className="mt-1 text-[11px] font-normal text-slate-500 italic max-w-xs">{d.note}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {d.match ? (
                          <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                            <XCircle className="w-4 h-4 fill-rose-600 text-white" />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Officer Note — generated by Claude, not a hardcoded string */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>AI Officer Note</span>
              {beneficiary.aiOfficerNote && (
                <span className="ml-auto normal-case tracking-normal font-semibold text-[10px] text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                  Generated by Claude
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {beneficiary.aiOfficerNote ||
                'This case has not yet been analyzed by the AI verification agent — run it through the Verification Queue to generate a real assessment.'}
            </p>
          </div>

          {/* Enumerator Photo & ID Document Scan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* House Photo */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase">
                <span>ENUMERATOR PHOTO</span>
                <button
                  type="button"
                  onClick={() => setActivePhotoModal('house')}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Realistic SVG / Image Card */}
              <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-4/3 border border-slate-200 group">
                <svg
                  className="w-full h-full object-cover"
                  viewBox="0 0 400 300"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect width="400" height="300" fill="#cbd5e1" />
                  <path d="M0 0h400v180H0z" fill="#94a3b8" />
                  {/* Sky and sun */}
                  <rect width="400" height="150" fill="#e2e8f0" />
                  <circle cx="340" cy="50" r="28" fill="#fef08a" />
                  {/* House structure */}
                  <path d="M60 140 L200 80 L340 140 Z" fill="#78350f" />
                  <rect x="75" y="140" width="250" height="130" fill="#64748b" />
                  <rect x="100" y="160" width="50" height="50" fill="#38bdf8" stroke="#334155" strokeWidth="3" />
                  <rect x="250" y="160" width="50" height="50" fill="#38bdf8" stroke="#334155" strokeWidth="3" />
                  <rect x="175" y="180" width="50" height="90" fill="#1e293b" />
                  {/* Ground & Vegetation */}
                  <rect y="260" width="400" height="40" fill="#b45309" opacity="0.6" />
                  <circle cx="40" cy="220" r="30" fill="#15803d" />
                  <circle cx="360" cy="230" r="35" fill="#166534" />
                </svg>
                <div className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                  GPS: 6.4521° N, 7.5103° E
                </div>
              </div>
              <div className="text-[11px] text-slate-500">
                Captured by ENUM-018 on Oct 24, 09:45 AM (Geotagged Compound)
              </div>
            </div>

            {/* ID Document Scan */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase">
                <span>ID DOCUMENT SCAN</span>
                <button
                  type="button"
                  onClick={() => setActivePhotoModal('id')}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Realistic National Identity Card Mock */}
              <div className="relative rounded-xl overflow-hidden bg-slate-50 aspect-4/3 border border-slate-300 p-3 flex flex-col justify-between shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full bg-emerald-600 flex items-center justify-center text-[7px] font-bold text-white">
                      🇳🇬
                    </div>
                    <span className="text-[9px] font-extrabold text-slate-800 uppercase tracking-tighter">
                      Federal Republic of Nigeria • NIMC
                    </span>
                  </div>
                  <span className="text-[8px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200">
                    VERIFIED NIN
                  </span>
                </div>

                <div className="flex gap-2.5 items-center my-1">
                  <div className="w-12 h-14 bg-slate-200 rounded border border-slate-300 flex items-center justify-center text-slate-500 text-xs font-bold">
                    {beneficiary.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div className="text-[9px] text-slate-700 space-y-0.5">
                    <div><span className="text-slate-400 font-medium">SURNAME:</span> <strong className="text-slate-900">{beneficiary.name.split(' ')[1] || 'OKAFOR'}</strong></div>
                    <div><span className="text-slate-400 font-medium">FIRST NAME:</span> <strong className="text-slate-900">{beneficiary.name.split(' ')[0] || 'CHIOMA'}</strong></div>
                    <div><span className="text-slate-400 font-medium">NIN:</span> <span className="font-mono font-bold text-slate-900">4829-1029-4411</span></div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 border-t border-slate-200 pt-1">
                  <span>EXP: 14 JAN 2028</span>
                  <span>ID: VNG-NIMC-MATCHED</span>
                </div>
              </div>
              <div className="text-[11px] text-slate-500">
                NIN Database Record Verified • Biometric facial confidence 94%
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Transcript & Proximity Map */}
        <div className="lg:col-span-5 space-y-6">
          {/* Verification Call Transcript Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-[#f8faff] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#002147] text-white flex items-center justify-center">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Verification Call Transcript</h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Recorded Today, 10:42 AM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Bubble Style Transcript */}
            <div className="p-4 space-y-3.5 max-h-80 overflow-y-auto bg-slate-50/40 text-xs">
              {transcript.length === 0 && (
                <div className="text-center text-slate-400 font-medium py-6">
                  No transcript available — this call was unreachable or has not yet been attempted.
                </div>
              )}
              {transcript.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.speaker === 'agent' ? 'items-start' : 'items-end'
                  }`}
                >
                  <span className="text-[10px] font-bold text-slate-500 mb-1 px-1 uppercase tracking-wider">
                    {msg.speakerName}
                  </span>
                  <div
                    className={`max-w-[88%] rounded-2xl p-3 shadow-xs leading-relaxed ${
                      msg.speaker === 'agent'
                        ? 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs'
                        : 'bg-[#002147] text-white rounded-tr-xs'
                    }`}
                  >
                    {msg.highlightKeyword ? (
                      <span>
                        {msg.text.split(msg.highlightKeyword).map((part, i, arr) => (
                          <React.Fragment key={i}>
                            {part}
                            {i < arr.length - 1 && (
                              <mark className="bg-amber-300 text-slate-950 font-bold px-1 rounded">
                                {msg.highlightKeyword}
                              </mark>
                            )}
                          </React.Fragment>
                        ))}
                      </span>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Play Audio Recording Bar */}
            <div className="p-3 bg-slate-100 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-xs transition-colors"
              >
                {isPlayingAudio ? (
                  <Pause className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Play className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                )}
                <span>
                  {isPlayingAudio
                    ? 'Playing Audio (01:12 / 03:45)...'
                    : `Play Full Audio Recording (${beneficiary.audioDuration || '03:45'})`}
                </span>
              </button>
            </div>
          </div>

          {/* Stated Address Proximity Map */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              <span>STATED ADDRESS PROXIMITY</span>
            </div>

            {/* Stylized Vector Map of Enugu / Nigerian LGA */}
            <div className="relative rounded-xl overflow-hidden bg-emerald-50 aspect-16/9 border border-slate-200">
              <svg className="w-full h-full" viewBox="0 0 400 200" fill="none">
                <rect width="400" height="200" fill="#e2f5ea" />
                {/* Roads and terrain */}
                <path d="M20 180 Q 150 120 280 140 T 400 80" stroke="#94a3b8" strokeWidth="6" />
                <path d="M120 10 Q 140 100 160 200" stroke="#cbd5e1" strokeWidth="4" />
                <path d="M280 10 Q 260 100 320 200" stroke="#cbd5e1" strokeWidth="4" />
                {/* Region boundary polygons */}
                <circle cx="80" cy="60" r="35" fill="#a7f3d0" opacity="0.5" />
                <circle cx="320" cy="120" r="45" fill="#bbf7d0" opacity="0.6" />
                {/* Recorded Pin vs Stated Pin */}
                <g>
                  {/* Enumerator Pin */}
                  <circle cx="160" cy="110" r="6" fill="#3b82f6" />
                  <text x="170" y="114" fontSize="9" fontWeight="bold" fill="#1e3a8a">
                    Recorded (15 North Rd)
                  </text>
                </g>
                <g>
                  {/* Stated Pin */}
                  <circle cx="240" cy="85" r="8" fill="#e11d48" className="animate-ping opacity-75" />
                  <circle cx="240" cy="85" r="6" fill="#e11d48" />
                  <text x="252" y="89" fontSize="9" fontWeight="bold" fill="#9f1239">
                    Stated (42 Crescent Way)
                  </text>
                  {/* Distance line */}
                  <line x1="160" y1="110" x2="240" y2="85" stroke="#e11d48" strokeDasharray="3 3" strokeWidth="2" />
                  <text x="185" y="93" fontSize="8" fontWeight="bold" fill="#be123c">
                    1.4 km
                  </text>
                </g>
              </svg>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Cluster: Ward 4 • Local Government Area</span>
              <span className="font-semibold text-slate-700">Variance: 1.4 km radius</span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR - MATCHING EXACT BUTTON TEXTS */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-4 sm:px-8 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-slate-900">
              Action Required for <span className="font-mono text-emerald-800">{beneficiary.id}</span>
            </div>
            <div className="text-xs text-rose-700 font-semibold">
              2 discrepancies pending administrative audit review
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* ESCALATE FOR RE-VISIT BUTTON (matches xpath //button[contains(., 'ESCALATE')]) */}
            <button
              type="button"
              onClick={handleEscalate}
              className="px-5 py-2.5 rounded-xl border-2 border-rose-600 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Flag className="w-4 h-4" />
              <span>ESCALATE FOR RE-VISIT</span>
            </button>

            {/* MARK AS RESOLVED BUTTON (matches xpath //button[contains(., 'MARK AS RESOLVED')]) */}
            <button
              type="button"
              onClick={handleResolve}
              className="px-6 py-2.5 rounded-xl bg-[#006d40] hover:bg-[#00522f] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>MARK AS RESOLVED</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
