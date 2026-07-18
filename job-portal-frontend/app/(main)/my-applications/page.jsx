'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import Link from 'next/link';
import { Briefcase, Clock } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import toast from 'react-hot-toast';

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleViewResume = async (applicationId) => {
    try {
      const response = await api.get(`/candidate/resume/${applicationId}`, {
        responseType: 'blob'
      });
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL);
    } catch (error) {
      console.error("Failed to fetch application resume", error);
      toast.error("Failed to load resume for this application");
    }
  };

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/candidate/applications');
        if (response.data && response.data.content) {
            setApplications(response.data.content);
        } else {
            setApplications(response.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch applications", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
      const baseClass = "px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border whitespace-nowrap";
      switch(status) {
          case 'APPLIED': 
              return <span className={`${baseClass} bg-blue-500/10 text-blue-400 border-blue-500/25`}>APPLIED</span>;
          case 'REVIEWING': 
              return <span className={`${baseClass} bg-yellow-500/10 text-yellow-400 border-yellow-500/25`}>REVIEWING</span>;
          case 'INTERVIEWING': 
              return <span className={`${baseClass} bg-purple-500/10 text-purple-400 border-purple-500/25`}>INTERVIEWING</span>;
          case 'OFFERED': 
              return <span className={`${baseClass} bg-green-500/10 text-green-400 border-green-500/25`}>OFFERED</span>;
          case 'REJECTED': 
              return <span className={`${baseClass} bg-red-500/10 text-red-400 border-red-500/25`}>REJECTED</span>;
          default: 
              return <span className={`${baseClass} bg-slate-500/10 text-slate-400 border-slate-500/25`}>{status}</span>;
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black text-white uppercase tracking-tight">My Applications</h1>

      {applications.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
            {applications.map((app) => (
              <div key={app.id} className="glass-card hover:bg-white/10 border border-white/10 shadow-lg rounded-xl p-6 relative transition-all duration-300">
                 <div className="flex justify-between items-start mb-4">
                     <div className="flex-1 min-w-0 pr-4">
                        <h3 className="text-xl font-bold text-white truncate">
                            {app.job?.title || 'Unknown Job'}
                        </h3>
                         <div className="flex items-center text-sm font-semibold text-slate-400 mt-1">
                             <Briefcase className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
                             {app.job?.companyName || 'Unknown Company'}
                        </div>
                     </div>
                     <div className="flex-shrink-0">
                       {getStatusBadge(app.status)}
                     </div>
                 </div>

                 <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                       <p className="flex items-center text-xs text-slate-400 font-semibold">
                         <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-indigo-400" />
                         Applied on {new Date(app.appliedAt).toLocaleDateString()}
                       </p>
                       
                       <div className="flex items-center gap-2">
                         {app.resumeUrl && (
                           <button
                             onClick={() => handleViewResume(app.id)}
                             className="inline-flex items-center px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/30 rounded-xl text-xs font-semibold text-indigo-400 uppercase transition active:scale-[0.98]"
                           >
                             View Resume
                           </button>
                         )}
                         {app.job?.id && (
                                <Link href={`/jobs/${app.job.id}`} className="inline-flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl text-xs font-semibold text-white uppercase transition active:scale-[0.98]">
                                    View Job
                                </Link>
                            )}
                       </div>
                 </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#020617] border border-dashed border-white/10 rounded-xl">
          <Briefcase className="mx-auto h-12 w-12 text-slate-500 mb-4" />
          <h3 className="text-lg font-bold text-white">No applications yet</h3>
          <p className="mt-1 text-slate-400">Start applying for jobs to see them here.</p>
          <div className="mt-8">
            <Link
              href="/jobs"
              className="inline-flex items-center px-6 py-3 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-sm font-semibold text-white rounded-xl transition-all"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyApplicationsPage() {
  return (
    <ProtectedRoute allowedRoles={['CANDIDATE']}>
      <MyApplications />
    </ProtectedRoute>
  );
}
