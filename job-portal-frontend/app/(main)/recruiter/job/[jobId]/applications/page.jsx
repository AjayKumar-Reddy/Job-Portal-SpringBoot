'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { User, Mail, Calendar, ArrowLeft, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';

function JobApplications({ jobId }) {
  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState(''); 
  const [loading, setLoading] = useState(true);

  const handleViewResume = async (applicationId, candidateName) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Session expired. Please log out and log in again.");
      return;
    }

    try {
      const response = await api.get(`/recruiter/applications/${applicationId}/resume`, {
        responseType: 'blob'
      });
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL);
    } catch (error) {
      console.error("Failed to fetch candidate resume", error);
      toast.error(`Failed to load resume for ${candidateName}`);
    }
  };

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get(`/recruiter/jobs/${jobId}/applications`);
        if (response.data && response.data.content) {
            setApplications(response.data.content);
        } else if (Array.isArray(response.data)) {
            setApplications(response.data);
        }
        
        try {
            const jobRes = await api.get(`/jobs?size=1000`);
            const jobDetails = jobRes.data.content.find(j => j.id.toString() === jobId.toString());
            if (jobDetails) {
              setJobTitle(jobDetails.title);
            }
        } catch (e) {
            console.error("Failed to load job title", e);
        }

      } catch (error) {
        console.error("Failed to fetch applications", error);
        toast.error("Failed to load applications");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [jobId]);

  const handleStatusChange = async (applicationId, newStatus) => {
      try {
          await api.put(`/recruiter/applications/${applicationId}/status`, null, {
              params: { status: newStatus }
          });
          
          setApplications(prev => prev.map(app => 
              app.id === applicationId ? { ...app, status: newStatus } : app
          ));
          toast.success(`Status updated to ${newStatus}`);
      } catch (error) {
          console.error("Failed to update status", error);
          toast.error("Failed to update status");
      }
  };

  const getStatusBadge = (status) => {
      const baseClass = "px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border whitespace-nowrap uppercase";
      switch(status) {
          case 'APPLIED': 
              return <span className={`${baseClass} bg-blue-500/10 text-blue-400 border-blue-500/25`}>APPLIED</span>;
          case 'SHORTLISTED': 
              return <span className={`${baseClass} bg-yellow-500/10 text-yellow-400 border-yellow-500/25`}>SHORTLISTED</span>;
          case 'REJECTED': 
              return <span className={`${baseClass} bg-red-500/10 text-red-400 border-red-500/25`}>REJECTED</span>;
          default: 
              return <span className={`${baseClass} bg-slate-500/10 text-slate-400 border-slate-500/25`}>{status}</span>;
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;

  return (
    <div className="space-y-6">
       <div className="flex items-center space-x-4">
        <Link href="/recruiter/jobs" className="text-slate-400 hover:text-white">
            <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-3xl font-black text-white uppercase tracking-tight">
            Applications {jobTitle && `for "${jobTitle}"`}
        </h1>
      </div>

      {applications.length > 0 ? (
        <div className="bg-[#020617] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <ul className="divide-y divide-white/10">
            {applications.map((app) => (
              <li key={app.id} className="px-6 py-6 hover:bg-white/5 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-12 w-12 bg-indigo-500/10 border border-indigo-500/25 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-[var(--color-accent-indigo-light)]" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-xl font-bold text-white">
                        {app.candidate ? app.candidate.name : 'Unknown Candidate'}
                      </h3>
                      <div className="flex items-center text-sm font-semibold text-slate-400 mt-1">
                        <Mail className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
                        {app.candidate ? app.candidate.email : 'No email'}
                      </div>
                      {app.resumeUrl && (
                        <button
                          onClick={() => handleViewResume(app.id, app.candidate ? app.candidate.name : 'Candidate')}
                          className="mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 uppercase transition-all bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-1 rounded-lg active:scale-95"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                      <div className="flex items-center gap-3">
                         {getStatusBadge(app.status)}
                         
                         <div className="relative">
                           <select 
                               className="appearance-none bg-slate-900 border border-white/10 text-white text-sm font-semibold py-2 pl-3 pr-8 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] focus:outline-none transition-all cursor-pointer uppercase"
                               value={app.status}
                               onChange={(e) => handleStatusChange(app.id, e.target.value)}
                           >
                               <option value="APPLIED">APPLIED</option>
                               <option value="SHORTLISTED">SHORTLISTED</option>
                               <option value="REJECTED">REJECTED</option>
                           </select>
                           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                               <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                           </div>
                         </div>
                      </div>

                      <p className="flex items-center text-xs text-slate-400 font-semibold uppercase mt-1">
                        <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-indigo-400" />
                        Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="text-center py-16 bg-[#020617] border border-dashed border-white/10 rounded-xl">
          <User className="mx-auto h-12 w-12 text-slate-500 mb-4" />
          <h3 className="text-lg font-bold text-white uppercase">No applications yet</h3>
          <p className="mt-1 text-slate-400 font-medium">Wait for candidates to apply to this job.</p>
        </div>
      )}
    </div>
  );
}

export default function JobApplicationsPage({ params }) {
  const unwrappedParams = use(params);
  const jobId = unwrappedParams.jobId;
  return (
    <ProtectedRoute allowedRoles={['RECRUITER']}>
      <JobApplications jobId={jobId} />
    </ProtectedRoute>
  );
}
