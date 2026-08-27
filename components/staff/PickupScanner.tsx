'use client';

import React, { useState } from 'react';
import { Order } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { formatINR, formatReadableDate } from '@/lib/utils';
import { QrCode, Search, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

interface PickupScannerProps {
  orders: Order[];
  onOrderUpdated: () => void;
}

export const PickupScanner: React.FC<PickupScannerProps> = ({ orders, onOrderUpdated }) => {
  const [searchInput, setSearchInput] = useState('');
  const [scannedResult, setScannedResult] = useState<{
    success: boolean;
    order?: Order;
    error?: string;
    alreadyPickedUp?: boolean;
  } | null>(null);

  const readyOrders = orders.filter((o) => o.status === 'READY');
  const pickedUpOrders = orders.filter((o) => o.status === 'PICKED_UP').slice(0, 5);

  const handleScanOrSearch = (code: string) => {
    if (!code.trim()) return;
    const result = CanteenStore.confirmPickupByQrOrToken(code);
    setScannedResult(result);
    if (result.success) {
      onOrderUpdated();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Scanner Hero */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 bg-white border border-slate-200/80 shadow-lg text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/20">
          <QrCode className="w-9 h-9" />
        </div>

        <div>
          <span className="bg-emerald-100 text-emerald-900 font-extrabold text-[11px] px-3 py-1 rounded-full uppercase border border-emerald-200">
            Counter #1 Pickup Validator
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            Scan Student QR or Enter Token
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Validates order existence, payment confirmation, and prevents duplicate collections.
          </p>
        </div>

        {/* Input / Scanner Search Bar */}
        <div className="max-w-md mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScanOrSearch(searchInput)}
              placeholder="e.g. A1021 or CF-1021 or QR code text"
              className="w-full bg-slate-50 border border-slate-300 rounded-2xl pl-10 pr-4 py-3 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-inner"
            />
          </div>

          <button
            onClick={() => handleScanOrSearch(searchInput)}
            className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-md shadow-emerald-600/20 transition"
          >
            Verify
          </button>
        </div>

        {/* Quick Demo Token Bar */}
        <div className="pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Quick-Scan Demo Tokens (Ready for Handover)
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {readyOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => {
                  setSearchInput(o.tokenNumber);
                  handleScanOrSearch(o.tokenNumber);
                }}
                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
              >
                <span>{o.tokenNumber}</span>
                <span className="text-[10px] text-emerald-700 font-sans font-semibold">
                  ({o.studentName.split(' ')[0]})
                </span>
              </button>
            ))}

            {readyOrders.length === 0 && (
              <span className="text-xs text-slate-400">
                No orders currently marked READY. Advance an order in the Batch Summary or Kanban tab first.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Validation Result Modal / Card */}
      {scannedResult && (
        <div className="animate-in fade-in zoom-in-95 duration-200">
          {scannedResult.success && scannedResult.order && (
            <div className="glass-card rounded-3xl p-6 bg-gradient-to-b from-emerald-50 to-white border-2 border-emerald-500 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      HANDOVER CONFIRMED ✓
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      Order #{scannedResult.order.orderNumber}
                    </h3>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-2xl font-black text-slate-950 font-mono">
                    {scannedResult.order.tokenNumber}
                  </span>
                  <span className="text-xs text-slate-500 block">
                    Slot: {scannedResult.order.pickupSlotLabel}
                  </span>
                </div>
              </div>

              {/* Student & Items verification */}
              <div className="bg-white rounded-2xl p-4 border border-emerald-200/80 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Student: <strong>{scannedResult.order.studentName}</strong></span>
                  <span>{scannedResult.order.studentEmail}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-800">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    Handover Items:
                  </span>
                  {scannedResult.order.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span><strong>{i.quantity}x</strong> {i.name}</span>
                      <span className="font-semibold text-slate-900">{formatINR(i.price * i.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setScannedResult(null);
                    setSearchInput('');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition"
                >
                  Ready for Next Scan →
                </button>
              </div>
            </div>
          )}

          {/* Duplicate Pickup Warning Error */}
          {!scannedResult.success && scannedResult.alreadyPickedUp && scannedResult.order && (
            <div className="glass-card rounded-3xl p-6 bg-rose-50 border-2 border-rose-500 shadow-xl space-y-3 animate-in shake">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-md">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-800 bg-rose-200 px-2 py-0.5 rounded-full">
                    DUPLICATE REDEMPTION BLOCKED
                  </span>
                  <h3 className="text-lg font-black text-rose-950">
                    Order #{scannedResult.order.orderNumber} (Token: {scannedResult.order.tokenNumber})
                  </h3>
                </div>
              </div>

              <p className="text-xs text-rose-900 leading-relaxed font-semibold">
                {scannedResult.error}
              </p>

              <div className="text-right">
                <button
                  onClick={() => {
                    setScannedResult(null);
                    setSearchInput('');
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition"
                >
                  Dismiss Warning
                </button>
              </div>
            </div>
          )}

          {/* General Error (Not Ready / Not Found) */}
          {!scannedResult.success && !scannedResult.alreadyPickedUp && (
            <div className="glass-card rounded-3xl p-5 bg-amber-50 border border-amber-300 shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>Verification Issue</span>
              </div>
              <p className="text-xs text-amber-800 font-medium">{scannedResult.error}</p>
              <div className="text-right">
                <button
                  onClick={() => setScannedResult(null)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Handover History */}
      <div className="space-y-2 pt-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Recently Collected at Counter #1
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {pickedUpOrders.map((order) => (
            <div
              key={order.id}
              className="p-3 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-black text-slate-900">{order.tokenNumber}</span>
                  <span className="text-slate-400">•</span>
                  <span className="font-semibold text-slate-700">{order.studentName}</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {formatReadableDate(order.pickedUpAt || order.createdAt)}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                Handed Over ✓
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
