
import React, { useState, useEffect } from 'react';
import { Plus, Save, GraduationCap, Calculator, FileText, Download, TrendingUp } from 'lucide-react';
import { getStore, saveStore } from '../store';
import { GradeRecord } from '../types';

const GradebookPage: React.FC = () => {
  const [store, setStore] = useState(getStore());
  const [selectedClassId, setSelectedClassId] = useState(store.classes[0]?.id || '');
  const [showAddModal, setShowAddModal] = useState(false);
  const [gradeFormData, setGradeFormData] = useState({
    title: '',
    maxScore: 100,
    weight: 0.1,
    type: 'assignment'
  });

  const classStudents = store.students.filter(s => s.classId === selectedClassId);
  const classGrades = store.grades.filter(g => g.classId === selectedClassId);
  /* Explicitly type uniqueGradeTitles as string[] to avoid 'unknown' type issues */
  const uniqueGradeTitles: string[] = Array.from(new Set(classGrades.map(g => g.title)));

  const handleAddGradeColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeFormData.title || classStudents.length === 0) return;

    // Create 0 entries for all students in this class for the new assessment
    const newRecords: GradeRecord[] = classStudents.map(student => ({
      id: Math.random().toString(36).substr(2, 9),
      studentId: student.id,
      classId: selectedClassId,
      title: gradeFormData.title,
      score: 0,
      maxScore: gradeFormData.maxScore,
      weight: gradeFormData.weight,
      date: new Date().toISOString().split('T')[0]
    }));

    const updated = { ...store, grades: [...store.grades, ...newRecords] };
    saveStore(updated);
    setStore(updated);
    setShowAddModal(false);
    setGradeFormData({ title: '', maxScore: 100, weight: 0.1, type: 'assignment' });
  };

  const updateScore = (studentId: string, title: string, score: number) => {
    const updatedGrades = store.grades.map(g => {
      if (g.studentId === studentId && g.title === title && g.classId === selectedClassId) {
        return { ...g, score: Math.min(score, g.maxScore) };
      }
      return g;
    });
    const updated = { ...store, grades: updatedGrades };
    saveStore(updated);
    setStore(updated);
  };

  const calculateStudentAverage = (studentId: string) => {
    const grades = store.grades.filter(g => g.studentId === studentId && g.classId === selectedClassId);
    if (grades.length === 0) return 0;
    
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    grades.forEach(g => {
      totalWeightedScore += (g.score / g.maxScore) * g.weight;
      totalWeight += g.weight;
    });

    return totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;
  };

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Gradebook</h1>
          <p className="text-slate-500">Record assessment results and monitor academic performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-bold text-slate-700 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            {store.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            <Plus size={18} /> Add Assessment
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-5 sticky left-0 bg-slate-50 z-10 w-64 border-r border-slate-200">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Student Information</span>
                </th>
                {uniqueGradeTitles.map(title => {
                  const assessment = classGrades.find(g => g.title === title);
                  return (
                    <th key={title} className="px-6 py-5 min-w-[160px] border-r border-slate-100">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800 line-clamp-1">{title}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">W: {(assessment?.weight || 0) * 100}%</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">Max: {assessment?.maxScore}</span>
                        </div>
                      </div>
                    </th>
                  );
                })}
                <th className="px-6 py-5 bg-indigo-50/50 sticky right-0 z-10 w-32 border-l border-indigo-100">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                    <Calculator size={14} /> Average
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classStudents.map(student => {
                const avg = calculateStudentAverage(student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 sticky left-0 bg-white z-10 border-r border-slate-200 group-hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 uppercase">
                          {student.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-800 truncate">{student.name}</span>
                      </div>
                    </td>
                    {uniqueGradeTitles.map(title => {
                      const record = classGrades.find(g => g.studentId === student.id && g.title === title);
                      return (
                        <td key={title} className="px-6 py-4 border-r border-slate-100">
                          <div className="flex items-center gap-2">
                            <input 
                              type="number" 
                              className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                              value={record?.score || 0}
                              onChange={(e) => updateScore(student.id, title, parseFloat(e.target.value) || 0)}
                            />
                            <span className="text-slate-400 text-xs font-medium">/ {record?.maxScore}</span>
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-6 py-4 bg-indigo-50/30 sticky right-0 z-10 border-l border-indigo-100">
                      <span className={`text-sm font-bold ${avg >= 50 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {avg.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {classStudents.length === 0 && (
            <div className="py-20 text-center">
              <GraduationCap size={48} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-400 font-medium">Enroll students to start grading.</p>
            </div>
          )}
          
          {classStudents.length > 0 && uniqueGradeTitles.length === 0 && (
            <div className="py-20 text-center">
              <Calculator size={48} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-400 font-medium">Add an assessment column to enter grades.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Assessment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Plus className="text-indigo-600" /> New Assessment
            </h2>
            <form onSubmit={handleAddGradeColumn} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Assessment Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Midterm Exam, Quiz 1..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={gradeFormData.title}
                  onChange={e => setGradeFormData({ ...gradeFormData, title: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Max Score</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={gradeFormData.maxScore}
                    onChange={e => setGradeFormData({ ...gradeFormData, maxScore: parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Weight (0-1.0)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="1"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={gradeFormData.weight}
                    onChange={e => setGradeFormData({ ...gradeFormData, weight: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>
              <div className="p-4 bg-indigo-50 rounded-2xl flex items-start gap-3">
                <Calculator size={20} className="text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                  The weight represents the importance of this assessment. 0.20 = 20% of the final average. Ensure total weights for a term don't exceed 1.0.
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                >
                  Create Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GradebookPage;