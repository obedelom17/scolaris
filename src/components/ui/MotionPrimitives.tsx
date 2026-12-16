"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;

export function StaggerContainer({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.97, filter: "blur(4px)" },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          transition: { duration: 0.52, ease: CINEMA_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({
  children,
  className,
  onClick,
  hoverLift = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverLift?: boolean;
}) {
  const mouseX = useMotionValue(-350);
  const mouseY = useMotionValue(-350);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent<HTMLDivElement>) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  function handleMouseLeave() {
    mouseX.set(-350);
    mouseY.set(-350);
  }

  const spotlightBg = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, rgba(37, 99, 235, 0.12), transparent 80%)`;

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={hoverLift ? { y: -3, transition: { duration: 0.22, ease: CINEMA_EASE } } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white/95 shadow-card backdrop-blur-md transition-colors duration-200 hover:border-brand-300/70 dark:border-slate-800/90 dark:bg-slate-900/90 dark:hover:border-brand-700/60",
        className
      )}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlightBg }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export function Tilt3DCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), {
    stiffness: 260,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), {
    stiffness: 260,
    damping: 24,
  });

  const glareBg = useMotionTemplate`radial-gradient(260px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.18), transparent 75%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(px - 0.5);
    y.set(py - 0.5);
    glareX.set(px * 100);
    glareY.set(py * 100);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        whileHover={{ y: -4, transition: { duration: 0.22, ease: CINEMA_EASE } }}
        className={cn(
          "group relative h-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-card backdrop-blur-md transition-colors duration-200 hover:border-brand-300/80 hover:shadow-elevated dark:border-slate-800/90 dark:bg-slate-900/95 dark:hover:border-brand-700/70",
          className
        )}
      >
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glareBg }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </div>
  );
}

export function MagneticButton({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 320, damping: 20 });
  const y = useSpring(0, { stiffness: 320, damping: 20 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    x.set(dx);
    y.set(dy);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const spring = useSpring(0, { stiffness: 75, damping: 18, mass: 0.9 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (inView) {
      spring.set(value);
    }
  }, [inView, value, spring]);

  useEffect(() => {
    const unsubscribe = spring.on("change", (latest) => {
      const formatted =
        decimals > 0
          ? latest.toFixed(decimals)
          : new Intl.NumberFormat("fr-FR").format(Math.round(latest));
      setDisplay(formatted);
    });
    return () => unsubscribe();
  }, [spring, decimals]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function AnimatedProgressBar({
  percent,
  colorClass = "bg-brand-600",
  heightClass = "h-2",
  shimmer = true,
}: {
  percent: number;
  colorClass?: string;
  heightClass?: string;
  shimmer?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={cn("relative w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800", heightClass)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.95, ease: CINEMA_EASE }}
        className={cn("relative h-full overflow-hidden rounded-full", colorClass)}
      >
        {shimmer && (
          <div className="animate-shimmer absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        )}
      </motion.div>
    </div>
  );
}

export function RadialRing({
  percent,
  size = 56,
  strokeWidth = 5,
  color = "#2563eb",
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <svg width={size} height={size} className="-rotate-90 transform">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-slate-100 dark:text-slate-800"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: circumference - (clamped / 100) * circumference }}
        transition={{ duration: 1.15, ease: CINEMA_EASE }}
      />
    </svg>
  );
}

export function MiniSparkline({
  values,
  color = "#2563eb",
}: {
  values: number[];
  color?: string;
}) {
  const w = 96;
  const h = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  const d = values
    .map((v, i) => {
      const px = (i / Math.max(1, values.length - 1)) * w;
      const py = h - 4 - ((v - min) / range) * (h - 8);
      return `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} className="overflow-visible">
      <motion.path
        d={d}
        pathLength={1}
        strokeDasharray="1"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 1, ease: CINEMA_EASE }}
      />
    </svg>
  );
}

export function LiveEqualizer() {
  return (
    <div className="flex h-3.5 items-end gap-0.5">
      {[0.4, 0.9, 0.6, 1].map((delay, i) => (
        <motion.span
          key={i}
          animate={{ height: ["30%", "100%", "45%", "85%", "30%"] }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            delay: delay * 0.35,
            ease: "easeInOut",
          }}
          className="w-0.5 rounded-full bg-emerald-500"
        />
      ))}
    </div>
  );
}
