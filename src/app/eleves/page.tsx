"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Mail, MapPin, Phone, Plus, Search, Trash2, User, X } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { Gender, Student, StudentStatus } from "@/types/school";
import { exportToCsv, formatCurrency, formatDateFr, getInitials } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  AnimatedProgressBar,
  CINEMA_EASE,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

export default function StudentsPage() {
  const { students, classes, settings, addStudent, updateStudent, deleteStudent } = useSchool();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    gender: "F" as Gender,
    birthDate: "2011-05-15",
    classId: classes[0]?.id || "cls-6a",
    status: "Actif" as StudentStatus,
    email: "",
    phone: "",
    guardianName: "",
    guardianPhone: "",
    guardianEmail: "",
    address: "",
    tuitionTotal: 350000,
    tuitionPaid: 150000,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
        s.matricule.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q);
      const matchesClass = classFilter === "all" || s.classId === classFilter;
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesQuery && matchesClass && matchesStatus;
    });
  }, [students, search, classFilter, statusFilter]);

  const handleExport = () => {
    exportToCsv(
      "eleves-scolaris.csv",
      filtered.map((s) => ({
        Matricule: s.matricule,
        Nom: s.lastName,
        Prénom: s.firstName,
        Classe: classes.find((c) => c.id === s.classId)?.name || "",
        Statut: s.status,
        Moyenne: s.gpa,
        Présence: `${s.attendanceRate}%`,
        Tuteur: s.guardianName,
        Téléphone_Tuteur: s.guardianPhone,
      }))
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return;
    addStudent({
      ...form,
      enrollmentDate: new Date().toISOString().split("T")[0],
      attendanceRate: 100,
      gpa: 12.5,
    });
    setModalOpen(false);
    setForm({
      ...form,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      guardianName: "",
      guardianPhone: "",
      guardianEmail: "",
      address: "",
    });
  };

  const activeDrawerStudent = selectedStudent
    ? students.find((s) => s.id === selectedStudent.id) || null
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Registre des élèves
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {filtered.length} élève(s) affiché(s) sur {students.length} inscrits
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-subtle transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Exporter CSV
          </motion.button>
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Inscrire un élève
          </motion.button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <SpotlightCard className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, matricule ou tuteur..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">Toutes les classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">Tous les statuts</option>
              <option value="Actif">Actif</option>
              <option value="Boursier">Boursier</option>
              <option value="En attente">En attente</option>
              <option value="Suspendu">Suspendu</option>
            </select>
          </div>
        </div>
      </SpotlightCard>

      {/* Students Table */}
      <SpotlightCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Élève</th>
                <th className="px-4 py-3 font-semibold">Classe</th>
                <th className="px-4 py-3 font-semibold">Tuteur légal</th>
                <th className="px-4 py-3 font-semibold">Moyenne</th>
                <th className="px-4 py-3 font-semibold">Assiduité</th>
                <th className="px-4 py-3 font-semibold">Scolarité</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                      Aucun élève ne correspond aux critères sélectionnés.
                    </td>
                  </tr>
                ) : (
                  filtered.map((student, idx) => {
                    const cls = classes.find((c) => c.id === student.classId);
                    const tuitionPct = Math.round(
                      (student.tuitionPaid / Math.max(1, student.tuitionTotal)) * 100
                    );
                    return (
                      <motion.tr
                        key={student.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.3, ease: CINEMA_EASE }}
                        onClick={() => setSelectedStudent(student)}
                        className="group cursor-pointer transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/50"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700 transition-transform group-hover:scale-105 dark:bg-brand-950 dark:text-brand-300">
                              {getInitials(student.firstName, student.lastName)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100">
                                {student.firstName} {student.lastName}
                              </p>
                              <p className="font-mono text-[11px] text-slate-400">
                                {student.matricule}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                          {cls?.name || "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {student.guardianName}
                          </p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {student.guardianPhone}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {student.gpa.toFixed(1)}/20
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-600 tabular-nums dark:text-slate-300">
                          {student.attendanceRate}%
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="w-24">
                            <div className="mb-1 flex justify-between font-mono text-[10px] text-slate-500">
                              <span>{tuitionPct}%</span>
                            </div>
                            <AnimatedProgressBar
                              percent={tuitionPct}
                              heightClass="h-1.5"
                              colorClass={
                                tuitionPct >= 100
                                  ? "bg-emerald-500"
                                  : tuitionPct >= 50
                                  ? "bg-brand-500"
                                  : "bg-amber-500"
                              }
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            dot
                            variant={
                              student.status === "Actif"
                                ? "emerald"
                                : student.status === "Boursier"
                                ? "blue"
                                : student.status === "En attente"
                                ? "amber"
                                : "rose"
                            }
                          >
                            {student.status}
                          </Badge>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </SpotlightCard>

      {/* Slide-over Student Detail Drawer */}
      <AnimatePresence>
        {activeDrawerStudent && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedStudent(null)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-elevated dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                    {getInitials(activeDrawerStudent.firstName, activeDrawerStudent.lastName)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {activeDrawerStudent.firstName} {activeDrawerStudent.lastName}
                    </h3>
                    <p className="font-mono text-xs text-slate-500">
                      {activeDrawerStudent.matricule}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                    <p className="text-[11px] text-slate-500">Moyenne</p>
                    <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                      {activeDrawerStudent.gpa.toFixed(1)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                    <p className="text-[11px] text-slate-500">Présence</p>
                    <p className="mt-1 font-mono text-lg font-bold text-emerald-600">
                      {activeDrawerStudent.attendanceRate}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/50">
                    <p className="text-[11px] text-slate-500">Classe</p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {classes.find((c) => c.id === activeDrawerStudent.classId)?.name}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Informations personnelles
                  </h4>
                  <div className="space-y-2.5 rounded-xl border border-slate-100 p-4 text-xs dark:border-slate-800">
                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>{activeDrawerStudent.email || "Non renseigné"}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-mono">{activeDrawerStudent.phone || "Non renseigné"}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{activeDrawerStudent.address || "Non renseigné"}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>Né(e) le {formatDateFr(activeDrawerStudent.birthDate)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Responsable légal
                  </h4>
                  <div className="space-y-1.5 rounded-xl border border-slate-100 p-4 text-xs dark:border-slate-800">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {activeDrawerStudent.guardianName}
                    </p>
                    <p className="font-mono text-slate-500">{activeDrawerStudent.guardianPhone}</p>
                    <p className="text-slate-500">{activeDrawerStudent.guardianEmail}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Situation financière
                  </h4>
                  <div className="rounded-xl border border-slate-100 p-4 text-xs dark:border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Réglé</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(activeDrawerStudent.tuitionPaid, settings.currency)} /{" "}
                        {formatCurrency(activeDrawerStudent.tuitionTotal, settings.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Changer le statut
                  </label>
                  <select
                    value={activeDrawerStudent.status}
                    onChange={(e) =>
                      updateStudent(activeDrawerStudent.id, {
                        status: e.target.value as StudentStatus,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Boursier">Boursier</option>
                    <option value="En attente">En attente</option>
                    <option value="Suspendu">Suspendu</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 p-4 dark:border-slate-800">
                <button
                  onClick={() => {
                    deleteStudent(activeDrawerStudent.id);
                    setSelectedStudent(null);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Retirer l&apos;élève du registre
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* New Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle inscription"
        subtitle="Renseignez les informations de l'élève et de son représentant légal."
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Prénom *
              </label>
              <input
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Ex: Kossi"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Nom *
              </label>
              <input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Ex: Adjavon"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Sexe
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="F">Féminin</option>
                <option value="M">Masculin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Classe
              </label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Statut
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as StudentStatus })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Actif">Actif</option>
                <option value="Boursier">Boursier</option>
                <option value="En attente">En attente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Nom du tuteur *
              </label>
              <input
                required
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Ex: M. Yao Adjavon"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Téléphone tuteur *
              </label>
              <input
                required
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                placeholder="+228 90 00 00 00"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
              Adresse
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              placeholder="Quartier, Ville"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
            >
              Enregistrer l&apos;inscription
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
