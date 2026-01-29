
import { Class, Student, AttendanceRecord, GradeRecord, Note } from './types';

const STORAGE_KEY = 'eduflow_data';

interface AppData {
  classes: Class[];
  students: Student[];
  attendance: AttendanceRecord[];
  grades: GradeRecord[];
  notes: Note[];
}

const initialData: AppData = {
  classes: [
    { id: '1', name: 'Grade 10-A', subject: 'Mathematics', room: 'Room 302', studentCount: 2 },
    { id: '2', name: 'Grade 11-B', subject: 'Physics', room: 'Lab 1', studentCount: 1 }
  ],
  students: [
    { id: 's1', classId: '1', name: 'Ahmed Ali', email: 'ahmed@example.com' },
    { id: 's2', classId: '1', name: 'Sara Smith', email: 'sara@example.com' },
    { id: 's3', classId: '2', name: 'John Doe', email: 'john@example.com' }
  ],
  attendance: [],
  grades: [],
  notes: []
};

export const getStore = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : initialData;
};

export const saveStore = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
