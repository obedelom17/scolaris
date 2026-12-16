"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { formatCurrency, formatDateFr, getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { InteractiveAreaChart } from "@/components/dashboard/InteractiveAreaChart";
import {
  AnimatedNumber,
  AnimatedProgressBar,
  CINEMA_EASE,
  LiveEqualizer,
  MagneticButton,
  MiniSparkline,
  RadialRing,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  Tilt3DCard,
} from "@/components/ui/MotionPrimitives";

export default function DashboardPage() {
  const { students, teachers, classes, invoices, timetable, announcements, settings } = useSchool();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(classes[5]?.id || "cls-ts1");

  const avgAttendance =
    students.length > 0
      ? students.reduce((acc, s) => acc + s.attendanceRate, 0) / students.length
      : 0;

  const avgGpa =
    students.length > 0
      ? students.reduce((acc, s) => acc + s.gpa, 0) / students.length
      : 0;

  const totalBilled = invoices.reduce((acc, inv) => acc + inv.amount, 0);
  const totalCollected = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  const overdueInvoices = invoices.filter((i) => i.status === "En retard");
  const activeClassRoom = classes.find((c) => c.id === selectedRoomId);
  const activeRoomSlots = timetable.filter((t) => t.classId === selectedRoomId);

  return (
    <div className="space-y-6">
      {/* Executive Hero Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.45, ease: CINEMA_EASE }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-subtle dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <LiveEqualizer />
            <span>Télémétrie Campus · {settings.academicYear}</span>
          </div>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Centre de Commandement
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {settings.schoolName} — {settings.motto}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MagneticButton>
            <Link
              href="/presences"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-subtle transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600" />
              Faire l&apos;appel
            </Link>
          </MagneticButton>
          <MagneticButton>
            <Link
              href="/eleves"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-brand-600/20 transition-colors hover:bg-brand-700"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Inscrire un élève
            </Link>
          </MagneticButton>
        </div>
      </motion.div>

      {/* 3D Tilt Bento KPI Grid */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <Link href="/eleves" className="block h-full">
            <Tilt3DCard className="p-5">
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                  <GraduationCap className="h-4.5 w-4.5" />
                </div>
                <MiniSparkline values={[18, 22, 21, 26, 29, 34, 38]} color="#2563eb" />
              </div>
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Effectif total
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <p className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedNumber value={students.length} />
                  </p>
                  <Badge variant="emerald">+12% annuel</Badge>
                </div>
              </div>
              <div className="mt-4">
                <AnimatedProgressBar percent={82} colorClass="bg-brand-600" heightClass="h-1.5" />
              </div>
            </Tilt3DCard>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link href="/presences" className="block h-full">
            <Tilt3DCard className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assiduité globale
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedNumber value={avgAttendance} decimals={1} suffix="%" />
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    +1.4% ce mois
                  </p>
                </div>
                <RadialRing percent={avgAttendance} size={62} strokeWidth={5.5} color="#059669" />
              </div>
            </Tilt3DCard>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link href="/finances" className="block h-full">
            <Tilt3DCard className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Recouvrement scolarité
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedNumber value={collectionRate} suffix="%" />
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {formatCurrency(totalCollected, settings.currency)}
                  </p>
                </div>
                <RadialRing percent={collectionRate} size={62} strokeWidth={5.5} color="#d97706" />
              </div>
            </Tilt3DCard>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link href="/notes" className="block h-full">
            <Tilt3DCard className="p-5">
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
                <MiniSparkline values={[12.4, 13.1, 13.8, 14.2, 14.0, 14.7]} color="#7c3aed" />
              </div>
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Moyenne générale
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <p className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedNumber value={avgGpa} decimals={2} suffix="/20" />
                  </p>
                  <Badge variant="blue">{teachers.length} profs</Badge>
                </div>
              </div>
              <div className="mt-4">
                <AnimatedProgressBar
                  percent={(avgGpa / 20) * 100}
                  colorClass="bg-violet-600"
                  heightClass="h-1.5"
                />
              </div>
            </Tilt3DCard>
          </Link>
        </StaggerItem>
      </StaggerContainer>

      {/* Main Analytics + Interactive Campus Room Matrix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <InteractiveAreaChart />
        </div>

        <SpotlightCard className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-brand-600" />
              <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Salles & Campus Live
              </h3>
            </div>
            <Link
              href="/classes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Horaires <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {classes.map((cls) => {
              const active = cls.id === selectedRoomId;
              return (
                <button
                  key={cls.id}
                  onClick={() => setSelectedRoomId(cls.id)}
                  className={`relative rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "border border-slate-200/80 bg-slate-50/70 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="campus-room-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-brand-600"
                    />
                  )}
                  <span className="relative z-10 block truncate">{cls.name}</span>
                  <span className="relative z-10 block truncate font-mono text-[9px] opacity-75">
                    {cls.room}
                  </span>
                </button>
              );
            })}
          </div>

          {activeClassRoom && (
            <motion.div
              key={activeClassRoom.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: CINEMA_EASE }}
              className="mt-4 space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  {activeClassRoom.room}
                </span>
                <Badge variant="emerald" dot>
                  Occupée
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500">
                {activeRoomSlots[0]
                  ? `Cours actuel : ${activeRoomSlots[0].subject} (${activeRoomSlots[0].startTime})`
                  : "Salle disponible pour étude"}
              </p>
              <AnimatedProgressBar percent={72} colorClass="bg-emerald-500" heightClass="h-1.5" />
            </motion.div>
          )}
        </SpotlightCard>
      </div>

      {/* Bottom Bento: Student Table + Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Suivi académique récent
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Performances et assiduité des élèves
              </p>
            </div>
            <Link
              href="/eleves"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Annuaire complet <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 dark:border-slate-800">
                  <th className="pb-2.5 font-semibold">Élève</th>
                  <th className="pb-2.5 font-semibold">Classe</th>
                  <th className="pb-2.5 font-semibold">Moyenne</th>
                  <th className="pb-2.5 font-semibold">Présence</th>
                  <th className="pb-2.5 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {students.slice(0, 5).map((student, idx) => {
                  const cls = classes.find((c) => c.id === student.classId);
                  return (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + idx * 0.05, ease: CINEMA_EASE }}
                      className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 transition-transform group-hover:scale-105 dark:bg-brand-950 dark:text-brand-300">
                            {getInitials(student.firstName, student.lastName)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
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
                      <td className="py-3 font-mono font-bold text-slate-900 tabular-nums dark:text-slate-100">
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
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              Alertes & Circulaires
            </h3>
            <Link
              href="/communications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Tout voir <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {overdueInvoices.length > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/30">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="text-xs">
                  <p className="font-semibold text-rose-900 dark:text-rose-200">
                    {overdueInvoices.length} dossier(s) en retard
                  </p>
                  <p className="mt-0.5 text-rose-700/80 dark:text-rose-300/80">
                    Relance comptable recommandée.
                  </p>
                </div>
              </div>
            )}

            {announcements.slice(0, 3).map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-100 p-3 transition-colors hover:border-slate-200 dark:border-slate-800 dark:hover:border-slate-700"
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
        </SpotlightCard>
      </div>
    </div>
  );
}
