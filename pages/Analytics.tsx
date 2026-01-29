
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { GraduationCap, TrendingUp, AlertCircle, FileBarChart } from 'lucide-react';
import { getStore } from '../store';

const AnalyticsPage: React.FC = () => {
  const store = getStore();
  const [selectedClassId, setSelectedClassId] = useState(store.classes[0]?.id || '');

  const classStudents = store.students.filter(s => s.classId === selectedClassId);
  
  // Prepare data for Grade Distribution Pie Chart
  const calculateDistribution = () => {
    const scores = classStudents.map(student => {
      const studentGrades = store.grades.filter(g => g.studentId === student.id && g.classId === selectedClassId);
      if (studentGrades.length === 0) return 0;
      let totalWeighted = 0, totalW = 0;
      studentGrades.forEach(g => {
        totalWeighted += (g.score / g.maxScore) * g.weight;
        totalW += g.weight;
      });
      return totalW > 0 ? (totalWeighted / totalW) * 100 : 0;
    });

    return [
      { name: 'Excellent (90+)', value: scores.filter(s => s >= 90).length, color: '#059669' },
      { name: 'Good (75-89)', value: scores.filter(s => s >= 75 && s < 90).length, color: '#2563eb' },
      { name: 'Average (50-74)', value: scores.filter(s => s >= 50 && s < 75).length, color: '#d97706' },
      { name: 'Failing (<50)', value: scores.filter(s => s > 0 && s < 50).length, color: '#dc2626' },
      { name: 'No Data', value: scores.filter(s => s === 0).length, color: '#94a3b8' }
    ];
  };

  const distributionData = calculateDistribution();

  // Radar Data for Assessment Categories (Example logic)
  const radarData = [
    { subject: 'Quizzes', A: 85, fullMark: 100 },
    { subject: 'Exams', A: 78, fullMark: 100 },
    { subject: 'Homework', A: 92, fullMark: 100 },
    { subject: 'Participation', A: 95, fullMark: 100 },
    { subject: 'Lab/Practical', A: 82, fullMark: 100 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Academic Analytics</h1>
          <p className="text-slate-500">Visual breakdown of class outcomes and progress.</p>
        </div>
        <select 
          className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-bold text-slate-700 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
        >
          {store.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Performance Distribution */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-600" /> Grade Distribution
          </h3>
          <div className="h-80 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 pr-8">
              {distributionData.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-slate-600">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Assessment Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <FileBarChart size={20} className="text-indigo-600" /> Skill Breakdown
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar
                  name="Class Average"
                  dataKey="A"
                  stroke="#4f46e5"
                  fill="#4f46e5"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <AlertCircle size={20} className="text-rose-500" /> Students Needing Attention
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classStudents.map(student => {
            const grades = store.grades.filter(g => g.studentId === student.id && g.classId === selectedClassId);
            const attendance = store.attendance.filter(a => a.studentId === student.id && a.classId === selectedClassId);
            const absentCount = attendance.filter(a => a.status === 'absent').length;
            
            let totalWeighted = 0, totalW = 0;
            grades.forEach(g => {
              totalWeighted += (g.score / g.maxScore) * g.weight;
              totalW += g.weight;
            });
            const avg = totalW > 0 ? (totalWeighted / totalW) * 100 : 0;

            if (avg < 50 || absentCount > 3) {
              return (
                <div key={student.id} className="p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-rose-500 font-bold border border-rose-100 shrink-0">
                    {student.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800 text-sm">{student.name}</h4>
                    <div className="mt-2 space-y-1">
                      {avg < 50 && (
                        <p className="text-xs text-rose-600 font-bold flex items-center gap-1">
                          Academic: Low Average ({avg.toFixed(1)}%)
                        </p>
                      )}
                      {absentCount > 3 && (
                        <p className="text-xs text-rose-600 font-bold flex items-center gap-1">
                          Attendance: {absentCount} total absences
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            }
            return null;
          }).filter(x => x !== null)}
          
          {classStudents.length > 0 && classStudents.every(s => {
            const grades = store.grades.filter(g => g.studentId === s.id && g.classId === selectedClassId);
            const attendance = store.attendance.filter(a => a.studentId === s.id && a.classId === selectedClassId);
            const absentCount = attendance.filter(a => a.status === 'absent').length;
            let totalWeighted = 0, totalW = 0;
            grades.forEach(g => {
              totalWeighted += (g.score / g.maxScore) * g.weight;
              totalW += g.weight;
            });
            const avg = totalW > 0 ? (totalWeighted / totalW) * 100 : 0;
            return !(avg < 50 || absentCount > 3);
          }) && (
            <div className="col-span-full py-10 text-center text-slate-400 font-medium">
              Excellent! No students flagged for critical attention in this class.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
