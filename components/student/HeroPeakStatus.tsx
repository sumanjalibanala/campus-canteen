'use client';

import React from 'react';
import { PickupSlot, Order, DailyFoodRotation } from '@/types/canteen';
import { Clock, Flame, Sparkles, ArrowRight, QrCode, CheckCircle2, ChevronRight } from 'lucide-react';

interface HeroPeakStatusProps {
  userName: string;
  nextAvailableSlot?: PickupSlot;
  activeOrder?: Order;
  todayRotation?: DailyFoodRotation;
  onSelectSlotAndScroll: (slotId: string) => void;
  onViewActiveOrder: (order: Order) => void;
}

export const HeroPeakStatus: React.FC<HeroPeakStatusProps> = ({
  userName,
  nextAvailableSlot,
  activeOrder,
  todayRotation,
  onSelectSlotAndScroll,
  onViewActiveOrder,
}) => {
  return (
    <section className="space-y-4 mb-6">
      {/* Active Order Highlight Card (if any) */}
      {activeOrder && activeOrder.status !== 'PICKED_UP' && (
        <div
          onClick={() => onViewActiveOrder(activeOrder)}
          className="glass-card cursor-pointer bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 sm:p-5 rounded-2xl shadow-lg shadow-orange-500/20 border border-orange-400/40 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase">
                  Active Order #{activeOrder.orderNumber}
                </span>
                <span className="bg-emerald-400 text-emerald-950 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase animate-pulse">
                  {activeOrder.status === 'READY' ? 'READY FOR PICKUP' : activeOrder.status}
                </span>
              </div>

              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Token: {activeOrder.tokenNumber}
                </span>
                <span className="text-white/80 text-xs font-medium">
                  • Slot: {activeOrder.pickupSlotLabel}
                </span>
              </div>

              <p className="text-white/90 text-xs font-medium line-clamp-1">
                {activeOrder.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
              </p>
            </div>

            <div className="flex flex-col items-center gap-1.5 shrink-0 bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/20 group-hover:bg-white/20 transition">
              <QrCode className="w-6 h-6 text-white" />
              <span className="text-[10px] font-bold tracking-tight">Show QR</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Flow Status Hero */}
      <div className="glass-panel p-5 sm:p-7 rounded-3xl relative overflow-hidden bg-white/90">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 font-medium text-xs sm:text-sm">
                Good evening, <strong className="text-slate-900 font-bold">{userName}</strong> 👋
              </span>
              <span className="inline-flex items-center gap-1 bg-amber-100/80 text-amber-900 border border-amber-200/80 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <Flame className="w-3 h-3 text-amber-600" />
                Dinner Service (7:00 PM – 8:00 PM)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Skip the queue. <span className="text-orange-600">Pick up smarter.</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-slate-800">Canteen Status:</span>
                <span>Moderate Demand (~12 min turnaround)</span>
              </div>
              <span className="text-slate-300 hidden sm:inline">•</span>
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <span>{todayRotation?.themeName || 'Tuesday 🥚 Egg & Veg Special'}</span>
              </div>
            </div>
          </div>

          {/* Next Available Pickup CTA */}
          {nextAvailableSlot && (
            <div className="shrink-0 bg-gradient-to-b from-orange-50/80 to-amber-50/50 border border-orange-200/80 rounded-2xl p-4 flex flex-col items-start sm:items-end gap-2 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-950">
                <Clock className="w-3.5 h-3.5 text-orange-600" />
                <span>Next Available Slot</span>
              </div>
              <div className="text-lg font-black text-orange-600 tracking-tight">
                {nextAvailableSlot.label}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {nextAvailableSlot.capacity - nextAvailableSlot.bookedCount} slots remaining
              </div>
              <button
                onClick={() => onSelectSlotAndScroll(nextAvailableSlot.id)}
                className="w-full sm:w-auto mt-1 flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm active:scale-95 transition"
              >
                <span>Reserve Slot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
