'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { User, Mail, Shield, Trash2, ArrowLeft, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/admin/users');
        setUsers(response.data || []);
      } catch (error) {
        console.error("Failed to fetch users", error);
        toast.error("Failed to load user directories.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDeleteUser = async (id, name, email) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}" (${email})? \nWARNING: If they are a recruiter, all their company profiles, job listings, and candidate applications will also be permanently deleted!`)) {
      return;
    }

    setDeletingId(id);
    try {
      await api.delete(`/admin/user/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success("User deleted successfully!");
    } catch (error) {
      console.error("Failed to delete user", error);
      toast.error(error.response?.data?.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };

  const getRoleBadge = (role) => {
    const baseClass = "px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border whitespace-nowrap uppercase tracking-wider font-bold";
    switch(role) {
      case 'ADMIN':
        return <span className={`${baseClass} bg-rose-500/10 text-rose-400 border-rose-500/25`}>Admin</span>;
      case 'RECRUITER':
        return <span className={`${baseClass} bg-purple-500/10 text-purple-400 border-purple-500/25`}>Recruiter</span>;
      case 'CANDIDATE':
        return <span className={`${baseClass} bg-indigo-500/10 text-indigo-400 border-indigo-500/25`}>Candidate</span>;
      default:
        return <span className={`${baseClass} bg-slate-500/10 text-slate-400 border-slate-500/25`}>{role}</span>;
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-6">
      <div className="flex items-center space-x-4">
        <Link href="/" className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-3xl font-black text-white uppercase tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-rose-500" />
          Users Directory
        </h1>
      </div>

      <p className="text-slate-400 text-sm font-medium">
        Monitor system users. Deleting a recruiter cascadingly removes their company configurations, job postings, and applicant history.
      </p>

      {users.length > 0 ? (
        <div className="bg-[#020617] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <ul className="divide-y divide-white/10">
            {users.map((u) => (
              <li key={u.id} className="px-6 py-6 hover:bg-white/5 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center">
                    <div className="flex-shrink-0 h-12 w-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-slate-400" />
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xl font-bold text-white">
                          {u.name || 'Anonymous User'}
                        </h3>
                        {getRoleBadge(u.role)}
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 text-sm font-semibold text-slate-400 mt-2">
                        <span className="flex items-center">
                          <Mail className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
                          {u.email}
                        </span>
                        {u.mobile && (
                          <span className="flex items-center">
                            <Phone className="flex-shrink-0 mr-1.5 h-4 w-4 text-emerald-400" />
                            {u.mobile}
                          </span>
                        )}
                        {u.location && (
                          <span className="flex items-center">
                            <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4 text-rose-400" />
                            {u.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name, u.email)}
                        disabled={deletingId === u.id}
                        className="inline-flex justify-center items-center py-2.5 px-4 rounded-xl text-xs font-bold text-rose-400 border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1.5" />
                        {deletingId === u.id ? 'Deleting...' : 'Delete User'}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="text-center py-16 bg-[#020617] border border-dashed border-white/10 rounded-xl">
          <User className="mx-auto h-12 w-12 text-slate-500 mb-4" />
          <h3 className="text-lg font-bold text-white uppercase">No users found</h3>
          <p className="mt-1 text-slate-400 font-medium">No candidate or recruiter users are registered yet.</p>
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <AdminUsers />
    </ProtectedRoute>
  );
}
