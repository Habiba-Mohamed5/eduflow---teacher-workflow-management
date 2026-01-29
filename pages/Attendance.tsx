
import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Check, X, Clock, Save } from 'lucide-react';
import { getStore, saveStore } from '../store';
import { AttendanceRecord, AttendanceStatus } from '../types';

const AttendancePage: React.FC = () => {
  const [store, setStore] = useState(getStore());
  const [selectedClassId, setSelectedClassId] = useState(store.classes[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load existing attendance for class/date
    const classStudents = store.students.filter(s => s.classId === selectedClassId);
    const initialAttendance: Record<string, AttendanceStatus> = {};
    
    classStudents.forEach(student => {
      const record = store.attendance.find(a => a.studentId === student.id && a.date === selectedDate);
      initialAttendance[student.id] = record?.status || 'present';
    });
    
    setCurrentAttendance(initialAttendance);
  }, [selectedClassId, selectedDate, store.attendance, store.students]);

  const toggleStatus = (studentId: string, status: AttendanceStatus) => {
    setCurrentAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      const otherAttendance = store.attendance.filter(a => 
        !(a.classId === selectedClassId && a.date === selectedDate)
      );

      /* Added explicit cast for status to AttendanceStatus */
      const newRecords: AttendanceRecord[] = Object.entries(currentAttendance).map(([studentId, status]) => ({
        id: Math.random().toString(36).substr(2, 9),
        studentId,
        classId: selectedClassId,
        date: selectedDate,
        status: status as AttendanceStatus
      }));

      const updatedStore = { ...store, attendance: [...otherAttendance, ...newRecords] };
      saveStore(updatedStore);
      setStore(updatedStore);
      setSaving(false);
      alert('Attendance saved successfully!');
    }, 500);
  };

  const classStudents = store.students.filter(s => s.classId === selectedClassId);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Attendance Tracker</h1>
          <p className="text-slate-500">Record daily presence and manage attendance rules.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-3">
            <Calendar size={18} className="text-indigo-600" />
            <input 
              type="date" 
              className="border-none focus:ring-0 text-slate-700 font-semibold"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <div className="w-px h-8 bg-slate-200"></div>
          <select 
            className="border-none focus:ring-0 text-slate-700 font-semibold pr-8"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            {store.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">
            Student List <span className="text-slate-400 text-sm ml-2 font-normal">({classStudents.length} total)</span>
          </h3>
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {classStudents.map((student) => {
            const status = currentAttendance[student.id] || 'present';
            return (
              <div key={student.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold uppercase">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{student.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">Email: {student.email || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleStatus(student.id, 'present')}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border ${
                      status === 'present' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                        : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <Check size={16} /> Present
                  </button>
                  <button 
                    onClick={() => toggleStatus(student.id, 'absent')}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border ${
                      status === 'absent' 
                        ? 'bg-rose-50 border-rose-200 text-rose-700' 
                        : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <X size={16} /> Absent
                  </button>
                  <button 
                    onClick={() => toggleStatus(student.id, 'late')}
                    className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border ${
                      status === 'late' 
                        ? 'bg-amber-50 border-amber-200 text-amber-700' 
                        : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <Clock size={16} /> Late
                  </button>
                </div>
              </div>
            );
          })}
          
          {classStudents.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-slate-400 font-medium">No students enrolled in this class yet.</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            {Object.values(currentAttendance).filter(s => s === 'present').length}
          </div>
          <div>
            <h4 className="font-bold text-emerald-900">Presents Today</h4>
            <p className="text-emerald-700 text-sm">On-track students</p>
          </div>
        </div>
        <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            {Object.values(currentAttendance).filter(s => s === 'absent').length}
          </div>
          <div>
            <h4 className="font-bold text-rose-900">Absents Today</h4>
            <p className="text-rose-700 text-sm">Requires follow-up</p>
          </div>
        </div>
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            {Object.values(currentAttendance).filter(s => s === 'late').length} late
          </div>
          <div>
            <h4 className="font-bold text-amber-900">Lates Today</h4>
            <p className="text-amber-700 text-sm">Monitor pattern</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;