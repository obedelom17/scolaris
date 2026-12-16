"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Pin, Plus, Trash2 } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { Announcement } from "@/types/school";
import { formatDateFr } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

export default function CommunicationsPage() {
  const { announcements, addAnnouncement, deleteAnnouncement } = useSchool();
  const [audienceFilter, setAudienceFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    content: "",
    audience: "Tous" as Announcement["audience"],
    priority: "Normale" as Announcement["priority"],
    author: "Direction Générale",
    pinned: false,
  });

  const filtered = useMemo(() => {
    return announcements.filter(
      (a) => audienceFilter === "all" || a.audience === audienceFilter
    );
  }, [announcements, audienceFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    addAnnouncement(form);
    setModalOpen(false);
    setForm({ ...form, title: "", content: "", pinned: false });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Communications & Annonces
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Diffusion des circulaires officielles aux parents, élèves et enseignants
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Publier une annonce
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "Tous", "Parents", "Enseignants", "Élèves"].map((aud) => {
          const active = audienceFilter === aud;
          return (
            <button
              key={aud}
              onClick={() => setAudienceFilter(aud)}
              className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="comm-filter-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-brand-600"
                />
              )}
              <span className="relative z-10">{aud === "all" ? "Toutes" : aud}</span>
            </button>
          );
        })}
      </div>

      <StaggerContainer className="space-y-4">
        {filtered.map((ann) => (
          <StaggerItem key={ann.id}>
            <SpotlightCard className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {ann.pinned && <Pin className="h-3.5 w-3.5 text-brand-600" />}
                  <Badge
                    variant={
                      ann.priority === "Urgente"
                        ? "rose"
                        : ann.priority === "Importante"
                        ? "amber"
                        : "neutral"
                    }
                  >
                    {ann.priority}
                  </Badge>
                  <Badge variant="blue">{ann.audience}</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">
                    {formatDateFr(ann.createdAt)} · {ann.author}
                  </span>
                  <button
                    onClick={() => deleteAnnouncement(ann.id)}
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                {ann.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {ann.content}
              </p>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle annonce officielle"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium">Titre *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              placeholder="Ex: Réunion pédagogique de fin de trimestre"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Public cible</label>
              <select
                value={form.audience}
                onChange={(e) =>
                  setForm({ ...form, audience: e.target.value as Announcement["audience"] })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Tous">Tous</option>
                <option value="Parents">Parents</option>
                <option value="Enseignants">Enseignants</option>
                <option value="Élèves">Élèves</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Priorité</label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as Announcement["priority"] })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Normale">Normale</option>
                <option value="Importante">Importante</option>
                <option value="Urgente">Urgente</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium">Message *</label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600 dark:border-slate-700"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
            >
              Publier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
