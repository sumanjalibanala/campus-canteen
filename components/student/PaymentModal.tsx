'use client';

import React, { useState } from 'react';
import { PaymentMethod, PickupSlot } from '@/types/canteen';
import { formatINR } from '@/lib/utils';
import { ShieldAlert, QrCode, Smartphone, CreditCard, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface CartItemSummary {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItemSummary[];
  totalAmount: number;
  selectedSlot: PickupSlot;
  onProcessPayment: (method: PaymentMethod, simulateSuccess: boolean) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  items,
  totalAmount,
  selectedSlot,
  onProcessPayment,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('UPI_GPAY');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSimulate = async (success: boolean) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      await onProcessPayment(selectedMethod, success);
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment simulation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">Campus Digital Checkout</h2>
              <span className="bg-orange-100 text-orange-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border border-orange-200">
                Demo UPI Mode
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Pickup Slot: <strong className="text-slate-800">{selectedSlot.label}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Order Summary Pill */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Items Subtotal ({items.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
              <span className="text-slate-900 font-bold">{formatINR(totalAmount)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Convenience & Packaging Fee</span>
              <span className="text-emerald-600 font-semibold">FREE (Campus Waiver)</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-900">Total Payable</span>
              <span className="text-xl font-black text-orange-600 tracking-tight">
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
              Select UPI / Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'UPI_GPAY', name: 'Google Pay UPI', icon: Smartphone },
                { id: 'UPI_PHONEPE', name: 'PhonePe UPI', icon: Smartphone },
                { id: 'UPI_PAYTM', name: 'Paytm UPI', icon: Smartphone },
                { id: 'UPI_QR', name: 'Dynamic Campus QR', icon: QrCode },
                { id: 'CARD', name: 'Debit / Credit Card', icon: CreditCard },
                { id: 'CAMPUS_ID', name: 'Student Campus Card', icon: CreditCard },
              ].map((method) => {
                const isSelected = selectedMethod === method.id;
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id as PaymentMethod)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition ${
                      isSelected
                        ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-500/20 text-orange-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-orange-600' : 'text-slate-400'}`} />
                    <span className="text-xs">{method.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Non-cancellation Notice */}
          <div className="bg-amber-50/80 border border-amber-200 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">No Cancellation Policy:</span>
              <span className="text-amber-800 text-[11px] leading-relaxed">
                Orders cannot be cancelled after placement to ensure kitchen batch preparation accuracy and minimize campus food waste.
              </span>
            </div>
          </div>

          {/* Error Message if Simulation Failed */}
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Footer with Demo Simulator Triggers */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 text-center sm:text-left">
            <span>Payment Simulation Controls</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => handleSimulate(false)}
              disabled={isProcessing}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-3 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>Simulate Failure</span>
            </button>

            <button
              onClick={() => handleSimulate(true)}
              disabled={isProcessing}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-md shadow-emerald-600/25 transition active:scale-95 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pay & Confirm ({formatINR(totalAmount)})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
