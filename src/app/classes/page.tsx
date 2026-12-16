"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2, Users } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { DayOfWeek, TimetableSlot } from "@/types/school";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  AnimatedProgressBar,
  CINEMA_EASE,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

const DAYS: DayOfWeek[] = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const colorClasses: Record<TimetableSlot["color"], string> = {
  blue: "border-l-blue-600 bg-blue-50/75 text-blue-950 dark:bg-blue-950/40 dark:text-blue-100",
  emerald: "border-l-emerald-600 bg-emerald-50/75 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100",
  amber: "border-l-amber-600 bg-amber-50/75 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100",
  violet: "border-l-violet-600 bg-violet-50/75 text-violet-950 dark:bg-violet-950/40 dark:text-violet-100",
  rose: "border-l-rose-600 bg-rose-50/75 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100",
  slate: "border-l-slate-600 bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100",
};

export default function ClassesPage() {
  const { classes, students, teachers, timetable, addTimetableSlot, deleteTimetableSlot } = useSchool();
  const [selectedClassId, setSelectedClassId] = useState(classes[5]?.id || classes[0]?.id || "cls-ts1");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    day: "Lundi" as DayOfWeek,
    startTime: "07:30",
    endTime: "09:30",
    subject: "Mathématiques",
    teacherId: teachers[0]?.id || "tch-1",
    room: "Salle C-101",
    color: "blue" as TimetableSlot["color"],
  });

  const activeClass = classes.find((c) => c.id === selectedClassId);
  const classStudentsCount = students.filter((s) => s.classId === selectedClassId).length;
  const classSlots = timetable.filter((t) => t.classId === selectedClassId);

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    addTimetableSlot({ ...form, classId: selectedClassId });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Classes & Emplois du temps
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organisation hebdomadaire par niveau et capacité des salles
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter un créneau
        </motion.button>
      </div>

      {/* Class Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {classes.map((cls) => {
          const active = cls.id === selectedClassId;
          return (
            <button
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="class-tab-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-brand-600 shadow-sm"
                />
              )}
              <span className="relative z-10">{cls.name}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Class Summary */}
      {activeClass && (
        <SpotlightCard className="p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Niveau & Salle principale</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {activeClass.name} · {activeClass.room}
              </p>
              <Badge variant="neutral" className="mt-2">
                {activeClass.level}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500">Professeur principal</p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {(() => {
                  const ht = teachers.find((t) => t.id === activeClass.headTeacherId);
                  return ht ? `${ht.firstName} ${ht.lastName}` : "Non assigné";
                })()}
              </p>
              <p className="mt-1 text-xs text-slate-400">Suivi pédagogique & conseils</p>
            </div>
            <div>
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-500">Capacité d&apos;accueil</span>
                <span className="flex items-center gap-1 font-mono font-semibold text-slate-900 dark:text-white">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {classStudentsCount} / {activeClass.capacity}
                </span>
              </div>
              <AnimatedProgressBar
                percent={(classStudentsCount / activeClass.capacity) * 100}
                colorClass="bg-brand-600"
              />
            </div>
          </div>
        </SpotlightCard>
      )}

      {/* Weekly Timetable Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedClassId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: CINEMA_EASE }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6"
        >
          {DAYS.map((day, dIdx) => {
            const daySlots = classSlots
              .filter((s) => s.day === day)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <SpotlightCard key={day} className="flex flex-col p-3.5">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {day}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{daySlots.length}</span>
                </div>

                <div className="space-y-2.5">
                  {daySlots.length === 0 ? (
                    <p className="py-6 text-center text-[11px] text-slate-400">Aucun cours</p>
                  ) : (
                    daySlots.map((slot, sIdx) => {
                      const tch = teachers.find((t) => t.id === slot.teacherId);
                      return (
                        <motion.div
                          key={slot.id}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: dIdx * 0.04 + sIdx * 0.04, ease: CINEMA_EASE }}
                          whileHover={{ y: -1 }}
                          className={`group relative rounded-xl border-l-4 p-3 text-xs ${colorClasses[slot.color]}`}
                        >
                          <button
                            onClick={() => deleteTimetableSlot(slot.id)}
                            className="absolute right-2 top-2 hidden rounded p-1 text-slate-500 hover:bg-white/60 hover:text-rose-600 group-hover:block"
                            title="Supprimer ce créneau"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                          <p className="font-mono text-[10px] font-semibold opacity-75">
                            {slot.startTime} – {slot.endTime}
                          </p>
                          <p className="mt-1 font-bold">{slot.subject}</p>
                          <p className="mt-1 truncate text-[11px] opacity-80">
                            {tch ? `${tch.firstName} ${tch.lastName}` : "—"}
                          </p>
                          <p className="mt-0.5 text-[10px] opacity-70">{slot.room}</p>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Ajouter un créneau — ${activeClass?.name || ""}`}
      >
        <form onSubmit={handleAddSlot} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium">Jour</label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value as DayOfWeek })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Début</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Fin</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Matière</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Enseignant</label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.firstName} {t.lastName} ({t.subject})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Salle</label>
              <input
                required
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Couleur</label>
              <select
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value as TimetableSlot["color"] })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="blue">Bleu</option>
                <option value="emerald">Émeraude</option>
                <option value="amber">Ambre</option>
                <option value="violet">Violet</option>
                <option value="rose">Corail</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
            >
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
