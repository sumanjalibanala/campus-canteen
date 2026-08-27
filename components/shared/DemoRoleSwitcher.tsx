'use client';

import React from 'react';
import { User, UserRole } from '@/types/canteen';
import { SAMPLE_USERS } from '@/lib/mock-data';
import { CanteenStore } from '@/lib/storage';
import { GraduationCap, UtensilsCrossed, ShieldCheck, Flame, RotateCcw } from 'lucide-react';

interface DemoRoleSwitcherProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  onRefreshData?: () => void;
}

export const DemoRoleSwitcher: React.FC<DemoRoleSwitcherProps> = ({
  currentUser,
  onUserChange,
  onRefreshData,
}) => {
  const handleSelectRole = (role: UserRole) => {
    const matched = SAMPLE_USERS.find((u) => u.role === role);
    if (matched) {
      CanteenStore.setCurrentUser(matched);
      onUserChange(matched);
    }
  };

  const handleSimulatePeak = () => {
    CanteenStore.simulatePeakRush();
    if (onRefreshData) onRefreshData();
  };

  const handleReset = () => {
    if (confirm('Reset all canteen demo data back to clean initial state?')) {
      CanteenStore.resetDemoData();
      if (onRefreshData) onRefreshData();
    }
  };

  return (
    <div className="bg-slate-900 text-white text-xs py-2 px-3 sm:px-6 shadow-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold text-slate-300 tracking-wide uppercase text-[10px]">
            Faculty Demo Mode
          </span>
          <span className="hidden md:inline-block text-slate-500">|</span>
          <span className="hidden md:inline-block text-slate-300">
            Active: <strong className="text-white">{currentUser.name}</strong> ({currentUser.email})
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <button
            onClick={() => handleSelectRole('STUDENT')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all font-medium ${
              currentUser.role === 'STUDENT'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student View</span>
          </button>

          <button
            onClick={() => handleSelectRole('STAFF')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all font-medium ${
              currentUser.role === 'STAFF'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Kitchen / Counter</span>
          </button>

          <button
            onClick={() => handleSelectRole('ADMIN')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all font-medium ${
              currentUser.role === 'ADMIN'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin / Flow</span>
          </button>

          <div className="h-4 w-[1px] bg-slate-700 mx-1 hidden sm:block"></div>

          <button
            onClick={handleSimulatePeak}
            title="Simulate 200 students peak rush load across 10-minute windows"
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-medium transition"
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Simulate Peak Rush</span>
            <span className="sm:hidden">Peak</span>
          </button>

          <button
            onClick={handleReset}
            title="Reset data to initial state"
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
