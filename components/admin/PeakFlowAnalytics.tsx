'use client';

import React from 'react';
import { AnalyticsMetrics } from '@/types/canteen';
import { formatINR } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface PeakFlowAnalyticsProps {
  metrics: AnalyticsMetrics;
}

export const PeakFlowAnalytics: React.FC<PeakFlowAnalyticsProps> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      {/* 10-Minute Peak Capacity Distribution Chart */}
      <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Peak-Hour Dinner Demand vs Capacity (7:00 – 8:00 PM)
              </h3>
              <span className="bg-orange-100 text-orange-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                50 Cap / 10m
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualizes how the pre-ordering system successfully flattens the 200-student dinner rush.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <span className="w-3 h-3 rounded-md bg-orange-500"></span>
              <span>Booked Orders</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-slate-400">
              <span className="w-3 h-3 rounded-md bg-slate-200"></span>
              <span>Remaining Capacity</span>
            </div>
          </div>
        </div>

        {/* Bar Chart Visualization */}
        <div className="mt-6 space-y-4">
          <div className="space-y-3">
            {metrics.slotDistribution.map((slot) => {
              const isFull = slot.booked >= slot.capacity;
              const isHigh = slot.utilizationPercent >= 80 && !isFull;

              return (
                <div key={slot.slot} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-slate-900 w-16">{slot.slot}</span>
                      {isFull && (
                        <span className="text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded font-semibold">
                          FULL
                        </span>
                      )}
                      {isHigh && (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                          HIGH
                        </span>
                      )}
                    </span>

                    <span className="text-slate-600">
                      <strong>{slot.booked}</strong> / {slot.capacity} ({slot.utilizationPercent}%)
                    </span>
                  </div>

                  {/* Dual Bar */}
                  <div className="h-4 bg-slate-100 rounded-lg overflow-hidden flex relative">
                    {/* 50 Capacity Threshold Line Marker at 100% */}
                    <div
                      className={`h-full transition-all duration-500 rounded-md ${
                        isFull
                          ? 'bg-rose-500'
                          : isHigh
                          ? 'bg-amber-500'
                          : 'bg-orange-500'
                      }`}
                      style={{ width: `${Math.min(100, slot.utilizationPercent)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Operational Manager Insight Callout */}
          <div className="mt-5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-orange-950">
                Actionable Flow Intelligence
              </h4>
              <p className="text-xs text-orange-900/90 mt-0.5 leading-relaxed">
                <strong>7:10–7:20 PM</strong> is consistently the most requested window. The slot reservation engine diverted overflow demand to the 7:20 PM and 7:30 PM windows, keeping the queue length at Counter #1 under <strong>6 students</strong> at any single moment.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Dishes Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
            Top Velocity Menu Items
          </h3>

          <div className="space-y-3">
            {metrics.topSellingItems.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/70"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-extrabold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">
                      {item.name}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Stock remaining: <strong>{item.stockRemaining}</strong> portions
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-black text-slate-900 block">
                    {item.quantity} sold
                  </span>
                  <span className="text-xs font-bold text-orange-600">
                    {formatINR(item.revenue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Efficiency Card */}
        <div className="glass-card rounded-3xl p-6 bg-white border border-slate-200/80 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Canteen Flow Performance
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Peak Hour Theoretical Capacity</span>
                <span className="font-bold text-slate-900">300 students / hour</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Actual Peak Throughput</span>
                <span className="font-bold text-emerald-600">248 students served</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Average Pickup Counter Wait Time</span>
                <span className="font-bold text-slate-900">42 seconds</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Digital Payment Success Rate</span>
                <span className="font-bold text-emerald-600">99.4% (UPI Zero-Friction)</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">No-Show / Uncollected Rate</span>
                <span className="font-bold text-slate-900">0.8%</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500">
            ✅ System operating comfortably within capacity bounds.
          </div>
        </div>
      </div>
    </div>
  );
};
