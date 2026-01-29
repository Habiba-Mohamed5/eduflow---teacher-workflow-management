
import React, { useState } from 'react';
/* Added Users to the imports */
import { Plus, Search, MoreVertical, Trash2, Edit2, Users } from 'lucide-react';
import { getStore, saveStore } from '../store';
import { Class } from '../types';

const ClassesPage: React.FC = () => {
  const [store, setStore] = useState(getStore());
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<Class>>({
    name: '',
    subject: '',
    room: ''
  });

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.subject) return;

    const newClass: Class = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      subject: formData.subject,
      room: formData.room || 'TBD',
      studentCount: 0
    };

    const updated = { ...store, classes: [...store.classes, newClass] };
    saveStore(updated);
    setStore(updated);
    setShowModal(false);
    setFormData({ name: '', subject: '', room: '' });
  };

  const deleteClass = (id: string) => {
    if (confirm('Are you sure you want to delete this class? This will also remove related attendance and grades.')) {
      const updated = {
        ...store,
        classes: store.classes.filter(c => c.id !== id),
        students: store.students.filter(s => s.classId !== id)
      };
      saveStore(updated);
      setStore(updated);
    }
  };

  const filteredClasses = store.classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Classes</h1>
          <p className="text-slate-500">Manage your groups and learning environments.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
        >
          <Plus size={20} />
          Add New Class
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3 mb-8">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search classes or subjects..." 
          className="flex-1 border-none focus:ring-0 text-slate-700 bg-transparent"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map((cls) => (
          <div key={cls.id} className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-indigo-100 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => deleteClass(cls.id)}
                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-4 font-bold text-lg">
              {cls.name.charAt(0)}
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">{cls.name}</h3>
            <p className="text-slate-500 text-sm mb-4">{cls.subject}</p>
            
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-indigo-400" />
                <span>{store.students.filter(s => s.classId === cls.id).length} Students</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{cls.room}</span>
              </div>
            </div>
          </div>
        ))}
        
        {filteredClasses.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="inline-block p-6 rounded-full bg-slate-50 text-slate-300 mb-4">
              <BookOpen size={48} />
            </div>
            <h3 className="text-lg font-bold text-slate-400">No classes found</h3>
            <p className="text-slate-500">Add your first class to get started.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Create New Class</h2>
            <form onSubmit={handleAddClass} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Class Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Grade 10-A"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Subject</label>
                <input 
                  type="text" 
                  placeholder="e.g. Mathematics"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Room (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Room 204"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.room}
                  onChange={e => setFormData({ ...formData, room: e.target.value })}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                >
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassesPage;

const BookOpen = ({ size, className }: { size: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);