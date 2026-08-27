'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '@/types/canteen';
import { formatINR, formatReadableDate } from '@/lib/utils';
import QRCode from 'qrcode';
import {
  Clock,
  CheckCircle2,
  QrCode,
  UtensilsCrossed,
  ChefHat,
  PackageCheck,
  ShoppingBag,
  ArrowLeft,
  Flame,
  Check,
} from 'lucide-react';

interface OrderTrackingViewProps {
  orders: Order[];
  currentUserId: string;
  selectedOrderId?: string | null;
  onBackToMenu: () => void;
}

const TIMELINE_STEPS: { status: OrderStatus; label: string; description: string; icon: any }[] = [
  {
    status: 'CONFIRMED',
    label: 'Order Placed & Paid',
    description: 'Payment confirmed. Token generated and added to kitchen queue.',
    icon: CheckCircle2,
  },
  {
    status: 'ACCEPTED',
    label: 'Kitchen Accepted',
    description: 'Order acknowledged by head chef and scheduled for batch slot.',
    icon: UtensilsCrossed,
  },
  {
    status: 'PREPARING',
    label: 'Batch Cooking',
    description: 'Bulk meals and fresh items are being packed in the kitchen.',
    icon: ChefHat,
  },
  {
    status: 'READY',
    label: 'Ready for Pickup',
    description: 'Food is boxed and staged at Counter #1. Show your QR / Token.',
    icon: PackageCheck,
  },
  {
    status: 'PICKED_UP',
    label: 'Picked Up & Completed',
    description: 'Token verified by counter staff and food handed over.',
    icon: Check,
  },
];

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'PENDING_PAYMENT':
      return 0;
    case 'CONFIRMED':
      return 1;
    case 'ACCEPTED':
      return 2;
    case 'PREPARING':
      return 3;
    case 'READY':
      return 4;
    case 'PICKED_UP':
      return 5;
    default:
      return 1;
  }
}

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orders,
  currentUserId,
  selectedOrderId,
  onBackToMenu,
}) => {
  const userOrders = orders.filter((o) => o.userId === currentUserId || !o.userId.startsWith('user-student-'));
  
  // Find active order or the specifically selected one
  const defaultOrder =
    (selectedOrderId ? userOrders.find((o) => o.id === selectedOrderId) : null) ||
    userOrders.find((o) => o.status !== 'PICKED_UP') ||
    userOrders[0];

  const [activeOrder, setActiveOrder] = useState<Order | null>(defaultOrder || null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (defaultOrder) {
      setActiveOrder(defaultOrder);
    }
  }, [selectedOrderId, orders]);

  useEffect(() => {
    if (activeOrder?.qrCodeData) {
      QRCode.toDataURL(activeOrder.qrCodeData, {
        width: 220,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('Failed to generate QR', err));
    }
  }, [activeOrder]);

  if (!activeOrder) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center max-w-md mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Nothing cooking yet</h3>
        <p className="text-xs text-slate-500">
          You have no active dinner orders. Browse today's campus menu and pre-order your slot.
        </p>
        <button
          onClick={onBackToMenu}
          className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition"
        >
          View Today's Menu
        </button>
      </div>
    );
  }

  const currentStep = getStepIndex(activeOrder.status);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToMenu}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Orders List:</span>
          <select
            value={activeOrder.id}
            onChange={(e) => {
              const selected = userOrders.find((o) => o.id === e.target.value);
              if (selected) setActiveOrder(selected);
            }}
            className="text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          >
            {userOrders.map((o) => (
              <option key={o.id} value={o.id}>
                #{o.orderNumber} ({o.tokenNumber}) — {o.status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: QR & Token Card on Left, Live Timeline on Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Token & High-Contrast QR */}
        <div className="md:col-span-5 space-y-4">
          <div className="glass-card rounded-3xl p-5 bg-white border border-slate-200/80 shadow-md">
            <div className="bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 text-white rounded-2xl p-5 text-center shadow-lg relative overflow-hidden">
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">
                Pickup Token
              </div>
              <div className="text-4xl sm:text-5xl font-black text-white tracking-tight my-1">
                {activeOrder.tokenNumber}
              </div>
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300 font-medium">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Slot: <strong>{activeOrder.pickupSlotLabel}</strong></span>
              </div>
            </div>

            {/* High Contrast QR Code Container */}
            <div className="mt-4 flex flex-col items-center justify-center p-4 bg-slate-50/80 border border-slate-200 rounded-2xl">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code for Order ${activeOrder.orderNumber}`}
                  className="w-44 h-44 rounded-xl shadow-sm border border-white"
                />
              ) : (
                <div className="w-44 h-44 bg-slate-200 animate-pulse rounded-xl flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-slate-400" />
                </div>
              )}
              <div className="mt-3 text-center">
                <span className="text-xs font-bold text-slate-800 block">
                  Scan at Counter #1
                </span>
                <span className="text-[11px] text-slate-500">
                  Ref: #{activeOrder.orderNumber} • {formatINR(activeOrder.totalAmount)}
                </span>
              </div>
            </div>

            {/* Order Items List */}
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Order Items ({activeOrder.items.length})
              </div>
              <div className="space-y-1.5">
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{item.quantity}x</span>
                      <span>{item.name}</span>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Status Progress Timeline */}
        <div className="md:col-span-7 space-y-4">
          <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Live Order Progress</h3>
                <p className="text-xs text-slate-500">
                  Ordered at {formatReadableDate(activeOrder.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase ${
                    activeOrder.status === 'READY'
                      ? 'bg-emerald-500 text-white animate-pulse shadow-md shadow-emerald-500/25'
                      : activeOrder.status === 'PICKED_UP'
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-orange-100 text-orange-800'
                  }`}
                >
                  {activeOrder.status === 'READY' ? 'READY FOR PICKUP' : activeOrder.status}
                </span>
              </div>
            </div>

            {/* Stepper Timeline */}
            <div className="py-6 px-2 space-y-6 relative">
              {/* Connecting line */}
              <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-slate-200 -z-0"></div>

              {TIMELINE_STEPS.map((step, idx) => {
                const stepNumber = idx + 1;
                const isPassed = currentStep > stepNumber;
                const isCurrent = currentStep === stepNumber;
                const Icon = step.icon;

                return (
                  <div key={step.status} className="relative z-10 flex items-start gap-4">
                    {/* Circle Node */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs transition-all ${
                        isPassed
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : isCurrent
                          ? 'bg-orange-600 text-white ring-4 ring-orange-100 shadow-md scale-110'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Step Content */}
                    <div className="flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-xs sm:text-sm font-bold ${
                            isCurrent
                              ? 'text-orange-950 font-extrabold'
                              : isPassed
                              ? 'text-slate-900'
                              : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </h4>

                        {isCurrent && (
                          <span className="text-[10px] bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full">
                            In Progress
                          </span>
                        )}
                        {isPassed && (
                          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Done
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-xs mt-0.5 ${
                          isCurrent ? 'text-slate-600 font-medium' : 'text-slate-400'
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ready State Callout Banner */}
            {activeOrder.status === 'READY' && (
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center gap-3 animate-in fade-in">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950">
                    Your tray is ready at Counter #1!
                  </h4>
                  <p className="text-[11px] text-emerald-800">
                    Please show token <strong className="text-emerald-950 font-black">{activeOrder.tokenNumber}</strong> or the QR code to canteen staff for fast handover.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
