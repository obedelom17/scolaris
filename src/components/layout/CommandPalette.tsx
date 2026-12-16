"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { useSchool } from "@/context/SchoolContext";

interface CommandItem {
  id: string;
  label: string;
  category: string;
  href: string;
  icon: React.ReactNode;
  meta?: string;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, students, teachers, classes } = useSchool();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      { id: "nav-dash", label: "Tableau de bord", category: "Navigation", href: "/", icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: "nav-eleves", label: "Gestion des élèves", category: "Navigation", href: "/eleves", icon: <GraduationCap className="h-4 w-4" /> },
      { id: "nav-ens", label: "Enseignants & Personnel", category: "Navigation", href: "/enseignants", icon: <Users className="h-4 w-4" /> },
      { id: "nav-cls", label: "Classes & Emploi du temps", category: "Navigation", href: "/classes", icon: <CalendarDays className="h-4 w-4" /> },
      { id: "nav-pres", label: "Feuille d'appel & Présences", category: "Navigation", href: "/presences", icon: <ClipboardCheck className="h-4 w-4" /> },
      { id: "nav-notes", label: "Carnet de notes & Bulletins", category: "Navigation", href: "/notes", icon: <FileSpreadsheet className="h-4 w-4" /> },
      { id: "nav-fin", label: "Finances & Scolarité", category: "Navigation", href: "/finances", icon: <CreditCard className="h-4 w-4" /> },
      { id: "nav-bib", label: "Bibliothèque & Emprunts", category: "Navigation", href: "/bibliotheque", icon: <BookOpen className="h-4 w-4" /> },
      { id: "nav-com", label: "Communications & Annonces", category: "Navigation", href: "/communications", icon: <Megaphone className="h-4 w-4" /> },
      { id: "nav-set", label: "Paramètres de l'établissement", category: "Navigation", href: "/parametres", icon: <Settings className="h-4 w-4" /> },
    ];

    const studentItems: CommandItem[] = students.map((s) => {
      const cls = classes.find((c) => c.id === s.classId)?.name ?? "";
      return {
        id: s.id,
        label: `${s.firstName} ${s.lastName}`,
        category: "Élèves",
        href: `/eleves?q=${encodeURIComponent(s.matricule)}`,
        icon: <GraduationCap className="h-4 w-4 text-blue-600" />,
        meta: `${s.matricule} · ${cls}`,
      };
    });

    const teacherItems: CommandItem[] = teachers.map((t) => ({
      id: t.id,
      label: `${t.firstName} ${t.lastName}`,
      category: "Enseignants",
      href: "/enseignants",
      icon: <Users className="h-4 w-4 text-emerald-600" />,
      meta: t.subject,
    }));

    const all = [...pages, ...studentItems, ...teacherItems];
    if (!query.trim()) return all.slice(0, 10);
    const q = query.toLowerCase();
    return all
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.meta && item.meta.toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [query, students, teachers, classes]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, commandPaletteOpen]);

  useEffect(() => {
    if (!commandPaletteOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCommandPaletteOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, items.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + Math.max(1, items.length)) % Math.max(1, items.length));
      } else if (e.key === "Enter" && items[selectedIndex]) {
        e.preventDefault();
        router.push(items[selectedIndex].href);
        setCommandPaletteOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [commandPaletteOpen, items, selectedIndex, router, setCommandPaletteOpen]);

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-elevated dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un élève, un enseignant, une page..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Aucun résultat pour &laquo;{query}&raquo;
                </div>
              ) : (
                items.map((item, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        router.push(item.href);
                        setCommandPaletteOpen(false);
                        setQuery("");
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                          : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400">{item.icon}</span>
                        <div>
                          <p className="font-medium">{item.label}</p>
                          {item.meta && (
                            <p className="font-mono text-[11px] text-slate-400">{item.meta}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          {item.category}
                        </span>
                        {active && <ArrowRight className="h-3.5 w-3.5" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
