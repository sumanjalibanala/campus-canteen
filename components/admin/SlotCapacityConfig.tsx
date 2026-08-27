'use client';

import React from 'react';
import { PickupSlot } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { Clock, Plus, Minus, Power } from 'lucide-react';

interface SlotCapacityConfigProps {
  slots: PickupSlot[];
  onSlotsUpdated: () => void;
}

export const SlotCapacityConfig: React.FC<SlotCapacityConfigProps> = ({
  slots,
  onSlotsUpdated,
}) => {
  const handleAdjustCapacity = (slotId: string, currentCap: number, delta: number) => {
    CanteenStore.updateSlotCapacity(slotId, currentCap + delta);
    onSlotsUpdated();
  };

  const handleToggleSlot = (slotId: string) => {
    CanteenStore.toggleSlotStatus(slotId);
    onSlotsUpdated();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600" />
            <span>10-Minute Slot Capacity Orchestrator</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure student booking ceilings per 10-minute interval (Default: 50 students / slot).
          </p>
        </div>

        <div className="space-y-3">
          {slots.map((slot) => {
            const isClosed = slot.status === 'CLOSED';
            const isFull = slot.status === 'FULL';

            return (
              <div
                key={slot.id}
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  isClosed
                    ? 'bg-slate-50 border-slate-200 opacity-60'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{slot.label}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isClosed
                          ? 'bg-slate-200 text-slate-700'
                          : isFull
                          ? 'bg-rose-100 text-rose-800'
                          : slot.status === 'LIMITED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {slot.status}
                    </span>
                  </div>

                  <span className="text-xs text-slate-500 mt-0.5 block">
                    Current Bookings: <strong>{slot.bookedCount}</strong> / {slot.capacity}
                  </span>
                </div>

                {/* Capacity Adjust Stepper & Status Toggle */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => handleAdjustCapacity(slot.id, slot.capacity, -5)}
                      className="w-7 h-7 rounded-lg bg-white hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center transition"
                      title="-5 capacity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <span className="text-xs font-black text-slate-900 w-12 text-center">
                      {slot.capacity} cap
                    </span>

                    <button
                      onClick={() => handleAdjustCapacity(slot.id, slot.capacity, 5)}
                      className="w-7 h-7 rounded-lg bg-white hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center transition"
                      title="+5 capacity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleToggleSlot(slot.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                      isClosed
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{isClosed ? 'Reopen' : 'Close Slot'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
