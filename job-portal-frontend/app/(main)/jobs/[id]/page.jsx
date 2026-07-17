'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { MapPin, DollarSign, Briefcase, Building, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function JobDetails({ params }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await api.get('/jobs?size=1000');
        const foundJob = response.data.content.find(j => j.id.toString() === id);
        
        if (foundJob) {
            setJob(foundJob);
        } else {
            toast.error("Job not found");
        }
        
      } catch (error) {
        console.error("Failed to fetch job details", error);
      } finally {
        setLoading(false);
      }
    };

    const checkApplicationStatus = async () => {
        if (user && user.role === 'CANDIDATE') {
            try {
                const response = await api.get('/candidate/applications');
                const myApps = response.data.content || response.data || [];
                
                const alreadyApplied = myApps.some(app => app.job && app.job.id.toString() === id.toString());
                
                if (alreadyApplied) {
                    setHasApplied(true);
                }
            } catch (error) {
                console.error("Failed to check application status", error);
            }
        }
    };

    fetchJobDetails();
    checkApplicationStatus();
  }, [id, user]);

  const handleApply = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (user.role !== 'CANDIDATE') {
      toast.error("Only candidates can apply for jobs.");
      return;
    }

    if (!selectedFile) {
      toast.error("Please select a resume PDF file first.");
      return;
    }

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      await api.post(`/candidate/apply/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success("Applied successfully!");
      setHasApplied(true);
      setSelectedFile(null);
    } catch (error) {
         console.error("Apply failed", error);
         const errorMsg = error.response?.data?.message || "Application failed";
         toast.error(errorMsg);
    } finally {
         setApplying(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div></div>;
  if (!job) return <div className="text-center p-20 text-slate-400">Job not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-[#020617] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-8 md:px-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">{job.title}</h1>
                    <div className="mt-2 flex items-center text-lg text-slate-300 font-bold">
                        <Building className="mr-2 h-5 w-5 text-[var(--color-accent-indigo-light)]" />
                        {job.companyName}
                    </div>
                </div>
                {user?.role === 'CANDIDATE' && (
                  <div className="mt-6 md:mt-0 flex flex-col items-stretch md:items-end w-full md:w-auto">
                    {hasApplied ? (
                      <button
                          disabled
                          className="flex items-center justify-center px-8 py-3 rounded-xl text-base font-bold text-white bg-green-600/50 cursor-not-allowed uppercase"
                      >
                          Applied
                      </button>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col">
                          <label className="text-xs font-bold text-slate-400 uppercase mb-1">Select Resume (PDF)</label>
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={e => setSelectedFile(e.target.files[0])}
                            className="text-xs text-slate-400 block w-full
                              file:mr-3 file:py-2 file:px-3
                              file:rounded-xl file:border-0
                              file:text-xs file:font-bold
                              file:bg-slate-900 file:text-slate-300
                              hover:file:bg-slate-800"
                          />
                        </div>
                        <button
                            onClick={handleApply}
                            disabled={applying || !selectedFile}
                            className="flex items-center justify-center px-8 py-3 rounded-xl text-base font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] disabled:opacity-50"
                        >
                            {applying ? 'Applying...' : 'Apply Now'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-y-8">
                 <div className="flex items-center text-white p-4 border border-white/5 rounded-xl bg-slate-900/40">
                    <MapPin className="mr-4 h-6 w-6 text-[var(--color-accent-indigo-light)]" />
                    <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase">Location</span>
                        <span className="font-bold text-lg">{job.location}</span>
                    </div>
                </div>
                 <div className="flex items-center text-white p-4 border border-white/5 rounded-xl bg-slate-900/40">
                    <DollarSign className="mr-4 h-6 w-6 text-green-400" />
                    <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase">Salary</span>
                        <span className="font-bold text-lg">{job.salary ? `$${job.salary.toLocaleString()}` : 'Not specified'}</span>
                    </div>
                </div>
                 <div className="flex items-center text-white p-4 border border-white/5 rounded-xl bg-slate-900/40">
                    <Briefcase className="mr-4 h-6 w-6 text-purple-400" />
                    <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase">Job Type</span>
                         <span className="font-bold text-lg">{job.jobType}</span>
                    </div>
                </div>
                 <div className="flex items-center text-white p-4 border border-white/5 rounded-xl bg-slate-900/40">
                    <Clock className="mr-4 h-6 w-6 text-orange-400" />
                    <div>
                        <span className="block text-xs font-bold text-slate-400 uppercase">Posted On</span>
                        <span className="font-bold text-lg">{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            <div className="my-10 border-t border-white/10"></div>

            {job.requiredSkills && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wider">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.split(',').map((skill, index) => (
                    <span key={index} className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-[var(--color-accent-indigo-light)] border border-indigo-500/20 text-xs font-bold uppercase tracking-wider">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
                <h3 className="text-2xl font-black text-white mb-6 uppercase">Job Description</h3>
                <div className="prose prose-invert prose-lg text-slate-300 max-w-none whitespace-pre-line leading-relaxed font-medium">
                    {job.description}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
