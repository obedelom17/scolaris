"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { FloatingDock } from "./FloatingDock";
import { ToastContainer } from "../ui/ToastContainer";
import { CINEMA_EASE, LiveEqualizer } from "../ui/MotionPrimitives";

const NAV_GROUPS = [
  {
    label: "Pilotage",
    items: [
      { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
      { href: "/communications", label: "Communications", icon: Megaphone },
    ],
  },
  {
    label: "Pédagogie",
    items: [
      { href: "/eleves", label: "Élèves", icon: GraduationCap },
      { href: "/enseignants", label: "Enseignants", icon: Users },
      { href: "/classes", label: "Classes & Horaires", icon: CalendarDays },
      { href: "/presences", label: "Présences & Appel", icon: ClipboardCheck },
      { href: "/notes", label: "Notes & Bulletins", icon: FileSpreadsheet },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/finances", label: "Finances & Scolarité", icon: CreditCard },
      { href: "/bibliotheque", label: "Bibliothèque", icon: BookOpen },
      { href: "/parametres", label: "Paramètres", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, theme, toggleTheme, setCommandPaletteOpen, invoices, announcements, classes } =
    useSchool();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [clock, setClock] = useState("08:45:12");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const overdueCount = invoices.filter((i) => i.status === "En retard").length;
  const urgentAnnCount = announcements.filter((a) => a.priority === "Urgente").length;
  const totalAlerts = overdueCount + urgentAnnCount;

  const currentNavLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.href === pathname)?.label || "Tableau de bord";

  const SidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-white/95 backdrop-blur-xl dark:bg-slate-900/95">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800/80">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <motion.div
              whileHover={{ rotate: -8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-sm"
            >
              <GraduationCap className="h-4.5 w-4.5" />
            </motion.div>
            {(!collapsed || isMobile) && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="min-w-0"
              >
                <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  Scolaris
                </p>
                <p className="truncate font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {settings.academicYear}
                </p>
              </motion.div>
            )}
          </Link>
          {!isMobile && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title={collapsed ? "Déplier le menu" : "Réduire le menu"}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </motion.button>
          )}
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="space-y-5 px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {(!collapsed || isMobile) && (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => isMobile && setMobileOpen(false)}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors",
                        active
                          ? "text-brand-700 dark:text-brand-300"
                          : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
                      )}
                      title={collapsed && !isMobile ? item.label : undefined}
                    >
                      {active && (
                        <motion.span
                          layoutId={isMobile ? "sidebar-active-mobile" : "sidebar-active-desktop"}
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-xl border border-brand-200/70 bg-brand-50/90 dark:border-brand-800/50 dark:bg-brand-950/50"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId={isMobile ? "sidebar-rail-mobile" : "sidebar-rail-desktop"}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-brand-600 dark:bg-brand-400"
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105",
                          active
                            ? "text-brand-600 dark:text-brand-400"
                            : "text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                        )}
                      />
                      {(!collapsed || isMobile) && (
                        <span className="relative z-10 truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60",
            collapsed && !isMobile && "justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white dark:bg-brand-600">
            KM
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                {settings.directorName}
              </p>
              <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                Direction Générale
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Desktop Sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 76 : 256 }}
          transition={{ duration: 0.28, ease: CINEMA_EASE }}
          className="no-print sticky top-0 hidden h-screen shrink-0 overflow-hidden border-r border-slate-200/80 dark:border-slate-800/80 lg:block"
        >
          {SidebarContent(false)}
        </motion.aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="no-print fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 360, damping: 34 }}
                className="relative z-10 h-full w-68 max-w-[272px] border-r border-slate-200 dark:border-slate-800"
              >
                {SidebarContent(true)}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar with Dynamic Island Live Pill */}
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-900/80 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
                aria-label="Menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-sm">
                <span className="hidden font-medium text-slate-400 sm:inline">
                  {settings.schoolName}
                </span>
                <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">/</span>
                <motion.h1
                  key={currentNavLabel}
                  initial={{ opacity: 0, y: -5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.25, ease: CINEMA_EASE }}
                  className="font-semibold tracking-tight text-slate-900 dark:text-slate-100"
                >
                  {currentNavLabel}
                </motion.h1>
              </div>
            </div>

            {/* Center Dynamic Island Pill */}
            <motion.div
              layout
              onClick={() => setIslandExpanded((e) => !e)}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="hidden cursor-pointer items-center gap-3 rounded-full border border-slate-200/90 bg-slate-950 px-3.5 py-1.5 text-white shadow-elevated dark:border-slate-700/80 dark:bg-slate-950 xl:flex"
            >
              <LiveEqualizer />
              <span className="text-[11px] font-semibold tracking-tight">Campus en direct</span>
              <span className="h-3 w-px bg-slate-700" />
              <span className="font-mono text-[11px] text-emerald-400 tabular-nums">{clock}</span>
              <AnimatePresence>
                {islandExpanded && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex items-center gap-2 overflow-hidden whitespace-nowrap text-[11px] text-slate-300"
                  >
                    <span className="h-3 w-px bg-slate-700" />
                    <span>{classes.length} classes actives</span>
                    <span className="h-3 w-px bg-slate-700" />
                    <span className="text-amber-400">{totalAlerts} alerte(s)</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCommandPaletteOpen(true)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:border-slate-600"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Recherche...</span>
                <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-slate-700 dark:bg-slate-900 sm:inline">
                  ⌘K
                </kbd>
              </motion.button>

              <div className="relative">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {totalAlerts > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-sm">
                      {totalAlerts}
                    </span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: CINEMA_EASE }}
                      className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-elevated dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          Centre d&apos;alertes
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">{totalAlerts} active(s)</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        {overdueCount > 0 && (
                          <Link
                            href="/finances"
                            onClick={() => setNotifOpen(false)}
                            className="block rounded-xl bg-rose-50/70 p-2.5 text-rose-800 transition-colors hover:bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300"
                          >
                            <p className="font-semibold">{overdueCount} facture(s) en retard</p>
                            <p className="mt-0.5 text-[11px] opacity-80">
                              Relance de scolarité recommandée.
                            </p>
                          </Link>
                        )}
                        {announcements.slice(0, 2).map((a) => (
                          <Link
                            key={a.id}
                            href="/communications"
                            onClick={() => setNotifOpen(false)}
                            className="block rounded-xl bg-slate-50 p-2.5 text-slate-700 transition-colors hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300"
                          >
                            <p className="font-semibold">{a.title}</p>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                              {a.content}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                whileTap={{ scale: 0.92, rotate: 15 }}
                onClick={toggleTheme}
                className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                aria-label="Changer de thème"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={theme}
                    initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                    transition={{ duration: 0.16 }}
                  >
                    {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </motion.div>
                </AnimatePresence>
              </motion.button>
            </div>
          </header>

          {/* Page Body */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 pb-24 sm:p-6 sm:pb-28 lg:p-8 lg:pb-28">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.38, ease: CINEMA_EASE }}
            >
              {children}
            </motion.div>
          </main>
        </div>

        <FloatingDock />
        <CommandPalette />
        <ToastContainer />
      </div>
    </MotionConfig>
  );
}
