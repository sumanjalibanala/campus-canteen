'use client';

import React from 'react';
import { AnalyticsMetrics } from '@/types/canteen';
import { formatINR } from '@/lib/utils';
import { TrendingUp, Flame } from 'lucide-react';

interface AdminOverviewProps {
  metrics: AnalyticsMetrics;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      {/* 6 Key Operational Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Today&apos;s Orders
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {metrics.totalOrdersToday}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
            <TrendingUp className="w-3 h-3" /> +14% vs yesterday
          </span>
        </div>

        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Total Revenue
          </span>
          <div className="text-2xl font-black text-orange-600 mt-1">
            {formatINR(metrics.totalRevenueToday)}
          </div>
          <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
            100% Digital UPI / Card
          </span>
        </div>

        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Active Kitchen
          </span>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {metrics.activeOrdersCount}
          </div>
          <span className="text-[10px] text-amber-800 bg-amber-50 font-bold px-1.5 py-0.5 rounded-md inline-block mt-0.5">
            In batch prep
          </span>
        </div>

        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Counter Ready
          </span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {metrics.readyOrdersCount}
          </div>
          <span className="text-[10px] text-emerald-700 bg-emerald-50 font-bold px-1.5 py-0.5 rounded-md inline-block mt-0.5">
            Awaiting pickup
          </span>
        </div>

        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Peak Window
          </span>
          <div className="text-base font-black text-slate-900 mt-1 truncate">
            {metrics.peakSlotLabel.split('–')[0].trim()}
          </div>
          <span className="text-[10px] text-rose-600 font-bold flex items-center gap-1 mt-0.5">
            <Flame className="w-3 h-3 text-rose-500" /> Max Congestion
          </span>
        </div>

        <div className="glass-card rounded-3xl p-4 bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
            Avg Turnaround
          </span>
          <div className="text-2xl font-black text-indigo-600 mt-1">
            {metrics.averagePickupMinutes}m
          </div>
          <span className="text-[10px] text-indigo-700 font-semibold mt-0.5 block">
            {metrics.slotFulfillmentRate}% on-time rate
          </span>
        </div>
      </div>
    </div>
  );
};
