'use client';

import React, { useEffect, useState } from 'react';
import { Order } from '@/types/canteen';
import { formatINR } from '@/lib/utils';
import QRCode from 'qrcode';
import { CheckCircle2, Clock, QrCode, ArrowRight, ShieldCheck } from 'lucide-react';

interface OrderConfirmedModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onViewOrderTimeline: (order: Order) => void;
}

export const OrderConfirmedModal: React.FC<OrderConfirmedModalProps> = ({
  order,
  isOpen,
  onClose,
  onViewOrderTimeline,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (order?.qrCodeData) {
      QRCode.toDataURL(order.qrCodeData, {
        width: 200,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Failed to generate QR code', err));
    }
  }, [order]);

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Success Header */}
        <div className="p-6 text-center bg-gradient-to-b from-emerald-50 to-white border-b border-slate-100 flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 shadow-md shadow-emerald-500/10">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full mb-1">
            Order Confirmed
          </span>
          <h2 className="text-xl font-extrabold text-slate-900">Payment Successful</h2>
          <p className="text-xs text-slate-500 mt-1">
            Your pre-order has entered the canteen kitchen queue.
          </p>
        </div>

        {/* Token and Slot Box */}
        <div className="p-6 space-y-4">
          <div className="bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-2xl p-4 text-center shadow-md relative overflow-hidden">
            <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-widest">
              Pickup Token Number
            </div>
            <div className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight my-1">
              {order.tokenNumber}
            </div>
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Window: <strong>{order.pickupSlotLabel}</strong></span>
            </div>
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Order QR Code" className="w-36 h-36 rounded-lg shadow-sm" />
            ) : (
              <div className="w-36 h-36 bg-slate-200 animate-pulse rounded-lg flex items-center justify-center">
                <QrCode className="w-8 h-8 text-slate-400" />
              </div>
            )}
            <span className="text-[10px] text-slate-500 font-medium mt-2">
              Scan at Counter #1 when status reaches READY
            </span>
          </div>

          {/* Order Details Mini-list */}
          <div className="text-xs text-slate-600 space-y-1">
            <div className="flex justify-between font-medium">
              <span>Order Ref:</span>
              <span className="text-slate-900 font-bold">#{order.orderNumber}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Total Paid:</span>
              <span className="text-slate-900 font-bold">{formatINR(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Items:</span>
              <span className="text-slate-800 line-clamp-1">
                {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-xl text-xs font-bold transition"
          >
            Back to Menu
          </button>

          <button
            onClick={() => {
              onClose();
              onViewOrderTimeline(order);
            }}
            className="flex-1 flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl text-xs font-bold shadow-md shadow-orange-600/20 transition"
          >
            <span>Live Tracking</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
