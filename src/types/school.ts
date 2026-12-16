export type StudentStatus = "Actif" | "Boursier" | "En attente" | "Suspendu";
export type Gender = "M" | "F";
export type AttendanceStatus = "Présent" | "Absent" | "Retard" | "Justifié";
export type InvoiceStatus = "Payé" | "Partiel" | "En retard";
export type DayOfWeek = "Lundi" | "Mardi" | "Mercredi" | "Jeudi" | "Vendredi" | "Samedi";

export interface Student {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate: string;
  classId: string;
  status: StudentStatus;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  address: string;
  enrollmentDate: string;
  attendanceRate: number;
  gpa: number;
  tuitionPaid: number;
  tuitionTotal: number;
}

export interface Teacher {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  department: string;
  classes: string[];
  weeklyHours: number;
  status: "Titulaire" | "Vacataire" | "En congé";
  hireDate: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  level: string;
  capacity: number;
  room: string;
  headTeacherId: string;
}

export interface TimetableSlot {
  id: string;
  classId: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  subject: string;
  teacherId: string;
  room: string;
  color: "blue" | "emerald" | "amber" | "violet" | "rose" | "slate";
}

export interface AttendanceRecord {
  id: string;
  date: string;
  classId: string;
  studentId: string;
  status: AttendanceStatus;
  note?: string;
}

export interface GradeEntry {
  id: string;
  studentId: string;
  classId: string;
  subject: string;
  trimester: 1 | 2 | 3;
  devoir1: number;
  devoir2: number;
  composition: number;
  coefficient: number;
  appreciation: string;
}

export interface Invoice {
  id: string;
  reference: string;
  studentId: string;
  label: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: InvoiceStatus;
  paymentMethod?: "Espèces" | "Virement" | "Mobile Money" | "Chèque";
  paidAt?: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  borrowedBy?: string;
  dueDate?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: "Tous" | "Enseignants" | "Parents" | "Élèves";
  priority: "Normale" | "Importante" | "Urgente";
  author: string;
  createdAt: string;
  pinned?: boolean;
}

export interface SchoolSettings {
  schoolName: string;
  motto: string;
  academicYear: string;
  currency: "FCFA" | "EUR" | "USD";
  directorName: string;
  email: string;
  phone: string;
  address: string;
  passingGrade: number;
  emailAlerts: boolean;
  smsAlerts: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "info" | "warning" | "error";
}
