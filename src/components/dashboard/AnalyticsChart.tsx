"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

const MONTHLY_ATTENDANCE = [
  { label: "Sep", presence: 96.4, recouvrement: 68 },
  { label: "Oct", presence: 95.8, recouvrement: 76 },
  { label: "Nov", presence: 94.2, recouvrement: 84 },
  { label: "Déc", presence: 95.1, recouvrement: 91 },
];

const WEEKLY_ATTENDANCE = [
  { label: "Lun", presence: 97.2, recouvrement: 88 },
  { label: "Mar", presence: 95.5, recouvrement: 89 },
  { label: "Mer", presence: 96.1, recouvrement: 90 },
  { label: "Jeu", presence: 93.8, recouvrement: 90 },
  { label: "Ven", presence: 94.9, recouvrement: 91 },
  { label: "Sam", presence: 91.4, recouvrement: 91 },
];

export function AnalyticsChart() {
  const [period, setPeriod] = useState<"month" | "week">("month");
  const [metric, setMetric] = useState<"presence" | "recouvrement">("presence");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = period === "month" ? MONTHLY_ATTENDANCE : WEEKLY_ATTENDANCE;
  const maxVal = 100;
  const minVal = metric === "presence" ? 85 : 50;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Indicateurs de performance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {metric === "presence"
              ? "Taux de présence moyen des élèves (%)"
              : "Progression du recouvrement des frais de scolarité (%)"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setMetric("presence")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                metric === "presence"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Présence
            </button>
            <button
              onClick={() => setMetric("recouvrement")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                metric === "recouvrement"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Scolarité
            </button>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setPeriod("month")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                period === "month"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Trimestre
            </button>
            <button
              onClick={() => setPeriod("week")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                period === "week"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
              }`}
            >
              Semaine
            </button>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="mt-6 flex h-52 items-end gap-3 border-b border-slate-100 pb-2 dark:border-slate-800 sm:gap-5">
        {data.map((item, idx) => {
          const val = item[metric];
          const heightPct = Math.max(12, ((val - minVal) / (maxVal - minVal)) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
            >
              {isHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-2 rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-medium text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                >
                  {val}%
                </motion.div>
              )}
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${heightPct}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 24, delay: idx * 0.04 }}
                className={`w-full max-w-[44px] rounded-t-lg transition-colors ${
                  metric === "presence"
                    ? isHovered
                      ? "bg-brand-600"
                      : "bg-brand-500/85 dark:bg-brand-500/75"
                    : isHovered
                    ? "bg-emerald-600"
                    : "bg-emerald-500/85 dark:bg-emerald-500/75"
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex gap-3 sm:gap-5">
        {data.map((item) => (
          <div
            key={item.label}
            className="flex-1 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
