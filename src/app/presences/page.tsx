"use client";

import React, { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCheck, Clock, UserCheck, UserX } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { AttendanceStatus } from "@/types/school";
import { getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import {
  AnimatedNumber,
  CINEMA_EASE,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

const STATUSES: AttendanceStatus[] = ["Présent", "Absent", "Retard", "Justifié"];

export default function AttendancePage() {
  const { classes, students, attendance, markAttendance, addToast } = useSchool();
  const [selectedClassId, setSelectedClassId] = useState(classes[5]?.id || classes[0]?.id || "cls-ts1");
  const [selectedDate, setSelectedDate] = useState("2026-12-16");

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === selectedClassId),
    [students, selectedClassId]
  );

  const getStatusForStudent = useCallback(
    (studentId: string): AttendanceStatus => {
      const rec = attendance.find(
        (r) => r.date === selectedDate && r.classId === selectedClassId && r.studentId === studentId
      );
      return rec?.status || "Présent";
    },
    [attendance, selectedDate, selectedClassId]
  );

  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    classStudents.forEach((s) => {
      const st = getStatusForStudent(s.id);
      if (st === "Présent") present++;
      else if (st === "Absent") absent++;
      else if (st === "Retard") late++;
    });
    return { present, absent, late, total: classStudents.length };
  }, [classStudents, getStatusForStudent]);

  const markAllPresent = () => {
    classStudents.forEach((s) => markAttendance(selectedDate, selectedClassId, s.id, "Présent"));
    addToast({ title: "Appel enregistré", description: "Tous les élèves ont été marqués présents.", type: "success" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Feuille d&apos;appel & Assiduité
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pointage quotidien des présences, retards et absences par classe
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={markAllPresent}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Tout marquer Présent
        </motion.button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SpotlightCard className="p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[160px] flex-1">
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Classe</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.level})
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[160px] flex-1">
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950">
                <UserCheck className="h-3.5 w-3.5" />
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                <AnimatedNumber value={stats.present} />
              </p>
              <p className="text-[10px] text-slate-500">Présents</p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950">
                <Clock className="h-3.5 w-3.5" />
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                <AnimatedNumber value={stats.late} />
              </p>
              <p className="text-[10px] text-slate-500">Retards</p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950">
                <UserX className="h-3.5 w-3.5" />
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                <AnimatedNumber value={stats.absent} />
              </p>
              <p className="text-[10px] text-slate-500">Absents</p>
            </div>
          </div>
        </SpotlightCard>
      </div>

      <SpotlightCard>
        {classStudents.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Aucun élève inscrit dans cette classe.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {classStudents.map((student, idx) => {
              const current = getStatusForStudent(student.id);
              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, ease: CINEMA_EASE }}
                  className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {getInitials(student.firstName, student.lastName)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {student.firstName} {student.lastName}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="font-mono">{student.matricule}</span>
                        <span>·</span>
                        <span>Assiduité annuelle : {student.attendanceRate}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {STATUSES.map((st) => {
                      const active = current === st;
                      const activeStyle =
                        st === "Présent"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : st === "Absent"
                          ? "bg-rose-600 text-white border-rose-600"
                          : st === "Retard"
                          ? "bg-amber-500 text-white border-amber-500"
                          : "bg-blue-600 text-white border-blue-600";

                      return (
                        <motion.button
                          key={st}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => markAttendance(selectedDate, selectedClassId, student.id, st)}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                            active
                              ? activeStyle
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {st}
                        </motion.button>
                      );
                    })}
                    <Badge
                      variant={
                        current === "Présent"
                          ? "emerald"
                          : current === "Absent"
                          ? "rose"
                          : current === "Retard"
                          ? "amber"
                          : "blue"
                      }
                      className="ml-2 hidden sm:inline-flex"
                    >
                      {current}
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </SpotlightCard>
    </div>
  );
}
