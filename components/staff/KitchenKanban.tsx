'use client';

import React from 'react';
import { Order, OrderStatus } from '@/types/canteen';
import { CanteenStore } from '@/lib/storage';
import { formatReadableDate } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface KitchenKanbanProps {
  orders: Order[];
  onOrderUpdated: () => void;
}

const COLUMNS: { status: OrderStatus; title: string; color: string; badge: string }[] = [
  { status: 'CONFIRMED', title: 'New Orders', color: 'border-slate-300 bg-slate-50', badge: 'bg-slate-200 text-slate-800' },
  { status: 'ACCEPTED', title: 'Accepted', color: 'border-blue-200 bg-blue-50/40', badge: 'bg-blue-100 text-blue-800' },
  { status: 'PREPARING', title: 'In Kitchen', color: 'border-amber-200 bg-amber-50/40', badge: 'bg-amber-100 text-amber-900' },
  { status: 'READY', title: 'Ready at Counter', color: 'border-emerald-200 bg-emerald-50/40', badge: 'bg-emerald-100 text-emerald-900' },
  { status: 'PICKED_UP', title: 'Completed', color: 'border-slate-200 bg-slate-100/50', badge: 'bg-slate-200 text-slate-700' },
];

export const KitchenKanban: React.FC<KitchenKanbanProps> = ({ orders, onOrderUpdated }) => {
  const handleAdvance = (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus = 'ACCEPTED';
    if (currentStatus === 'CONFIRMED') nextStatus = 'ACCEPTED';
    else if (currentStatus === 'ACCEPTED') nextStatus = 'PREPARING';
    else if (currentStatus === 'PREPARING') nextStatus = 'READY';
    else if (currentStatus === 'READY') nextStatus = 'PICKED_UP';

    CanteenStore.updateOrderStatus(orderId, nextStatus);
    onOrderUpdated();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Live Kitchen Order Pipeline
          </h2>
          <p className="text-xs text-slate-500">
            Real-time individual ticket management across all active dinner slots.
          </p>
        </div>
        <span className="text-xs text-slate-500 font-semibold">
          Total: {orders.length} orders
        </span>
      </div>

      {/* 5 Column Board */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status);

          return (
            <div
              key={col.status}
              className={`rounded-3xl border ${col.color} p-3 flex flex-col min-h-[520px] shadow-sm`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm">{col.title}</h3>
                </div>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${col.badge}`}>
                  {colOrders.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[620px] pr-1">
                {colOrders.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs font-medium">
                    No orders
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl p-3.5 border border-slate-200/90 shadow-sm hover:shadow-md transition space-y-2.5"
                    >
                      {/* Card Header: Token & Slot */}
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-slate-950 tracking-tight font-mono bg-slate-100 px-2 py-0.5 rounded-lg">
                          {order.tokenNumber}
                        </span>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                          <Clock className="w-3 h-3" />
                          <span>{order.pickupSlotLabel.split('–')[0].trim()}</span>
                        </div>
                      </div>

                      {/* Student Name */}
                      <div className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                        <span>{order.studentName}</span>
                        <span className="text-slate-400 text-[10px]">#{order.orderNumber}</span>
                      </div>

                      {/* Items */}
                      <div className="space-y-1 py-1 border-t border-b border-slate-100 text-xs text-slate-700">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center">
                            <span className="line-clamp-1">
                              <strong className="text-slate-900">{item.quantity}x</strong> {item.name}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Advance Button */}
                      {col.status !== 'PICKED_UP' && (
                        <button
                          onClick={() => handleAdvance(order.id, order.status)}
                          className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-orange-600 active:scale-95 text-white py-2 rounded-xl text-[11px] font-bold shadow-sm transition"
                        >
                          {col.status === 'CONFIRMED' && <span>Accept Order →</span>}
                          {col.status === 'ACCEPTED' && <span>Start Cooking →</span>}
                          {col.status === 'PREPARING' && <span>Mark READY →</span>}
                          {col.status === 'READY' && <span>Confirm Handover ✓</span>}
                        </button>
                      )}

                      {col.status === 'PICKED_UP' && (
                        <div className="text-center text-[10px] font-bold text-emerald-700 bg-emerald-50 py-1 rounded-lg">
                          Picked up at {formatReadableDate(order.pickedUpAt || order.createdAt)}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
