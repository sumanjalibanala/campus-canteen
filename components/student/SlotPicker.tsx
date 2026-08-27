'use client';

import React from 'react';
import { PickupSlot } from '@/types/canteen';
import { Clock, CheckCircle, AlertTriangle, XCircle, Sparkles } from 'lucide-react';

interface SlotPickerProps {
  slots: PickupSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
}

export const SlotPicker: React.FC<SlotPickerProps> = ({
  slots,
  selectedSlotId,
  onSelectSlot,
}) => {
  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const nextAvailableSlot = slots.find(
    (s) => s.status !== 'FULL' && s.status !== 'CLOSED' && s.bookedCount < s.capacity
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-orange-600" />
            <span>Select 10-Minute Pickup Window</span>
          </label>
          <span className="text-[11px] text-slate-500 font-medium">50 students / slot cap</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Pick your estimated arrival window to avoid queue congestion.
        </p>
      </div>

      {/* Grid of 10-minute slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {slots.map((slot) => {
          const isSelected = selectedSlotId === slot.id;
          const isFull = slot.status === 'FULL' || slot.bookedCount >= slot.capacity;
          const isClosed = slot.status === 'CLOSED';
          const isLimited = slot.status === 'LIMITED' && !isFull;
          const remaining = Math.max(0, slot.capacity - slot.bookedCount);

          let statusBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          let statusText = 'AVAILABLE';
          if (isFull) {
            statusBadgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
            statusText = 'FULL';
          } else if (isLimited) {
            statusBadgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
            statusText = `LIMITED (${remaining} left)`;
          } else if (isClosed) {
            statusBadgeClass = 'bg-slate-100 text-slate-500 border-slate-200';
            statusText = 'CLOSED';
          }

          return (
            <div
              key={slot.id}
              onClick={() => {
                if (!isFull && !isClosed) {
                  onSelectSlot(slot.id);
                }
              }}
              className={`relative p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isClosed || isFull
                  ? 'bg-slate-50/80 border-slate-200 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20 shadow-sm'
                  : 'bg-white border-slate-200/90 hover:border-orange-300 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? 'border-orange-600 bg-orange-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">
                      {slot.label}
                    </span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${statusBadgeClass}`}
                >
                  {statusText}
                </span>
              </div>

              {/* Progress bar of slot utilization */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isFull ? 'bg-rose-500' : isLimited ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{
                      width: `${Math.min(100, (slot.bookedCount / slot.capacity) * 100)}%`,
                    }}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium shrink-0">
                  {slot.bookedCount}/{slot.capacity} booked
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Suggested Slot Recommendation if full or none selected */}
      {selectedSlot?.status === 'FULL' && nextAvailableSlot && (
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-900 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>{selectedSlot.label}</strong> is full. Next available:{' '}
              <strong className="text-amber-950">{nextAvailableSlot.label}</strong>
            </span>
          </div>
          <button
            onClick={() => onSelectSlot(nextAvailableSlot.id)}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-xl text-[11px] shrink-0 shadow-sm"
          >
            Select Next
          </button>
        </div>
      )}
    </div>
  );
};
