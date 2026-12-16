"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Megaphone,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { formatCurrency, formatDateFr, getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { AnalyticsChart } from "@/components/dashboard/AnalyticsChart";

export default function DashboardPage() {
  const { students, teachers, classes, invoices, timetable, announcements, settings } = useSchool();

  const avgAttendance =
    students.length > 0
      ? (students.reduce((acc, s) => acc + s.attendanceRate, 0) / students.length).toFixed(1)
      : "0.0";

  const avgGpa =
    students.length > 0
      ? (students.reduce((acc, s) => acc + s.gpa, 0) / students.length).toFixed(2)
      : "0.00";

  const totalBilled = invoices.reduce((acc, inv) => acc + inv.amount, 0);
  const totalCollected = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  const overdueInvoices = invoices.filter((i) => i.status === "En retard");
  const todaySlots = timetable.filter((t) => t.day === "Lundi").slice(0, 4);

  const kpis = [
    {
      label: "Effectif Élèves",
      value: students.length,
      suffix: "inscrits",
      delta: "+12% vs 2025",
      positive: true,
      icon: GraduationCap,
      accent: "text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-400",
      href: "/eleves",
    },
    {
      label: "Taux de présence",
      value: `${avgAttendance}%`,
      suffix: "moyenne",
      delta: "+1.4% ce mois",
      positive: true,
      icon: ClipboardCheck,
      accent: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
      href: "/presences",
    },
    {
      label: "Recouvrement",
      value: `${collectionRate}%`,
      suffix: formatCurrency(totalCollected, settings.currency),
      delta: `${overdueInvoices.length} en retard`,
      positive: overdueInvoices.length === 0,
      icon: CreditCard,
      accent: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
      href: "/finances",
    },
    {
      label: "Moyenne générale",
      value: `${avgGpa}/20`,
      suffix: `${teachers.length} enseignants`,
      delta: "Trimestre 1",
      positive: true,
      icon: TrendingUp,
      accent: "text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400",
      href: "/notes",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Vue d&apos;ensemble de l&apos;établissement
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {settings.schoolName} · Année académique {settings.academicYear}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/presences"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-subtle transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
            Faire l&apos;appel
          </Link>
          <Link
            href="/eleves?action=new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Inscrire un élève
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.24 }}
            >
              <Link
                href={kpi.href}
                className="group block rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition-all hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex items-start justify-between">
                  <div className={`rounded-lg p-2.5 ${kpi.accent}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      kpi.positive
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                    }`}
                  >
                    {kpi.delta}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                      {kpi.value}
                    </p>
                    <span className="text-xs text-slate-400">{kpi.suffix}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Main Grid: Chart + Live Schedule */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnalyticsChart />
        </div>

        {/* Cours du jour */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Cours programmés
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sélection de la journée
              </p>
            </div>
            <Link
              href="/classes"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Planning <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {todaySlots.map((slot) => {
              const cls = classes.find((c) => c.id === slot.classId);
              const tch = teachers.find((t) => t.id === slot.teacherId);
              return (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {slot.subject}
                      </span>
                      <Badge variant="blue">{cls?.name}</Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                      {tch ? `${tch.firstName} ${tch.lastName}` : "—"} · {slot.room}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
                    {slot.startTime}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Students + Alerts & Announcements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Students */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Élèves récemment inscrits & suivis
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aperçu académique et situation financière
              </p>
            </div>
            <Link
              href="/eleves"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Voir tout ({students.length}) <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2.5 font-medium">Élève</th>
                  <th className="pb-2.5 font-medium">Classe</th>
                  <th className="pb-2.5 font-medium">Moyenne</th>
                  <th className="pb-2.5 font-medium">Présence</th>
                  <th className="pb-2.5 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.slice(0, 5).map((student) => {
                  const cls = classes.find((c) => c.id === student.classId);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                            {getInitials(student.firstName, student.lastName)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {student.matricule}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-medium text-slate-700 dark:text-slate-300">
                        {cls?.name ?? "—"}
                      </td>
                      <td className="py-3 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {student.gpa.toFixed(1)}/20
                      </td>
                      <td className="py-3 font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {student.attendanceRate}%
                      </td>
                      <td className="py-3">
                        <Badge
                          dot
                          variant={
                            student.status === "Actif"
                              ? "emerald"
                              : student.status === "Boursier"
                              ? "blue"
                              : "amber"
                          }
                        >
                          {student.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Announcements & Alerts */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Annonces & Alertes
            </h3>
            <Link
              href="/communications"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Gérer <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {overdueInvoices.length > 0 && (
              <div className="flex items-start gap-2.5 rounded-lg border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/30">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="text-xs">
                  <p className="font-semibold text-rose-900 dark:text-rose-200">
                    {overdueInvoices.length} dossier(s) en retard de paiement
                  </p>
                  <p className="mt-0.5 text-rose-700/80 dark:text-rose-300/80">
                    Montant restant dû à recouvrer auprès des familles.
                  </p>
                </div>
              </div>
            )}

            {announcements.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                className="rounded-lg border border-slate-100 p-3 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      ann.priority === "Urgente"
                        ? "rose"
                        : ann.priority === "Importante"
                        ? "amber"
                        : "neutral"
                    }
                  >
                    {ann.audience}
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    {formatDateFr(ann.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {ann.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Modules Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Corps enseignant", count: `${teachers.length} professeurs`, href: "/enseignants", icon: Users },
          { label: "Classes actives", count: `${classes.length} niveaux`, href: "/classes", icon: CalendarDays },
          { label: "Bibliothèque", count: "Catalogue & Prêts", href: "/bibliotheque", icon: BookOpen },
          { label: "Communications", count: `${announcements.length} annonces`, href: "/communications", icon: Megaphone },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-subtle transition-colors hover:border-brand-300 hover:bg-brand-50/20 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
            >
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {item.count}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
