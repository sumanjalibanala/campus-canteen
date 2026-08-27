'use client';

import React, { useState } from 'react';
import { PickupSlot, Order, OrderStatus } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { Clock, Flame, CheckCircle2, ChefHat } from 'lucide-react';

interface BatchPrepSummaryProps {
  slots: PickupSlot[];
  orders: Order[];
  onOrderUpdated: () => void;
}

export const BatchPrepSummary: React.FC<BatchPrepSummaryProps> = ({
  slots,
  orders,
  onOrderUpdated,
}) => {
  // Default to the first busy slot
  const [selectedSlotId, setSelectedSlotId] = useState<string>(slots[1]?.id || slots[0]?.id || 'slot-2');
  const [batchActionFeedback, setBatchActionFeedback] = useState<string | null>(null);

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const batchSummary = selectedSlotId ? CanteenStore.getSlotBatchSummary(selectedSlotId) : null;
  const slotOrders = orders.filter((o) => o.pickupSlotId === selectedSlotId && o.status !== 'PICKED_UP');

  const handleBatchAdvance = (targetStatus: OrderStatus) => {
    if (!selectedSlotId) return;
    const updated = CanteenStore.batchAdvanceSlotOrders(selectedSlotId, targetStatus);
    setBatchActionFeedback(`Updated ${updated} order(s) to ${targetStatus} for ${selectedSlot?.label}`);
    onOrderUpdated();
    setTimeout(() => setBatchActionFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* 10-Minute Slot Selector Carousel */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-600" />
            <span>Select Pickup Slot to View Batch Demand</span>
          </label>
          <span className="text-xs text-slate-500 font-medium">80% Bulk / 20% Fresh Model</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {slots.map((slot) => {
            const isSelected = selectedSlotId === slot.id;

            return (
              <button
                key={slot.id}
                onClick={() => setSelectedSlotId(slot.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20 border-orange-600 ring-2 ring-orange-400/30'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300 hover:bg-orange-50/40'
                }`}
              >
                <div className="text-[11px] font-bold tracking-tight line-clamp-1">
                  {slot.label.split('–')[0].trim()}
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <span
                    className={`text-lg font-black tracking-tight ${
                      isSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {slot.bookedCount}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      isSelected ? 'text-orange-200' : 'text-slate-400'
                    }`}
                  >
                    /{slot.capacity}
                  </span>
                </div>
                <div
                  className={`text-[9px] font-bold uppercase mt-1 px-1.5 py-0.5 rounded-md inline-block ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : slot.status === 'FULL'
                      ? 'bg-rose-100 text-rose-800'
                      : slot.status === 'LIMITED'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {slot.status}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Batch Feedback Banner */}
      {batchActionFeedback && (
        <div className="bg-emerald-50 border border-emerald-300 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-900 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-bold">{batchActionFeedback}</span>
        </div>
      )}

      {/* Main Aggregated Batch Card */}
      {batchSummary && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Aggregated Cooking Quantities */}
          <div className="lg:col-span-8 space-y-5">
            <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Batch Preparation Plan: {batchSummary.slotLabel}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Total: <strong className="text-slate-800">{batchSummary.totalOrders} active orders</strong> ({batchSummary.totalItemsCount} total food portions)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-orange-100 text-orange-800 text-xs font-bold px-3 py-1 rounded-full border border-orange-200">
                    {batchSummary.bulkItemsCount} Bulk (80%)
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
                    {batchSummary.freshItemsCount} Fresh (20%)
                  </span>
                </div>
              </div>

              {/* Aggregated Dish Grid */}
              <div className="mt-5 space-y-4">
                {batchSummary.items.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-500">
                    No active orders placed for this slot yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {batchSummary.items.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-orange-300 transition"
                      >
                        <div className="flex items-center gap-2.5">
                          {item.foodType === 'veg' && <span className="veg-badge scale-90"></span>}
                          {item.foodType === 'egg' && <span className="egg-badge scale-90"></span>}
                          {item.foodType === 'non-veg' && <span className="non-veg-badge scale-90"></span>}

                          <div>
                            <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                              {item.name}
                            </h4>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {item.preparationType === 'BULK_80' ? '🥘 Bulk Prepared' : '🍳 Fresh Tawa'} • Across {item.ordersCount} tickets
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xl font-black text-orange-600">
                            {item.totalQuantity}x
                          </span>
                          <span className="text-[10px] text-slate-400 block font-semibold">
                            portions
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: 1-Click Slot Batch Orchestration */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-card rounded-3xl p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <ChefHat className="w-4 h-4" />
                <span>Batch Kitchen Flow</span>
              </div>

              <h4 className="text-base font-extrabold text-white">
                Advance All {batchSummary.slotLabel} Orders
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Rather than managing tickets one by one, advance the entire 10-minute batch simultaneously as cooking progresses.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  onClick={() => handleBatchAdvance('ACCEPTED')}
                  disabled={slotOrders.length === 0}
                  className="w-full flex items-center justify-between bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 p-3 rounded-2xl text-xs font-bold transition active:scale-95"
                >
                  <span>1. Acknowledge Batch</span>
                  <span className="bg-slate-700 text-[10px] px-2 py-0.5 rounded-lg">ACCEPTED</span>
                </button>

                <button
                  onClick={() => handleBatchAdvance('PREPARING')}
                  disabled={slotOrders.length === 0}
                  className="w-full flex items-center justify-between bg-orange-600/30 hover:bg-orange-600/40 border border-orange-500/40 text-orange-200 p-3 rounded-2xl text-xs font-bold transition active:scale-95"
                >
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span>2. Start Bulk Cooking</span>
                  </span>
                  <span className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-lg font-bold">
                    PREPARING
                  </span>
                </button>

                <button
                  onClick={() => handleBatchAdvance('READY')}
                  disabled={slotOrders.length === 0}
                  className="w-full flex items-center justify-between bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-2xl text-xs font-extrabold shadow-lg shadow-emerald-600/30 transition active:scale-95"
                >
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>3. Mark Slot as READY</span>
                  </span>
                  <span className="bg-white text-emerald-800 text-[10px] px-2.5 py-0.5 rounded-lg font-black">
                    READY
                  </span>
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700/80 text-[11px] text-slate-400">
                💡 Marking ready sends instant notification to students that their tray is waiting at Counter #1.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
