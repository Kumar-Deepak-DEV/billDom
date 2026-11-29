"use client";

import React, { useState } from "react";
import { formatCurrency, type MonthlyRevenuePoint } from "@/lib/calculations";

export function RevenueTrendChart({
  data,
}: {
  data: MonthlyRevenuePoint[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(1000, ...data.map((d) => d.total)) * 1.15;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Monthly Revenue Trends
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Recorded payments across the last 6 months (recurring vs. one-time)
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#1677ff]" />
            Recurring
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#93c5fd]" />
            One-time
          </span>
        </div>
      </div>

      <div className="relative h-56 flex items-end gap-3 sm:gap-5 pt-6 pb-7 border-b border-slate-100">
        {/* Horizontal guide lines */}
        <div className="absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between pointer-events-none">
          {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
            <div
              key={ratio}
              className="flex items-center w-full border-t border-dashed border-slate-100"
            >
              <span className="text-[10px] text-slate-400 tabular-nums -mt-4 bg-white pr-2">
                {formatCurrency(Math.round(maxVal * ratio))}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex-1 grid grid-cols-6 gap-2 sm:gap-4 h-full items-end pl-12">
          {data.map((point, idx) => {
            const recurringHeightPct = Math.max(
              point.recurring > 0 ? 4 : 0,
              (point.recurring / maxVal) * 100
            );
            const oneTimeHeightPct = Math.max(
              point.oneTime > 0 ? 4 : 0,
              (point.oneTime / maxVal) * 100
            );
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={point.monthKey}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative h-full flex flex-col justify-end items-center group"
              >
                {isHovered ? (
                  <div className="absolute -top-3 z-20 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] shadow-lg whitespace-nowrap pointer-events-none">
                    <p className="font-semibold">{point.label}</p>
                    <p className="text-slate-300 tabular-nums">
                      Total: {formatCurrency(point.total)}
                    </p>
                    <p className="text-blue-300 tabular-nums">
                      Recurring: {formatCurrency(point.recurring)}
                    </p>
                  </div>
                ) : null}

                <div className="w-full max-w-[44px] h-full flex flex-col justify-end gap-0.5 cursor-pointer">
                  {point.oneTime > 0 ? (
                    <div
                      className="w-full rounded-t-md bg-[#93c5fd] group-hover:bg-[#60a5fa] transition-all"
                      style={{ height: `${oneTimeHeightPct}%` }}
                    />
                  ) : null}
                  {point.recurring > 0 ? (
                    <div
                      className={`w-full ${
                        point.oneTime > 0 ? "rounded-b-xs" : "rounded-t-md"
                      } bg-[#1677ff] group-hover:bg-[#0958d9] transition-all`}
                      style={{ height: `${recurringHeightPct}%` }}
                    />
                  ) : null}
                  {point.total === 0 ? (
                    <div className="w-full h-1 rounded bg-slate-100" />
                  ) : null}
                </div>

                <span className="absolute -bottom-6 text-[11px] font-medium text-slate-500">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
