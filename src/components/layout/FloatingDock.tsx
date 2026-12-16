"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionValue, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Settings,
  Users,
} from "lucide-react";

const DOCK_ITEMS = [
  { href: "/", label: "Accueil", icon: LayoutDashboard },
  { href: "/eleves", label: "Élèves", icon: GraduationCap },
  { href: "/enseignants", label: "Professeurs", icon: Users },
  { href: "/classes", label: "Horaires", icon: CalendarDays },
  { href: "/presences", label: "Appel", icon: ClipboardCheck },
  { href: "/notes", label: "Notes", icon: FileSpreadsheet },
  { href: "/finances", label: "Finances", icon: CreditCard },
  { href: "/bibliotheque", label: "Bibliothèque", icon: BookOpen },
  { href: "/communications", label: "Annonces", icon: Megaphone },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];

function DockIcon({
  mouseX,
  href,
  label,
  icon: Icon,
  active,
}: {
  mouseX: MotionValue<number>;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-120, 0, 120], [38, 54, 38]);
  const width = useSpring(widthSync, { mass: 0.1, stiffness: 220, damping: 16 });

  return (
    <Link href={href} className="group relative flex flex-col items-center">
      <span className="pointer-events-none absolute -top-9 scale-90 rounded-lg border border-slate-200/80 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-md transition-all duration-150 group-hover:scale-100 group-hover:opacity-100 dark:border-slate-700 dark:bg-white dark:text-slate-900">
        {label}
      </span>
      <motion.div
        ref={ref}
        style={{ width, height: width }}
        whileTap={{ scale: 0.9 }}
        className={`flex items-center justify-center rounded-xl border transition-colors ${
          active
            ? "border-brand-500/40 bg-brand-600 text-white shadow-md shadow-brand-600/25"
            : "border-slate-200/80 bg-white/90 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:text-white"
        }`}
      >
        <Icon className="h-4.5 w-4.5" />
      </motion.div>
      {active && (
        <motion.span
          layoutId="dock-active-dot"
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
          className="mt-1 h-1 w-1 rounded-full bg-brand-600 dark:bg-brand-400"
        />
      )}
    </Link>
  );
}

export function FloatingDock() {
  const mouseX = useMotionValue(Infinity);
  const pathname = usePathname();

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-40 hidden justify-center md:flex">
      <motion.nav
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex items-end gap-2 rounded-2xl border border-slate-200/80 bg-white/75 px-3 py-2 shadow-elevated backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/80"
      >
        {DOCK_ITEMS.map((item) => (
          <DockIcon
            key={item.href}
            mouseX={mouseX}
            href={item.href}
            label={item.label}
            icon={item.icon}
            active={pathname === item.href}
          />
        ))}
      </motion.nav>
    </div>
  );
}
