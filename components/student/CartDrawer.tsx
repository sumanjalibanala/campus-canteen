'use client';

import React from 'react';
import { MenuItem, PickupSlot } from '@/types/canteen';
import { SlotPicker } from './SlotPicker';
import { formatINR } from '@/lib/utils';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldAlert, X } from 'lucide-react';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (item: MenuItem, delta: number) => void;
  onClearCart: () => void;
  slots: PickupSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onClearCart,
  slots,
  selectedSlotId,
  onSelectSlot,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, i) => sum + i.item.price * i.quantity, 0);
  const totalItemsCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const selectedSlot = slots.find((s) => s.id === selectedSlotId);
  const isSlotValid = selectedSlot && selectedSlot.status !== 'FULL' && selectedSlot.status !== 'CLOSED';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl flex flex-col justify-between border-l border-slate-200/80 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Your Dinner Tray</h2>
              <p className="text-xs text-slate-500">{totalItemsCount} item(s) selected</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-xs text-slate-400 hover:text-rose-600 font-semibold px-2 py-1 transition"
                title="Clear tray"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center text-sm font-bold"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Your tray is empty</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Explore today's menu to add hot thalis, biryani, or snacks before your pickup window.
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Selected Dishes
                </div>
                <div className="space-y-2.5">
                  {cartItems.map(({ item, quantity }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-200/70"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            {item.foodType === 'veg' && <span className="veg-badge scale-75"></span>}
                            {item.foodType === 'egg' && <span className="egg-badge scale-75"></span>}
                            {item.foodType === 'non-veg' && <span className="non-veg-badge scale-75"></span>}
                            <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">
                              {item.name}
                            </h4>
                          </div>
                          <span className="text-xs font-bold text-orange-600">
                            {formatINR(item.price)}
                          </span>
                        </div>
                      </div>

                      {/* Stepper */}
                      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 shadow-sm shrink-0">
                        <button
                          onClick={() => onUpdateQuantity(item, -1)}
                          className="w-6 h-6 rounded-lg bg-slate-50 hover:bg-orange-50 hover:text-orange-600 text-slate-600 flex items-center justify-center font-bold text-xs transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-extrabold text-slate-900 w-5 text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item, 1)}
                          disabled={quantity >= item.stock}
                          className="w-6 h-6 rounded-lg bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-40 flex items-center justify-center font-bold text-xs transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slot Picker Component */}
              <div className="pt-2 border-t border-slate-100">
                <SlotPicker
                  slots={slots}
                  selectedSlotId={selectedSlotId}
                  onSelectSlot={onSelectSlot}
                />
              </div>

              {/* Non-cancellation Alert */}
              <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  <strong>Notice:</strong> Campus canteen orders cannot be modified or cancelled after checkout.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer with Total & Proceed button */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-slate-100 bg-slate-50/80 space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Subtotal ({totalItemsCount} portions)</span>
                <span className="font-semibold text-slate-800">{formatINR(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Pickup Slot</span>
                <span className="font-bold text-slate-900">
                  {selectedSlot?.label || 'Not Selected'}
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                <span>Total Amount</span>
                <span className="text-xl font-black text-orange-600 tracking-tight">
                  {formatINR(totalAmount)}
                </span>
              </div>
            </div>

            <button
              onClick={onProceedToCheckout}
              disabled={!isSlotValid}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-xs sm:text-sm py-3.5 rounded-2xl shadow-lg shadow-orange-600/25 active:scale-95 transition"
            >
              <span>Proceed to Digital Payment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
