import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: "FCFA" | "EUR" | "USD" = "FCFA"): string {
  if (currency === "FCFA") {
    return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
  }
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateFr(dateString: string): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function calculateWeightedAverage(devoir1: number, devoir2: number, composition: number): number {
  // Devoirs comptent pour 40% (20% chacun), Composition pour 60%
  const avg = devoir1 * 0.2 + devoir2 * 0.2 + composition * 0.6;
  return Math.round(avg * 100) / 100;
}

export function getAppreciationFromGrade(grade: number): string {
  if (grade >= 16) return "Excellent";
  if (grade >= 14) return "Très bien";
  if (grade >= 12) return "Bien";
  if (grade >= 10) return "Assez bien";
  if (grade >= 8) return "Passable";
  return "Insuffisant";
}

export function exportToCsv(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(";"),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? "").replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(";")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
