'use client';

import React from 'react';
import { MenuItem } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { formatINR } from '@/lib/utils';
import { Plus, Minus, CheckCircle, AlertTriangle, XCircle, Package } from 'lucide-react';

interface StaffStockManagerProps {
  menuItems: MenuItem[];
  onStockUpdated: () => void;
}

export const StaffStockManager: React.FC<StaffStockManagerProps> = ({
  menuItems,
  onStockUpdated,
}) => {
  const handleStockDelta = (item: MenuItem, delta: number) => {
    const newStock = Math.max(0, item.stock + delta);
    CanteenStore.updateMenuItem({
      ...item,
      stock: newStock,
      isAvailable: newStock > 0,
    });
    onStockUpdated();
  };

  const handleToggleSoldOut = (item: MenuItem) => {
    if (item.stock > 0) {
      // Mark sold out
      CanteenStore.updateMenuItem({
        ...item,
        stock: 0,
        isAvailable: false,
      });
    } else {
      // Restock with default 20 portions
      CanteenStore.updateMenuItem({
        ...item,
        stock: 20,
        isAvailable: true,
      });
    }
    onStockUpdated();
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Package className="w-4 h-4 text-orange-600" />
            <span>Kitchen Live Inventory Controls</span>
          </h2>
          <p className="text-xs text-slate-500">
            Instantly adjust portion stock or mark items SOLD OUT to protect students from placing unfulfillable orders.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {menuItems.map((item) => {
          const isSoldOut = item.stock <= 0 || !item.isAvailable;
          const isLowStock = !isSoldOut && item.stock <= item.lowStockThreshold;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-3xl border transition-all ${
                isSoldOut
                  ? 'bg-rose-50/50 border-rose-200'
                  : isLowStock
                  ? 'bg-amber-50/50 border-amber-200'
                  : 'bg-white border-slate-200/90 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {item.foodType === 'veg' && <span className="veg-badge scale-75"></span>}
                    {item.foodType === 'egg' && <span className="egg-badge scale-75"></span>}
                    {item.foodType === 'non-veg' && <span className="non-veg-badge scale-75"></span>}
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                      {item.name}
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {formatINR(item.price)} • {item.category}
                  </span>
                </div>
              </div>

              {/* Stock Stepper & Quick Action */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => handleStockDelta(item, -5)}
                    className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-600 font-bold text-xs flex items-center justify-center transition"
                    title="-5 portions"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => handleStockDelta(item, -1)}
                    className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-600 font-bold text-xs flex items-center justify-center transition"
                    title="-1 portion"
                  >
                    <Minus className="w-3 h-3" />
                  </button>

                  <span className="text-xs font-black text-slate-900 w-8 text-center">
                    {item.stock}
                  </span>

                  <button
                    onClick={() => handleStockDelta(item, 1)}
                    className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 font-bold text-xs flex items-center justify-center transition"
                    title="+1 portion"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleStockDelta(item, 5)}
                    className="w-6 h-6 rounded-lg bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 font-bold text-xs flex items-center justify-center transition"
                    title="+5 portions"
                  >
                    +5
                  </button>
                </div>

                <button
                  onClick={() => handleToggleSoldOut(item)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition ${
                    isSoldOut
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'
                  }`}
                >
                  {isSoldOut ? 'Restock' : 'Mark Sold Out'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
