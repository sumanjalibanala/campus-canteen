'use client';

import React from 'react';
import { PickupSlot, Order } from '@/types/canteen';
import { ChefHat, QrCode, Layers, ClipboardList, PackageCheck, RefreshCw } from 'lucide-react';

interface StaffHeaderProps {
  activeTab: 'batch' | 'kanban' | 'scanner' | 'stock';
  onSelectTab: (tab: 'batch' | 'kanban' | 'scanner' | 'stock') => void;
  slots: PickupSlot[];
  orders: Order[];
  onRefresh: () => void;
}

export const StaffHeader: React.FC<StaffHeaderProps> = ({
  activeTab,
  onSelectTab,
  slots,
  orders,
  onRefresh,
}) => {
  const activeOrders = orders.filter((o) => o.status !== 'PICKED_UP');
  const readyOrders = orders.filter((o) => o.status === 'READY');
  const totalExpectedOrders = slots.reduce((sum, s) => sum + s.bookedCount, 0);

  return (
    <div className="space-y-4 mb-6">
      {/* Top Banner */}
      <div className="glass-panel p-5 sm:p-6 rounded-3xl bg-white/95 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-200/80 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <ChefHat className="w-3.5 h-3.5 text-amber-700" />
              Kitchen & Pickup Operations
            </span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="text-xs text-slate-500 font-semibold">
              Peak Service: 7:00 PM – 8:00 PM
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Dinner Demand & Batch Kitchen Board
          </h1>
          <p className="text-xs text-slate-500">
            Bulk-prepare food by 10-minute slots to serve 50 students per 10 minutes without congestion.
          </p>
        </div>

        {/* Quick KPI stats */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Expected Dinner</span>
            <span className="text-base font-black text-slate-900">{totalExpectedOrders} orders</span>
          </div>

          <div className="bg-orange-50 border border-orange-200/80 rounded-2xl px-3.5 py-2 text-center">
            <span className="text-[10px] uppercase font-bold text-orange-600 block">In Kitchen</span>
            <span className="text-base font-black text-orange-700">{activeOrders.length} active</span>
          </div>

          <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl px-3.5 py-2 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-600 block">At Counter</span>
            <span className="text-base font-black text-emerald-700">{readyOrders.length} ready</span>
          </div>

          <button
            onClick={onRefresh}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 shadow-sm active:scale-95 transition"
            title="Refresh kitchen orders"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => onSelectTab('batch')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm ${
            activeTab === 'batch'
              ? 'bg-orange-600 text-white shadow-orange-600/20'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Batch Preparation Summary (80/20 Rule)</span>
        </button>

        <button
          onClick={() => onSelectTab('kanban')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm ${
            activeTab === 'kanban'
              ? 'bg-slate-900 text-white shadow-slate-900/20'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Live Order Kanban</span>
        </button>

        <button
          onClick={() => onSelectTab('scanner')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm ${
            activeTab === 'scanner'
              ? 'bg-emerald-600 text-white shadow-emerald-600/20'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Fast Counter QR Scanner</span>
        </button>

        <button
          onClick={() => onSelectTab('stock')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm ${
            activeTab === 'stock'
              ? 'bg-amber-600 text-white shadow-amber-600/20'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          <span>Kitchen Stock Toggles</span>
        </button>
      </div>
    </div>
  );
};
