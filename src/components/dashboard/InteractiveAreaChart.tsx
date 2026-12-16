"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CINEMA_EASE, SpotlightCard } from "@/components/ui/MotionPrimitives";

interface DataPoint {
  label: string;
  presence: number;
  recouvrement: number;
}

const TRIMESTER_DATA: DataPoint[] = [
  { label: "Sep", presence: 96.8, recouvrement: 62 },
  { label: "Oct", presence: 95.4, recouvrement: 74 },
  { label: "Nov", presence: 94.1, recouvrement: 83 },
  { label: "Déc", presence: 95.6, recouvrement: 91 },
  { label: "Jan", presence: 96.2, recouvrement: 94 },
  { label: "Fév", presence: 97.1, recouvrement: 96 },
];

const WEEK_DATA: DataPoint[] = [
  { label: "Lun", presence: 97.4, recouvrement: 88 },
  { label: "Mar", presence: 95.8, recouvrement: 89 },
  { label: "Mer", presence: 96.3, recouvrement: 90 },
  { label: "Jeu", presence: 93.9, recouvrement: 90 },
  { label: "Ven", presence: 95.1, recouvrement: 91 },
  { label: "Sam", presence: 92.2, recouvrement: 91 },
];

export function InteractiveAreaChart() {
  const [period, setPeriod] = useState<"trimester" | "week">("trimester");
  const [metric, setMetric] = useState<"presence" | "recouvrement">("presence");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const data = period === "trimester" ? TRIMESTER_DATA : WEEK_DATA;

  const width = 640;
  const height = 210;
  const padX = 28;
  const padY = 24;

  const minVal = metric === "presence" ? 88 : 50;
  const maxVal = 100;

  const points = useMemo(() => {
    return data.map((d, idx) => {
      const x = padX + (idx / Math.max(1, data.length - 1)) * (width - padX * 2);
      const val = d[metric];
      const y = height - padY - ((val - minVal) / (maxVal - minVal)) * (height - padY * 2);
      return { x, y, val, label: d.label };
    });
  }, [data, metric, minVal]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points.reduce((acc, pt, i, arr) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[i - 1];
      const cpX = (prev.x + pt.x) / 2;
      return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
    }, "");
  }, [points]);

  const areaPath = useMemo(() => {
    if (!linePath || points.length === 0) return "";
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x} ${height - padY} L ${first.x} ${height - padY} Z`;
  }, [linePath, points]);

  const strokeColor = metric === "presence" ? "#2563eb" : "#059669";
  const gradId = metric === "presence" ? "areaBlue" : "areaEmerald";

  return (
    <SpotlightCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                metric === "presence" ? "bg-brand-600" : "bg-emerald-600"
              }`}
            />
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              Télémétrie & Tendances
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metric === "presence"
              ? "Évolution du taux de présence global (%)"
              : "Progression du recouvrement des frais scolaires (%)"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex rounded-xl border border-slate-200/80 bg-slate-100/70 p-0.5 text-xs dark:border-slate-800 dark:bg-slate-800/80">
            {(["presence", "recouvrement"] as const).map((m) => {
              const active = metric === m;
              return (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  className={`relative z-10 rounded-lg px-3 py-1 font-medium transition-colors ${
                    active ? "text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="chart-metric-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm dark:bg-slate-700"
                    />
                  )}
                  {m === "presence" ? "Présence" : "Scolarité"}
                </button>
              );
            })}
          </div>

          <div className="relative inline-flex rounded-xl border border-slate-200/80 bg-slate-100/70 p-0.5 text-xs dark:border-slate-800 dark:bg-slate-800/80">
            {(["trimester", "week"] as const).map((p) => {
              const active = period === p;
              return (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`relative z-10 rounded-lg px-3 py-1 font-medium transition-colors ${
                    active ? "text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="chart-period-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm dark:bg-slate-700"
                    />
                  )}
                  {p === "trimester" ? "Semestre" : "Semaine"}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative mt-5 w-full select-none">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible">
          <defs>
            <linearGradient id="areaBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="areaEmerald" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((t) => {
            const y = padY + t * (height - padY * 2);
            return (
              <line
                key={t}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                strokeDasharray="3 4"
                className="text-slate-200/80 dark:text-slate-800"
              />
            );
          })}

          {/* Animated Area */}
          <motion.path
            key={`area-${metric}-${period}`}
            d={areaPath}
            fill={`url(#${gradId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: CINEMA_EASE }}
          />

          {/* Animated Curve using SVG pathLength=1 + strokeDashoffset */}
          <motion.path
            key={`line-${metric}-${period}`}
            d={linePath}
            pathLength={1}
            strokeDasharray="1"
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.75}
            strokeLinecap="round"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.95, ease: CINEMA_EASE }}
          />

          {/* Active Crosshair */}
          <AnimatePresence>
            {activeIndex !== null && points[activeIndex] && (
              <motion.line
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                x1={points[activeIndex].x}
                y1={padY}
                x2={points[activeIndex].x}
                y2={height - padY}
                stroke={strokeColor}
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
            )}
          </AnimatePresence>

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const isActive = activeIndex === idx;
            return (
              <g key={pt.label}>
                <rect
                  x={pt.x - 36}
                  y={0}
                  width={72}
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 3.5}
                  fill="#ffffff"
                  stroke={strokeColor}
                  strokeWidth={isActive ? 3 : 2}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.25 + idx * 0.06, type: "spring", stiffness: 360, damping: 22 }}
                  className="pointer-events-none"
                />
                <text
                  x={pt.x}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-slate-400 text-[11px] font-medium"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        <AnimatePresence>
          {activeIndex !== null && points[activeIndex] && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.14 }}
              style={{
                left: `${(points[activeIndex].x / width) * 100}%`,
                top: `${Math.max(4, (points[activeIndex].y / height) * 100 - 22)}%`,
              }}
              className="pointer-events-none absolute -translate-x-1/2 rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1 text-center text-white shadow-elevated dark:border-slate-700 dark:bg-white dark:text-slate-900"
            >
              <p className="text-[10px] font-medium opacity-75">{points[activeIndex].label}</p>
              <p className="font-mono text-xs font-bold tabular-nums">{points[activeIndex].val}%</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SpotlightCard>
  );
}
