import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  CheckSquare,
  FileBarChart2,
  Settings,
  Shield,
  Bell,
  Search,
  User,
  LogOut,
  Users,
  BrainCircuit,
  ClipboardList,
} from 'lucide-react';
import { ScreenId } from '../types';

interface LayoutProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  pageTitle?: string;
  children: React.ReactNode;
  userRole?: 'admin' | 'enumerator';
  toastMessage?: string | null;
  onCloseToast?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  currentScreen,
  onNavigate,
  children,
  toastMessage,
  onCloseToast,
}) => {
  return (
    <div className="min-h-screen bg-[#f4f7fb] flex text-[#0b1c30] antialiased">
      {/* LEFT SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none">
        <div>
          {/* Top Logo / Branding */}
          <div className="p-6 border-b border-slate-100 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#050e1d] flex items-center justify-center text-white shadow-xs">
              <Shield className="w-5 h-5 text-white fill-current" />
            </div>
            <div>
              <div className="text-base font-extrabold text-[#050e1d] tracking-tight">Verify Ai</div>
              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                ADMIN TERMINAL
              </div>
            </div>
          </div>

          {/* Main Navigation Links */}
          <nav className="p-4 space-y-1">
            {/* 1. Dashboard */}
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                currentScreen === 'dashboard'
                  ? 'text-slate-800 hover:bg-slate-100/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-slate-500" />
              <span>Dashboard</span>
            </button>

            {/* 2. Verification Queue */}
            <button
              type="button"
              onClick={() => onNavigate('verification_queue')}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                currentScreen === 'verification_queue'
                  ? 'bg-[#002147] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <CheckSquare className="w-4 h-4 text-slate-500" />
              <span>Verification Queue</span>
            </button>

            {/* 3. Enumerators */}
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 transition-all text-left cursor-pointer"
            >
              <Users className="w-4 h-4 text-slate-500" />
              <span>Enumerators</span>
            </button>

            {/* 4. AI Insights */}
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                currentScreen === 'reports' || currentScreen === 'flagged_review'
                  ? 'bg-[#002147] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <BrainCircuit className="w-4 h-4 text-slate-500" />
              <span>AI Insights</span>
            </button>

            {/* ENUMERATOR TOOLS Section */}
            <div className="pt-5 pb-2 px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              ENUMERATOR TOOLS
            </div>

            {/* Field Tasks (Active in screenshot) */}
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                currentScreen === 'dashboard' || currentScreen === 'enumerator_dashboard'
                  ? 'bg-[#051c38] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <ClipboardList className={`w-4 h-4 ${currentScreen === 'dashboard' || currentScreen === 'enumerator_dashboard' ? 'text-white' : 'text-slate-500'}`} />
              <span>Field Tasks</span>
            </button>

            {/* Data Upload */}
            <button
              type="button"
              onClick={() => onNavigate('batch_uploads')}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer ${
                currentScreen === 'batch_uploads'
                  ? 'bg-[#051c38] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <UploadCloud className="w-4 h-4 text-slate-500" />
              <span>Data Upload</span>
            </button>
          </nav>
        </div>

        {/* Bottom Sidebar User Pill */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#ebf3fb] border border-blue-100/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#050e1d] flex items-center justify-center text-white font-bold text-xs shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="leading-tight truncate">
                <div className="text-xs font-bold text-slate-900 truncate">Super Admin</div>
                <div className="text-[10px] text-slate-500 truncate">admin@verifyng.gov</div>
              </div>
            </div>

            {/* Logout button */}
            <button
              type="button"
              title="Logout"
              onClick={() => onNavigate('portal_login')}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-white/80 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN BODY */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0">
          {/* Search Bar */}
          <div className="relative w-80 sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records, enumerators..."
              className="w-full bg-[#f4f7fb] border border-slate-200/90 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#002147] focus:bg-white transition-all"
            />
          </div>

          {/* Right Icon Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Bell */}
            <button
              type="button"
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
            </button>

            {/* Settings Gear */}
            <button
              type="button"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#050e1d] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 font-bold text-xs">
            ✓
          </div>
          <span className="text-xs font-semibold">{toastMessage}</span>
          {onCloseToast && (
            <button
              onClick={onCloseToast}
              className="ml-3 text-slate-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
};
