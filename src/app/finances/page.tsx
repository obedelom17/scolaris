"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, CreditCard, Plus, Receipt } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { formatCurrency, formatDateFr } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Invoice } from "@/types/school";
import {
  AnimatedNumber,
  CINEMA_EASE,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

export default function FinancesPage() {
  const { invoices, students, settings, recordInvoicePayment, createInvoice } = useSchool();
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentModal, setPaymentModal] = useState<Invoice | null>(null);
  const [newInvoiceModal, setNewInvoiceModal] = useState(false);

  const [payAmount, setPayAmount] = useState(50000);
  const [payMethod, setPayMethod] = useState<Invoice["paymentMethod"]>("Mobile Money");

  const [invForm, setInvForm] = useState({
    studentId: students[0]?.id || "std-1",
    label: "Frais de scolarité — Tranche 2",
    amount: 150000,
    dueDate: "2026-12-30",
  });

  const totals = useMemo(() => {
    const billed = invoices.reduce((a, b) => a + b.amount, 0);
    const paid = invoices.reduce((a, b) => a + b.paidAmount, 0);
    return { billed, paid, remaining: billed - paid };
  }, [invoices]);

  const filtered = useMemo(() => {
    return invoices.filter((i) => statusFilter === "all" || i.status === statusFilter);
  }, [invoices, statusFilter]);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal) return;
    recordInvoicePayment(paymentModal.id, payAmount, payMethod);
    setPaymentModal(null);
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    createInvoice({
      ...invForm,
      paidAmount: 0,
      status: "Partiel",
    });
    setNewInvoiceModal(false);
  };

  const currencySuffix = settings.currency === "FCFA" ? " FCFA" : settings.currency === "EUR" ? " €" : " $";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Finances & Scolarité
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Suivi des frais de scolarité, encaissements et relances familles
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setNewInvoiceModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Nouvelle facture
        </motion.button>
      </div>

      {/* Financial Summary */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StaggerItem>
          <SpotlightCard hoverLift className="p-5">
            <p className="text-xs font-medium text-slate-500">Total facturé</p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              <AnimatedNumber value={totals.billed} suffix={currencySuffix} />
            </p>
          </SpotlightCard>
        </StaggerItem>
        <StaggerItem>
          <SpotlightCard hoverLift className="p-5">
            <p className="text-xs font-medium text-slate-500">Total encaissé</p>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 tabular-nums">
              <AnimatedNumber value={totals.paid} suffix={currencySuffix} />
            </p>
          </SpotlightCard>
        </StaggerItem>
        <StaggerItem>
          <SpotlightCard hoverLift className="p-5">
            <p className="text-xs font-medium text-slate-500">Reste à recouvrer</p>
            <p className="mt-2 font-mono text-2xl font-bold text-rose-600 tabular-nums">
              <AnimatedNumber value={totals.remaining} suffix={currencySuffix} />
            </p>
          </SpotlightCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Filter Pills with layoutId */}
      <div className="flex flex-wrap gap-2">
        {["all", "Payé", "Partiel", "En retard"].map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="finance-filter-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-brand-600"
                />
              )}
              <span className="relative z-10">{st === "all" ? "Toutes les factures" : st}</span>
            </button>
          );
        })}
      </div>

      {/* Invoices Table */}
      <SpotlightCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="px-4 py-3 font-semibold">Référence</th>
                <th className="px-4 py-3 font-semibold">Élève</th>
                <th className="px-4 py-3 font-semibold">Libellé</th>
                <th className="px-4 py-3 font-semibold">Montant</th>
                <th className="px-4 py-3 font-semibold">Payé</th>
                <th className="px-4 py-3 font-semibold">Échéance</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((inv, idx) => {
                const student = students.find((s) => s.id === inv.studentId);
                return (
                  <motion.tr
                    key={inv.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, ease: CINEMA_EASE }}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {inv.reference}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                      {student ? `${student.firstName} ${student.lastName}` : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{inv.label}</td>
                    <td className="px-4 py-3.5 font-mono font-semibold tabular-nums">
                      {formatCurrency(inv.amount, settings.currency)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-emerald-600 tabular-nums">
                      {formatCurrency(inv.paidAmount, settings.currency)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{formatDateFr(inv.dueDate)}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        dot
                        variant={
                          inv.status === "Payé"
                            ? "emerald"
                            : inv.status === "Partiel"
                            ? "amber"
                            : "rose"
                        }
                      >
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {inv.status !== "Payé" ? (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setPaymentModal(inv);
                            setPayAmount(inv.amount - inv.paidAmount);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-950/60 dark:text-brand-300"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Encaisser
                        </motion.button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Soldé
                        </span>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SpotlightCard>

      <Modal
        open={Boolean(paymentModal)}
        onClose={() => setPaymentModal(null)}
        title={`Enregistrer un paiement — ${paymentModal?.reference || ""}`}
      >
        {paymentModal && (
          <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-slate-500">Reste à payer</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                {formatCurrency(paymentModal.amount - paymentModal.paidAmount, settings.currency)}
              </p>
            </div>
            <div>
              <label className="mb-1 block font-medium">Montant versé</label>
              <input
                type="number"
                min={1}
                max={paymentModal.amount - paymentModal.paidAmount}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Mode de règlement</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as Invoice["paymentMethod"])}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Mobile Money">Mobile Money</option>
                <option value="Virement">Virement bancaire</option>
                <option value="Espèces">Espèces</option>
                <option value="Chèque">Chèque</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600 dark:border-slate-700"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
              >
                <Receipt className="h-3.5 w-3.5" />
                Valider le paiement
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={newInvoiceModal}
        onClose={() => setNewInvoiceModal(false)}
        title="Créer une facture de scolarité"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium">Élève</label>
            <select
              value={invForm.studentId}
              onChange={(e) => setInvForm({ ...invForm, studentId: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.matricule})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium">Libellé</label>
            <input
              required
              value={invForm.label}
              onChange={(e) => setInvForm({ ...invForm, label: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Montant ({settings.currency})</label>
              <input
                type="number"
                required
                value={invForm.amount}
                onChange={(e) => setInvForm({ ...invForm, amount: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Date d&apos;échéance</label>
              <input
                type="date"
                required
                value={invForm.dueDate}
                onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewInvoiceModal(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600 dark:border-slate-700"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
            >
              Émettre la facture
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
