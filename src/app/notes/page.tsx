"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Printer } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { calculateWeightedAverage, getAppreciationFromGrade } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Student } from "@/types/school";
import { CINEMA_EASE, SpotlightCard } from "@/components/ui/MotionPrimitives";

const SUBJECTS = ["Mathématiques", "Physique-Chimie", "Français", "Anglais", "SVT", "Histoire-Géo"];

export default function GradesPage() {
  const { classes, students, grades, settings, updateGrade } = useSchool();
  const [selectedClassId, setSelectedClassId] = useState("cls-ts1");
  const [selectedSubject, setSelectedSubject] = useState("Mathématiques");
  const [trimester, setTrimester] = useState<1 | 2 | 3>(1);
  const [bulletinStudent, setBulletinStudent] = useState<Student | null>(null);

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === selectedClassId),
    [students, selectedClassId]
  );

  const filteredGrades = useMemo(
    () =>
      grades.filter(
        (g) =>
          g.classId === selectedClassId &&
          g.subject === selectedSubject &&
          g.trimester === trimester
      ),
    [grades, selectedClassId, selectedSubject, trimester]
  );

  const studentBulletinGrades = useMemo(() => {
    if (!bulletinStudent) return [];
    return grades.filter((g) => g.studentId === bulletinStudent.id && g.trimester === trimester);
  }, [grades, bulletinStudent, trimester]);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Carnet de notes & Bulletins
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Saisie des notes en direct (Devoirs 40% + Composition 60%) et édition de bulletins
          </p>
        </div>
      </div>

      {/* Filters */}
      <SpotlightCard className="no-print p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">Classe</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">Matière</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">Période</label>
            <select
              value={trimester}
              onChange={(e) => setTrimester(Number(e.target.value) as 1 | 2 | 3)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={1}>1er Trimestre</option>
              <option value={2}>2ème Trimestre</option>
              <option value={3}>3ème Trimestre</option>
            </select>
          </div>
        </div>
      </SpotlightCard>

      {/* Editable Gradebook Table */}
      <SpotlightCard className="no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Élève</th>
                <th className="px-4 py-3 font-semibold">Devoir 1 (/20)</th>
                <th className="px-4 py-3 font-semibold">Devoir 2 (/20)</th>
                <th className="px-4 py-3 font-semibold">Composition (/20)</th>
                <th className="px-4 py-3 font-semibold">Moyenne</th>
                <th className="px-4 py-3 font-semibold">Appréciation</th>
                <th className="px-4 py-3 text-right font-semibold">Bulletin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredGrades.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    Aucune note saisie pour {selectedSubject} (Trimestre {trimester}) dans cette classe.
                    <br />
                    <span className="text-xs text-slate-400">
                      Sélectionnez Tle S1 / Mathématiques ou Physique-Chimie pour voir les notes de démonstration.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredGrades.map((entry, idx) => {
                  const student = students.find((s) => s.id === entry.studentId);
                  if (!student) return null;
                  const avg = calculateWeightedAverage(
                    entry.devoir1,
                    entry.devoir2,
                    entry.composition
                  );
                  return (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04, ease: CINEMA_EASE }}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={entry.devoir1}
                          onChange={(e) => updateGrade(entry.id, "devoir1", Number(e.target.value))}
                          className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={entry.devoir2}
                          onChange={(e) => updateGrade(entry.id, "devoir2", Number(e.target.value))}
                          className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="20"
                          value={entry.composition}
                          onChange={(e) =>
                            updateGrade(entry.id, "composition", Number(e.target.value))
                          }
                          className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                        {avg.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            avg >= 14 ? "emerald" : avg >= 10 ? "blue" : "rose"
                          }
                        >
                          {getAppreciationFromGrade(avg)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setBulletinStudent(student)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Bulletin
                        </motion.button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SpotlightCard>

      {classStudents.length > 0 && (
        <SpotlightCard className="no-print p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Édition rapide des bulletins de la classe
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {classStudents.map((st) => (
              <motion.button
                key={st.id}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setBulletinStudent(st)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <FileText className="h-3.5 w-3.5 text-brand-600" />
                {st.firstName} {st.lastName}
              </motion.button>
            ))}
          </div>
        </SpotlightCard>
      )}

      {/* Printable Bulletin Modal */}
      <Modal
        open={Boolean(bulletinStudent)}
        onClose={() => setBulletinStudent(null)}
        title="Bulletin Scolaire Officiel"
        subtitle={`${settings.schoolName} — Trimestre ${trimester}`}
        maxWidth="2xl"
      >
        {bulletinStudent && (
          <div className="space-y-5 text-xs">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {settings.schoolName}
                </p>
                <p className="text-slate-500">{settings.address}</p>
                <p className="text-slate-500">Année scolaire : {settings.academicYear}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900 dark:text-white">
                  {bulletinStudent.firstName} {bulletinStudent.lastName}
                </p>
                <p className="font-mono text-slate-500">{bulletinStudent.matricule}</p>
                <p className="text-slate-500">
                  Classe : {classes.find((c) => c.id === bulletinStudent.classId)?.name}
                </p>
              </div>
            </div>

            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                  <th className="px-3 py-2 font-semibold">Matière</th>
                  <th className="px-3 py-2 font-semibold">Coef.</th>
                  <th className="px-3 py-2 font-semibold">Devoirs</th>
                  <th className="px-3 py-2 font-semibold">Compo.</th>
                  <th className="px-3 py-2 font-semibold">Moyenne</th>
                  <th className="px-3 py-2 font-semibold">Appréciation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {studentBulletinGrades.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400">
                      Aucune note enregistrée pour ce trimestre.
                    </td>
                  </tr>
                ) : (
                  studentBulletinGrades.map((g) => {
                    const avg = calculateWeightedAverage(g.devoir1, g.devoir2, g.composition);
                    return (
                      <tr key={g.id}>
                        <td className="px-3 py-2.5 font-semibold">{g.subject}</td>
                        <td className="px-3 py-2.5 font-mono">{g.coefficient}</td>
                        <td className="px-3 py-2.5 font-mono">
                          {g.devoir1} / {g.devoir2}
                        </td>
                        <td className="px-3 py-2.5 font-mono">{g.composition}</td>
                        <td className="px-3 py-2.5 font-mono font-bold">{avg.toFixed(2)}</td>
                        <td className="px-3 py-2.5">{g.appreciation}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 dark:bg-slate-800/60">
              <div>
                <p className="text-slate-500">Moyenne générale estimée</p>
                <p className="font-mono text-xl font-bold text-brand-600">
                  {bulletinStudent.gpa.toFixed(2)} / 20
                </p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Assiduité</p>
                <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {bulletinStudent.attendanceRate}%
                </p>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
              >
                <Printer className="h-3.5 w-3.5" />
                Imprimer / Enregistrer en PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
