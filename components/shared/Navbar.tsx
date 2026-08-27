'use client';

import React from 'react';
import { User } from '@/types/canteen';
import { Utensils, ShoppingBag, UserCheck, Shield } from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  cartCount: number;
  onOpenCart?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  cartCount,
  onOpenCart,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="glass-nav sticky top-8 z-40 px-4 sm:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('menu')}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                Campus Canteen
              </span>
              <span className="bg-orange-100 text-orange-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-orange-200">
                FlowOS
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Pre-Order & Smart Pickup</p>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-100/90 border border-slate-200/80 text-xs font-medium text-slate-700">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-900 font-semibold">Dinner Service Active</span>
          </div>
          <span className="text-slate-400">•</span>
          <span className="text-slate-600">7:00 – 8:00 PM</span>
          <span className="text-slate-400">•</span>
          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-semibold text-[11px]">
            50 Orders / 10 Min Cap
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {currentUser.role === 'STUDENT' && (
            <>
              {/* Navigation Tabs on Desktop */}
              <nav className="hidden sm:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70 text-xs font-medium">
                <button
                  onClick={() => setActiveTab('menu')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    activeTab === 'menu'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Today&apos;s Menu
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    activeTab === 'orders'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My Orders & QR
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    activeTab === 'profile'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Profile
                </button>
              </nav>

              {/* Cart Button */}
              <button
                onClick={onOpenCart}
                className="relative flex items-center gap-2 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-md shadow-orange-600/25 transition"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Tray</span>
                {cartCount > 0 && (
                  <span className="bg-white text-orange-600 text-[11px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-inner">
                    {cartCount}
                  </span>
                )}
              </button>
            </>
          )}

          {currentUser.role === 'STAFF' && (
            <div className="flex items-center gap-2 bg-amber-50 text-amber-900 px-3 py-1.5 rounded-xl border border-amber-200 text-xs font-semibold">
              <UserCheck className="w-4 h-4 text-amber-600" />
              <span>Kitchen Staff Portal</span>
            </div>
          )}

          {currentUser.role === 'ADMIN' && (
            <div className="flex items-center gap-2 bg-indigo-50 text-indigo-900 px-3 py-1.5 rounded-xl border border-indigo-200 text-xs font-semibold">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span>Canteen Admin</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
