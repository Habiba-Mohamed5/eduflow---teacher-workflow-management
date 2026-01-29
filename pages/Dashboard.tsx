
import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, CalendarCheck, TrendingUp, Bell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { getStore } from '../store';

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; color: string; trend?: string }> = ({ label, value, icon, color, trend }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {trend && (
        <p className="text-xs font-medium text-emerald-600 mt-2 flex items-center gap-1">
          <TrendingUp size={12} /> {trend}
        </p>
      )}
    </div>
    <div className={`p-3 rounded-xl ${color} text-white`}>
      {icon}
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const [data, setData] = useState(getStore());

  useEffect(() => {
    setData(getStore());
  }, []);

  const performanceData = [
    { name: 'Week 1', avg: 72 },
    { name: 'Week 2', avg: 78 },
    { name: 'Week 3', avg: 75 },
    { name: 'Week 4', avg: 84 },
    { name: 'Week 5', avg: 82 },
    { name: 'Week 6', avg: 89 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, Professor</h1>
          <p className="text-slate-500">Here's an overview of your classes and students today.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm font-medium text-slate-600 flex items-center gap-2">
          <CalendarCheck size={18} className="text-indigo-600" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Students" 
          value={data.students.length} 
          icon={<Users size={24} />} 
          color="bg-blue-600" 
          trend="+3 this month"
        />
        <StatCard 
          label="Active Classes" 
          value={data.classes.length} 
          icon={<BookOpen size={24} />} 
          color="bg-indigo-600" 
        />
        <StatCard 
          label="Avg Attendance" 
          value="94%" 
          icon={<CalendarCheck size={24} />} 
          color="bg-emerald-600" 
          trend="+2% vs last week"
        />
        <StatCard 
          label="Finals Passing Rate" 
          value="88%" 
          icon={<GraduationCap size={24} />} 
          color="bg-orange-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Class Performance Trend</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="avg" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorAvg)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Recent Attendance</h3>
              <button className="text-indigo-600 text-sm font-semibold hover:underline">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Class</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.students.slice(0, 4).map(student => (
                    <tr key={student.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium text-slate-700">{student.name}</td>
                      <td className="px-6 py-4 text-slate-500">
                        {data.classes.find(c => c.id === student.classId)?.name}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">Present</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Upcoming Deadlines</h3>
            <div className="space-y-4">
              {[
                { title: 'Math Quiz - Grade 10', date: 'Tomorrow, 10:00 AM', type: 'Quiz' },
                { title: 'Physics Lab Report', date: 'Oct 24, 2023', type: 'Assignment' },
                { title: 'Parent Meeting', date: 'Oct 26, 2023', type: 'Meeting' },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="w-2 h-auto bg-indigo-500 rounded-full"></div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-2">Teacher Pro Tip</h3>
            <p className="text-indigo-100 text-sm leading-relaxed mb-4">
              Regularly backup your attendance records. You can now export monthly performance reports directly to PDF.
            </p>
            <button className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-indigo-50 transition-colors">
              Learn How
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

// Re-defining icons used in child components but originally imported in App or omitted
const BookOpen = ({ size, className }: { size: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);
