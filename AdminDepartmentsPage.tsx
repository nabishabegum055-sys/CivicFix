import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { Department } from '../types';
import { Sidebar } from '../components/Sidebar';
import { useToast } from '../context/ToastContext';
import { Building2, PlusCircle, Phone, Mail, UserCheck, ShieldAlert } from 'lucide-react';

export function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [headOfficer, setHeadOfficer] = useState('');
  const toast = useToast();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getDepartments();
      setDepartments(res.data.departments || []);
    } catch (err) {
      toast.error('Failed to load departments.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;

    try {
      await adminApi.createDepartment({
        name,
        code,
        contactEmail,
        phone,
        headOfficer,
        categories: [name.split(' ')[0]],
      });
      toast.success('New department created successfully.');
      setShowAddModal(false);
      setName('');
      setCode('');
      setContactEmail('');
      setPhone('');
      setHeadOfficer('');
      fetchDepartments();
    } catch (err) {
      toast.error('Failed to create department.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Municipal Departments
              </h1>
              <p className="text-xs text-slate-500">
                Service divisions responsible for task dispatch, field operations, and resolution SLAs.
              </p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Department</span>
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full py-12 flex justify-center">
                <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              departments.map((dept) => (
                <div
                  key={dept._id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-4 hover:border-purple-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {dept.code}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 leading-snug">{dept.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {dept.description || 'Handles municipal maintenance and repair work orders.'}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5 text-[11px]">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Lead:</span>
                      </span>
                      <span className="font-bold text-slate-800">{dept.headOfficer}</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1.5 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>Contact:</span>
                      </span>
                      <span className="text-[11px] text-slate-700 font-medium truncate max-w-[140px]">
                        {dept.contactEmail}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Active Work Orders:</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        {dept.activeIssuesCount || 2} Open
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <h3 className="font-extrabold text-base text-slate-900">Add New Department</h3>

            <form onSubmit={handleCreateDepartment} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bridge & Flyover Engineering"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. DEPT-BFE"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="dept@civicfix.org"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Division Head</label>
                <input
                  type="text"
                  value={headOfficer}
                  onChange={(e) => setHeadOfficer(e.target.value)}
                  placeholder="e.g. John Doe, P.E."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
