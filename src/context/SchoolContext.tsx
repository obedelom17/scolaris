"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  Book,
  GradeEntry,
  Invoice,
  SchoolClass,
  SchoolSettings,
  Student,
  Teacher,
  TimetableSlot,
  ToastMessage,
} from "@/types/school";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_BOOKS,
  INITIAL_CLASSES,
  INITIAL_GRADES,
  INITIAL_INVOICES,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_TIMETABLE,
} from "@/data/mockData";
import { calculateWeightedAverage, getAppreciationFromGrade } from "@/lib/utils";

interface SchoolContextType {
  students: Student[];
  teachers: Teacher[];
  classes: SchoolClass[];
  timetable: TimetableSlot[];
  attendance: AttendanceRecord[];
  grades: GradeEntry[];
  invoices: Invoice[];
  books: Book[];
  announcements: Announcement[];
  settings: SchoolSettings;
  theme: "light" | "dark";
  commandPaletteOpen: boolean;
  toasts: ToastMessage[];
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
  addStudent: (student: Omit<Student, "id" | "matricule">) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addTeacher: (teacher: Omit<Teacher, "id" | "matricule">) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  deleteTimetableSlot: (id: string) => void;
  markAttendance: (date: string, classId: string, studentId: string, status: AttendanceStatus, note?: string) => void;
  updateGrade: (id: string, field: "devoir1" | "devoir2" | "composition", value: number) => void;
  addGradeEntry: (entry: Omit<GradeEntry, "id" | "appreciation">) => void;
  recordInvoicePayment: (invoiceId: string, amount: number, method: Invoice["paymentMethod"]) => void;
  createInvoice: (invoice: Omit<Invoice, "id" | "reference">) => void;
  toggleBookBorrow: (bookId: string, borrowerName?: string) => void;
  addAnnouncement: (announcement: Omit<Announcement, "id" | "createdAt">) => void;
  deleteAnnouncement: (id: string) => void;
  updateSettings: (updates: Partial<SchoolSettings>) => void;
  resetAllData: () => void;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEY = "scolaris_erp_state_v1";

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [classes, setClasses] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [grades, setGrades] = useState<GradeEntry[]>(INITIAL_GRADES);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [settings, setSettings] = useState<SchoolSettings>(INITIAL_SETTINGS);
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.students) setStudents(parsed.students);
        if (parsed.teachers) setTeachers(parsed.teachers);
        if (parsed.classes) setClasses(parsed.classes);
        if (parsed.timetable) setTimetable(parsed.timetable);
        if (parsed.attendance) setAttendance(parsed.attendance);
        if (parsed.grades) setGrades(parsed.grades);
        if (parsed.invoices) setInvoices(parsed.invoices);
        if (parsed.books) setBooks(parsed.books);
        if (parsed.announcements) setAnnouncements(parsed.announcements);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.theme) setThemeState(parsed.theme);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          students,
          teachers,
          classes,
          timetable,
          attendance,
          grades,
          invoices,
          books,
          announcements,
          settings,
          theme,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [students, teachers, classes, timetable, attendance, grades, invoices, books, announcements, settings, theme, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setTheme = (t: "light" | "dark") => setThemeState(t);
  const toggleTheme = () => setThemeState((prev) => (prev === "light" ? "dark" : "light"));

  const addStudent = (studentData: Omit<Student, "id" | "matricule">) => {
    const nextNum = students.length + 1;
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now()}`,
      matricule: `EL-2026-${String(nextNum).padStart(3, "0")}`,
    };
    setStudents((prev) => [newStudent, ...prev]);
    addToast({
      title: "Élève inscrit avec succès",
      description: `${newStudent.firstName} ${newStudent.lastName} (${newStudent.matricule})`,
      type: "success",
    });
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    addToast({ title: "Fiche élève mise à jour", type: "success" });
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    addToast({ title: "Élève retiré du registre", type: "info" });
  };

  const addTeacher = (teacherData: Omit<Teacher, "id" | "matricule">) => {
    const nextNum = teachers.length + 1;
    const newTeacher: Teacher = {
      ...teacherData,
      id: `tch-${Date.now()}`,
      matricule: `ENS-2026-${String(nextNum).padStart(3, "0")}`,
    };
    setTeachers((prev) => [newTeacher, ...prev]);
    addToast({
      title: "Enseignant ajouté",
      description: `${newTeacher.firstName} ${newTeacher.lastName} — ${newTeacher.subject}`,
      type: "success",
    });
  };

  const addTimetableSlot = (slotData: Omit<TimetableSlot, "id">) => {
    const newSlot: TimetableSlot = { ...slotData, id: `tt-${Date.now()}` };
    setTimetable((prev) => [...prev, newSlot]);
    addToast({ title: "Créneau ajouté à l'emploi du temps", type: "success" });
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable((prev) => prev.filter((s) => s.id !== id));
    addToast({ title: "Créneau supprimé", type: "info" });
  };

  const markAttendance = (
    date: string,
    classId: string,
    studentId: string,
    status: AttendanceStatus,
    note?: string
  ) => {
    setAttendance((prev) => {
      const existingIndex = prev.findIndex(
        (r) => r.date === date && r.classId === classId && r.studentId === studentId
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], status, note };
        return updated;
      }
      return [
        ...prev,
        { id: `att-${Date.now()}-${studentId}`, date, classId, studentId, status, note },
      ];
    });
  };

  const updateGrade = (id: string, field: "devoir1" | "devoir2" | "composition", value: number) => {
    const clamped = Math.max(0, Math.min(20, value));
    setGrades((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = { ...g, [field]: clamped };
        const avg = calculateWeightedAverage(next.devoir1, next.devoir2, next.composition);
        return { ...next, appreciation: getAppreciationFromGrade(avg) };
      })
    );
  };

  const addGradeEntry = (entry: Omit<GradeEntry, "id" | "appreciation">) => {
    const avg = calculateWeightedAverage(entry.devoir1, entry.devoir2, entry.composition);
    const newEntry: GradeEntry = {
      ...entry,
      id: `grd-${Date.now()}`,
      appreciation: getAppreciationFromGrade(avg),
    };
    setGrades((prev) => [...prev, newEntry]);
    addToast({ title: "Note enregistrée", type: "success" });
  };

  const recordInvoicePayment = (
    invoiceId: string,
    amount: number,
    method: Invoice["paymentMethod"] = "Mobile Money"
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const newPaid = Math.min(inv.amount, inv.paidAmount + amount);
        const status: Invoice["status"] =
          newPaid >= inv.amount ? "Payé" : newPaid > 0 ? "Partiel" : inv.status;
        return {
          ...inv,
          paidAmount: newPaid,
          status,
          paymentMethod: method,
          paidAt: new Date().toISOString().split("T")[0],
        };
      })
    );
    addToast({ title: "Paiement enregistré", description: "Le solde a été mis à jour.", type: "success" });
  };

  const createInvoice = (invoiceData: Omit<Invoice, "id" | "reference">) => {
    const ref = `FAC-2026-${String(invoices.length + 87).padStart(3, "0")}`;
    const newInv: Invoice = { ...invoiceData, id: `inv-${Date.now()}`, reference: ref };
    setInvoices((prev) => [newInv, ...prev]);
    addToast({ title: "Facture créée", description: `Référence ${ref}`, type: "success" });
  };

  const toggleBookBorrow = (bookId: string, borrowerName?: string) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        if (b.borrowedBy) {
          return {
            ...b,
            availableCopies: Math.min(b.totalCopies, b.availableCopies + 1),
            borrowedBy: undefined,
            dueDate: undefined,
          };
        }
        if (b.availableCopies <= 0) return b;
        const due = new Date();
        due.setDate(due.getDate() + 14);
        return {
          ...b,
          availableCopies: b.availableCopies - 1,
          borrowedBy: borrowerName || "Élève (Emprunt rapide)",
          dueDate: due.toISOString().split("T")[0],
        };
      })
    );
    addToast({ title: "Statut du livre mis à jour", type: "success" });
  };

  const addAnnouncement = (ann: Omit<Announcement, "id" | "createdAt">) => {
    const newAnn: Announcement = {
      ...ann,
      id: `ann-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    addToast({ title: "Annonce publiée", description: `Destinée à : ${ann.audience}`, type: "success" });
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    addToast({ title: "Annonce supprimée", type: "info" });
  };

  const updateSettings = (updates: Partial<SchoolSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    addToast({ title: "Paramètres enregistrés", type: "success" });
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStudents(INITIAL_STUDENTS);
    setTeachers(INITIAL_TEACHERS);
    setClasses(INITIAL_CLASSES);
    setTimetable(INITIAL_TIMETABLE);
    setAttendance(INITIAL_ATTENDANCE);
    setGrades(INITIAL_GRADES);
    setInvoices(INITIAL_INVOICES);
    setBooks(INITIAL_BOOKS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setSettings(INITIAL_SETTINGS);
    addToast({ title: "Données de démonstration réinitialisées", type: "info" });
  };

  return (
    <SchoolContext.Provider
      value={{
        students,
        teachers,
        classes,
        timetable,
        attendance,
        grades,
        invoices,
        books,
        announcements,
        settings,
        theme,
        commandPaletteOpen,
        toasts,
        setTheme,
        toggleTheme,
        setCommandPaletteOpen,
        addToast,
        removeToast,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        addTimetableSlot,
        deleteTimetableSlot,
        markAttendance,
        updateGrade,
        addGradeEntry,
        recordInvoicePayment,
        createInvoice,
        toggleBookBorrow,
        addAnnouncement,
        deleteAnnouncement,
        updateSettings,
        resetAllData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error("useSchool must be used within a SchoolProvider");
  return ctx;
}
