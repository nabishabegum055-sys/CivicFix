import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { User } from '../types';
import { Sidebar } from '../components/Sidebar';
import { useToast } from '../context/ToastContext';
import { Users, ShieldAlert, Award, UserCheck, Search, Shield } from 'lucide-react';

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const toast = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers();
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error('Failed to load users directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await adminApi.updateUserRole(userId, { role: newRole });
      toast.success(`User role updated to ${newRole}.`);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user role.');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                User Management Directory
              </h1>
              <p className="text-xs text-slate-500">
                Manage citizen accounts, field officer assignments, and municipal administrator roles.
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by user name, email, or role..."
              className="flex-1 bg-transparent text-xs font-semibold text-slate-900 focus:outline-none"
            />
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Email & Phone</th>
                    <th className="p-4">Current Role</th>
                    <th className="p-4">Karma / Department</th>
                    <th className="p-4 text-right">Role Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 font-semibold">
                        Loading directory...
                      </td>
                    </tr>
                  ) : filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                            alt={u.name}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-200 bg-slate-50"
                          />
                          <div>
                            <div className="font-bold text-xs text-slate-900">{u.name}</div>
                            <div className="text-[10px] text-slate-400 capitalize">{u.role}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="text-xs text-slate-800 font-medium">{u.email}</div>
                        <div className="text-[11px] text-slate-400">{u.phone || 'No phone'}</div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : u.role === 'officer'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="p-4">
                        {u.role === 'officer' ? (
                          <div className="text-xs font-semibold text-slate-700">
                            {u.department || 'Road Maintenance'}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                            <Award className="w-3.5 h-3.5" />
                            <span>{u.points || 0} pts</span>
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-none"
                        >
                          <option value="citizen">Citizen</option>
                          <option value="officer">Officer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
