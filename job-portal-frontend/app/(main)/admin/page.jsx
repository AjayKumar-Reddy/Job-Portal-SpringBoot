'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { Trash2, Building, Briefcase } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '@/components/ConfirmationModal';
import ProtectedRoute from '@/components/ProtectedRoute';

function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('companies');
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteType, setDeleteType] = useState(null); // 'company' or 'job'
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        api.get('/admin/companies'),
        api.get('/jobs?size=1000') 
      ]);

      setCompanies(companiesRes.data || []);
      setJobs(jobsRes.data.content || []);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (type, item) => {
      setDeleteType(type);
      setItemToDelete(item);
      setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    
    setIsDeleting(true);
    try {
        if (deleteType === 'company') {
            await api.delete(`/admin/company/${itemToDelete.id}`);
            setCompanies(companies.filter(c => c.id !== itemToDelete.id));
            toast.success("Company deleted successfully");
            fetchData();
        } else if (deleteType === 'job') {
            await api.delete(`/admin/job/${itemToDelete.id}`);
            setJobs(jobs.filter(j => j.id !== itemToDelete.id));
            toast.success("Job deleted successfully");
        }
    } catch (error) {
        toast.error(`Failed to delete ${deleteType}`);
        console.error(error);
    } finally {
        setIsDeleting(false);
        setModalOpen(false);
        setItemToDelete(null);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-black text-white uppercase tracking-tight">Admin Dashboard</h1>
        <Link
          href="/admin/users"
          className="inline-flex justify-center items-center py-2.5 px-5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all active:scale-[0.98] shadow-lg shadow-rose-900/20"
        >
          Users Directory
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-white/10 mb-6">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('companies')}
            className={`${
              activeTab === 'companies'
                ? 'border-[var(--color-accent-indigo-light)] text-white'
                : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
            } whitespace-nowrap py-4 px-1 border-b-2 font-black uppercase text-sm flex items-center transition-colors`}
          >
            <Building className="mr-2 h-5 w-5" />
            Companies
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`${
              activeTab === 'jobs'
                ? 'border-[var(--color-accent-indigo-light)] text-white'
                : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
            } whitespace-nowrap py-4 px-1 border-b-2 font-black uppercase text-sm flex items-center transition-colors`}
          >
            <Briefcase className="mr-2 h-5 w-5" />
            Jobs
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="bg-[#020617] border border-white/10 shadow-2xl rounded-2xl overflow-hidden">
        <ul className="divide-y divide-white/10">
          {activeTab === 'companies' ? (
            companies.length > 0 ? (
              companies.map((company) => (
                <li key={company.id} className="px-6 py-4 hover:bg-white/5 transition-colors flex justify-between items-center group">
                  <div>
                    <h3 className="text-xl font-bold text-white uppercase">{company.name}</h3>
                    <p className="text-sm font-semibold text-slate-400 flex items-center mt-1">
                        <Building className="h-4 w-4 mr-1 text-[var(--color-accent-indigo-light)]" />
                        {company.location}
                    </p>
                  </div>
                  <button
                    onClick={() => openDeleteModal('company', company)}
                    className="p-2 text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
                    title="Delete Company"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              ))
            ) : (
                <li className="px-6 py-8 text-center text-slate-500 font-bold italic">No companies found.</li>
            )
          ) : (
            jobs.length > 0 ? (
              jobs.map((job) => (
                <li key={job.id} className="px-6 py-4 hover:bg-white/5 transition-colors flex justify-between items-center group">
                  <div>
                    <h3 className="text-xl font-bold text-white uppercase">{job.title}</h3>
                    <p className="text-sm font-semibold text-slate-400 flex items-center mt-1">
                        <Briefcase className="h-4 w-4 mr-1 text-[var(--color-accent-indigo-light)]" />
                        {job.companyName} • {job.location}
                    </p>
                  </div>
                  <button
                    onClick={() => openDeleteModal('job', job)}
                    className="p-2 text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all"
                    title="Delete Job"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              ))
            ) : (
                <li className="px-6 py-8 text-center text-slate-500 font-bold italic">No jobs found.</li>
            )
          )}
        </ul>
      </div>

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title={`Delete ${deleteType === 'company' ? 'Company' : 'Job'}`}
        message={
            deleteType === 'company' 
            ? `Are you sure you want to delete "${itemToDelete?.name}"? This will also delete all jobs associated with this company. This action cannot be undone.`
            : `Are you sure you want to delete "${itemToDelete?.title}"? This action cannot be undone.`
        }
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <AdminDashboard />
    </ProtectedRoute>
  );
}
