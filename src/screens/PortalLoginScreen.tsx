import React, { useState } from 'react';
import {
  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Contact,
  ShieldCheck,
} from 'lucide-react';
import { ScreenId } from '../types';

interface PortalLoginScreenProps {
  onNavigate: (screen: ScreenId) => void;
  setUserRole: (role: 'admin' | 'enumerator') => void;
}

export const PortalLoginScreen: React.FC<PortalLoginScreenProps> = ({
  onNavigate,
  setUserRole,
}) => {
  const [roleTab, setRoleTab] = useState<'enumerator' | 'admin'>('enumerator');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTabChange = (tab: 'enumerator' | 'admin') => {
    setRoleTab(tab);
    setUserId('');
    setPassword('');
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      if (roleTab === 'enumerator') {
        setUserRole('enumerator');
        onNavigate('enumerator_dashboard');
      } else {
        setUserRole('admin');
        onNavigate('dashboard');
      }
    }, 300);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#e5ecf4] select-none font-sans">
      {/* 1. Realistic Glass Building / Atrium Architectural Background Simulation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft daylight sky & glass gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#d5e3f1] via-[#e2ebf5] to-[#cddceb]" />

        {/* Perspective Glass Architecture Lines */}
        <svg
          className="absolute inset-0 w-full h-full opacity-40 mix-blend-multiply"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          viewBox="0 0 1440 900"
        >
          <defs>
            <linearGradient id="beamGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="panelGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Vertical & Perspective Glass Mullions */}
          <line x1="220" y1="0" x2="100" y2="900" stroke="#64748b" strokeWidth="2.5" opacity="0.35" />
          <line x1="420" y1="0" x2="320" y2="900" stroke="#64748b" strokeWidth="3" opacity="0.4" />
          <line x1="640" y1="0" x2="590" y2="900" stroke="#64748b" strokeWidth="3" opacity="0.3" />
          <line x1="880" y1="0" x2="920" y2="900" stroke="#64748b" strokeWidth="3" opacity="0.3" />
          <line x1="1120" y1="0" x2="1240" y2="900" stroke="#64748b" strokeWidth="3" opacity="0.4" />
          <line x1="1340" y1="0" x2="1480" y2="900" stroke="#64748b" strokeWidth="2.5" opacity="0.35" />

          {/* Horizontal / Angled Floor Beams */}
          <line x1="0" y1="180" x2="1440" y2="240" stroke="#475569" strokeWidth="3" opacity="0.3" />
          <line x1="0" y1="360" x2="1440" y2="440" stroke="#475569" strokeWidth="4" opacity="0.35" />
          <line x1="0" y1="580" x2="1440" y2="680" stroke="#475569" strokeWidth="5" opacity="0.3" />

          {/* Glass Panels Sheen */}
          <polygon points="420,0 640,0 590,900 320,900" fill="url(#panelGrad)" opacity="0.3" />
          <polygon points="880,0 1120,0 1240,900 920,900" fill="url(#panelGrad)" opacity="0.25" />

          {/* Subtle Atrium Silhouette Shapes in bottom background */}
          <ellipse cx="620" cy="820" rx="35" ry="70" fill="#334155" opacity="0.08" />
          <ellipse cx="650" cy="830" rx="30" ry="60" fill="#334155" opacity="0.06" />
          <ellipse cx="880" cy="850" rx="40" ry="75" fill="#334155" opacity="0.07" />
        </svg>

        {/* Soft blur overlay to create photographic depth of field */}
        <div className="absolute inset-0 backdrop-blur-[1.5px] bg-[#edf3f9]/50" />
      </div>

      {/* 2. Main Authentication Content */}
      <div className="relative z-10 w-full max-w-[420px] flex flex-col items-center">
        {/* Top Dark Shield Badge */}
        <div className="w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-[#050e1d] shadow-xl flex items-center justify-center mb-4 transition-transform hover:scale-105">
          <div className="relative flex items-center justify-center">
            <Shield className="w-7 h-7 text-white stroke-[2.2]" />
            <div className="w-2 h-2 rounded-full bg-white absolute top-[9px]" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-[34px] font-black text-[#050e1d] tracking-tight text-center">
          VerifyNG
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-[13px] font-medium text-slate-600 mt-1.5 mb-7 text-center max-w-[310px] leading-relaxed">
          Secure Identity Verification & Social Protection Management Portal
        </p>

        {/* Main Authentication Card */}
        <div className="w-full bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden">
          {/* Top Segmented Tabs */}
          <div className="grid grid-cols-2 bg-[#eef4fa] border-b border-slate-200/90 text-xs">
            {/* Tab 1: Field Enumerator */}
            <button
              type="button"
              onClick={() => handleTabChange('enumerator')}
              className={`py-3.5 px-3 flex items-center justify-center gap-2 font-bold transition-all cursor-pointer relative ${
                roleTab === 'enumerator'
                  ? 'bg-white text-[#050e1d] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#e6eff8]'
              }`}
            >
              <Contact className="w-4 h-4 text-slate-700 stroke-[2.2]" />
              <span className="text-xs tracking-tight">Field Enumerator</span>
              {/* Green bottom accent bar for active tab */}
              {roleTab === 'enumerator' && (
                <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#059669]" />
              )}
            </button>

            {/* Tab 2: Administrator */}
            <button
              type="button"
              onClick={() => handleTabChange('admin')}
              className={`py-3.5 px-3 flex items-center justify-center gap-2 font-bold transition-all cursor-pointer relative ${
                roleTab === 'admin'
                  ? 'bg-white text-[#050e1d] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-[#e6eff8]'
              }`}
            >
              <Shield className="w-4 h-4 text-slate-700 stroke-[2.2]" />
              <span className="text-xs tracking-tight">Administrator</span>
              {/* Green bottom accent bar for active tab */}
              {roleTab === 'admin' && (
                <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#059669]" />
              )}
            </button>
          </div>

          {/* Form Content Body */}
          <div className="p-6 sm:p-7 pt-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#050e1d] tracking-tight">
              {roleTab === 'enumerator' ? 'Data Collection Portal' : 'Administrator Portal'}
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-5 leading-relaxed">
              {roleTab === 'enumerator'
                ? 'Access field tools and upload collected demographic data.'
                : 'Access administrative oversight, verification pipelines, and reports.'}
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              {/* USER ID / EMAIL Field */}
              <div>
                <label className="block text-[10px] sm:text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1.5">
                  USER ID / EMAIL
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder={roleTab === 'enumerator' ? 'NG-ENUM-1234' : 'admin@verifyng.gov.ng'}
                    className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:outline-hidden focus:border-[#050e1d] focus:ring-1 focus:ring-[#050e1d] transition-all"
                  />
                </div>
              </div>

              {/* PASSWORD Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] sm:text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                    PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      alert('Password reset link has been dispatched to your registered supervisor email.');
                    }}
                    className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 font-medium focus:outline-hidden focus:border-[#050e1d] focus:ring-1 focus:ring-[#050e1d] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Eye className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>

              {/* Secure Login Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 sm:py-3.5 px-4 rounded-xl bg-[#050e1d] hover:bg-[#0c182c] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer disabled:opacity-75"
                >
                  <span>{isSubmitting ? 'Authenticating...' : 'Secure Login'}</span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4 text-white stroke-[2.2]" />}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer Government ID & Security Badge */}
        <div className="mt-6 text-center text-xs flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5 text-slate-700 font-semibold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Department of Social Protection Infrastructure</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tracking-wider">
            SYS_ID: VNG-PRD-8.4.2
          </span>
        </div>
      </div>
    </div>
  );
};

