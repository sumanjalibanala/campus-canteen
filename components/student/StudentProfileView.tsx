'use client';

import React from 'react';
import { User, Order } from '@/types/canteen';
import { formatINR, formatReadableDate } from '@/lib/utils';
import { GraduationCap, Mail, Building, CheckCircle2, Clock, Receipt, ShieldCheck } from 'lucide-react';

interface StudentProfileViewProps {
  user: User;
  orders: Order[];
  onViewOrderTimeline: (order: Order) => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  user,
  orders,
  onViewOrderTimeline,
}) => {
  const userOrders = orders.filter((o) => o.userId === user.id || !o.userId.startsWith('user-student-'));
  const totalSpent = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Profile Card */}
      <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center text-2xl font-black shadow-lg shadow-orange-500/20">
            {user.name.charAt(0)}
          </div>

          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <span className="bg-orange-100 text-orange-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-orange-200">
                Verified Student
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-500 pt-1">
              <div className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{user.email}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                <span>Roll: {user.rollNumber || '22CS104'}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Department of {user.department || 'Computer Science & Engineering'}
            </p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-200/70">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Orders</span>
            <span className="text-base sm:text-lg font-black text-slate-900">{userOrders.length}</span>
          </div>
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-200/70">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Spent</span>
            <span className="text-base sm:text-lg font-black text-orange-600">
              {formatINR(totalSpent)}
            </span>
          </div>
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-200/70">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">On-Time Pickup</span>
            <span className="text-base sm:text-lg font-black text-emerald-600">100%</span>
          </div>
        </div>
      </div>

      {/* Past Orders History List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Receipt className="w-4 h-4 text-orange-600" />
            <span>Order History & Receipts</span>
          </h3>
          <span className="text-xs text-slate-500 font-medium">{userOrders.length} receipts</span>
        </div>

        {userOrders.length === 0 ? (
          <div className="glass-panel p-6 rounded-2xl text-center text-xs text-slate-500">
            No order history recorded yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {userOrders.map((order) => (
              <div
                key={order.id}
                onClick={() => onViewOrderTimeline(order)}
                className="glass-card cursor-pointer p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 flex items-center justify-between gap-3 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">
                      #{order.orderNumber}
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md font-mono">
                      Token: {order.tokenNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        order.status === 'READY'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'PICKED_UP'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>Slot: {order.pickupSlotLabel}</span>
                    <span>•</span>
                    <span>{formatReadableDate(order.createdAt)}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-slate-900">
                    {formatINR(order.totalAmount)}
                  </div>
                  <span className="text-[10px] text-orange-600 font-bold hover:underline">
                    View QR →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
