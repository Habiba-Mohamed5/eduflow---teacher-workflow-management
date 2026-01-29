
export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface Class {
  id: string;
  name: string;
  subject: string;
  room: string;
  studentCount: number;
}

export interface Student {
  id: string;
  classId: string;
  name: string;
  email: string;
  guardianPhone?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  classId: string;
  title: string;
  score: number;
  maxScore: number;
  weight: number; // Percentage of final grade (e.g., 0.2 for 20%)
  date: string;
}

export interface Note {
  id: string;
  studentId: string;
  content: string;
  date: string;
  category: 'behavior' | 'academic' | 'general';
}
