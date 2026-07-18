'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import Link from 'next/link';
import { Briefcase, MapPin, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '@/components/ConfirmationModal';
import ProtectedRoute from '@/components/ProtectedRoute';

function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const response = await api.get('/recruiter/jobs');
      if (response.data && response.data.content) {
          setJobs(response.data.content);
      }
    } catch (error) {
      console.error("Failed to fetch my jobs", error);
      toast.error("Failed to load your jobs");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (job) => {
      setJobToDelete(job);
      setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
      if (!jobToDelete) return;

      setIsDeleting(true);
      try {
          await api.delete(`/recruiter/jobs/${jobToDelete.id}`);
          setJobs(jobs.filter(j => j.id !== jobToDelete.id));
          toast.success("Job deleted successfully");
      } catch (error) {
          console.error("Failed to delete job", error);
          toast.error("Failed to delete job");
      } finally {
          setIsDeleting(false);
          setModalOpen(false);
          setJobToDelete(null);
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-white uppercase tracking-tight">My Posted Jobs</h1>
        <Link
          href="/recruiter/create-job"
          className="inline-flex items-center px-4 py-2 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-sm font-bold text-white rounded-xl transition-all active:scale-[0.98]"
        >
          Post New Job
        </Link>
      </div>

      {jobs.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {jobs.map((job) => (
              <div key={job.id} className="glass-card hover:bg-white/10 border border-white/10 shadow-lg rounded-xl p-6 relative flex flex-col transition-all duration-300">
                 <div className="flex justify-between items-start mb-4">
                     <div className="flex-1 min-w-0 pr-4">
                        <h3 className="text-xl font-bold text-white truncate">
                           {job.title}
                        </h3>
                        <div className="flex items-center text-sm font-semibold text-slate-400 mt-1">
                             <Briefcase className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
                             {job.companyName}
                        </div>
                     </div>
                     <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20 whitespace-nowrap">
                        {job.jobType}
                     </span>
                 </div>

                 <div className="space-y-2 mb-6">
                    <p className="flex items-center text-sm text-slate-300 font-medium">
                        <MapPin className="flex-shrink-0 mr-2 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
                        {job.location}
                    </p>
                     <p className="flex items-center text-sm text-slate-300 font-medium">
                        <Calendar className="flex-shrink-0 mr-2 h-4 w-4 text-slate-400" />
                        Posted on {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                 </div>

                 <div className="flex justify-between items-center mt-auto border-t border-white/10 pt-4">
                      {/* Application Count */}
                      {job.applicationCount > 0 ? (
                          <Link href={`/recruiter/job/${job.id}/applications`} className="flex items-center text-xs font-bold text-white hover:text-[var(--color-accent-indigo-light)] transition-colors">
                              <span className="bg-[var(--color-accent-indigo)] text-white py-0.5 px-2.5 rounded-full text-xs font-bold mr-2 border border-white/10">
                                {job.applicationCount}
                              </span>
                              APPLICANTS
                          </Link>
                      ) : (
                          <span className="text-xs font-bold text-slate-500">NO APPLICANTS</span>
                      )}

                      <div className="flex space-x-3">
                           <Link href={`/jobs/${job.id}`} className="text-slate-400 hover:text-white font-bold text-sm uppercase">View</Link>
                           <button
                            onClick={() => openDeleteModal(job)}
                            className="text-red-400 hover:text-red-300 font-bold text-sm uppercase transition-colors"
                            title="Delete Job"
                          >
                             DELETE
                          </button>
                      </div>
                 </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#020617] border border-dashed border-white/10 rounded-xl">
          <Briefcase className="mx-auto h-12 w-12 text-slate-500 mb-4" />
          <h3 className="text-lg font-bold text-white">No jobs posted</h3>
          <p className="mt-1 text-slate-400">Get started by creating a new job posting.</p>
          <div className="mt-8">
            <Link
              href="/recruiter/create-job"
              className="inline-flex items-center px-6 py-3 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-sm font-semibold text-white rounded-xl transition-all"
            >
              POST A JOB
            </Link>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title="Delete Job"
        message={`Are you sure you want to delete "${jobToDelete?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}

export default function MyJobsPage() {
  return (
    <ProtectedRoute allowedRoles={['RECRUITER']}>
      <MyJobs />
    </ProtectedRoute>
  );
}
