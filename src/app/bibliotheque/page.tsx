"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, RotateCcw, Search } from "lucide-react";
import { useSchool } from "@/context/SchoolContext";
import { formatDateFr } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export default function LibraryPage() {
  const { books, toggleBookBorrow } = useSchool();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }, [books, search]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Bibliothèque & Centre de Documentation
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Gestion du fonds documentaire, disponibilités et suivi des prêts
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par titre, auteur, ISBN ou catégorie..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((book) => {
          const isBorrowed = Boolean(book.borrowedBy);
          return (
            <div
              key={book.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="neutral">{book.category}</Badge>
                  <Badge variant={book.availableCopies > 0 ? "emerald" : "rose"}>
                    {book.availableCopies}/{book.totalCopies} dispo
                  </Badge>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {book.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{book.author}</p>
                <p className="mt-2 font-mono text-[11px] text-slate-400">ISBN : {book.isbn}</p>

                {isBorrowed && (
                  <div className="mt-3 rounded-lg bg-amber-50/70 p-2.5 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    <p className="font-semibold">Emprunté par : {book.borrowedBy}</p>
                    {book.dueDate && (
                      <p className="mt-0.5 text-[11px] opacity-80">
                        Retour prévu : {formatDateFr(book.dueDate)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => toggleBookBorrow(book.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    isBorrowed
                      ? "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      : "bg-brand-600 text-white hover:bg-brand-700"
                  }`}
                >
                  {isBorrowed ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Enregistrer le retour
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-3.5 w-3.5" />
                      Enregistrer un emprunt
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
