import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, DollarSign, Briefcase, Calendar, Building, Clock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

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
                // Backend is fixed, so response.data.content should be an array
                const myApps = response.data.content || response.data || [];
                
                // Check if any application matches current job ID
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
      navigate('/login', { state: { from: location } });
      return;
    }

    if (user.role !== 'CANDIDATE') {
      toast.error("Only candidates can apply for jobs.");
      return;
    }

    setApplying(true);
    try {
      await api.post(`/candidate/apply/${id}`);
      toast.success("Applied successfully!");
      setHasApplied(true);
        
    } catch (error) {
         toast.error("Application failed");
    } finally {
        setApplying(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (!job) return <div className="text-center p-20">Job not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-[var(--bg-secondary)] shadow-[8px_8px_0px_0px_var(--text-primary)] border-2 border-[var(--text-primary)] rounded-lg overflow-hidden">
        <div className="px-6 py-8 md:px-10">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight">{job.title}</h1>
                    <div className="mt-2 flex items-center text-lg text-[var(--text-secondary)] font-bold">
                        <Building className="mr-2 h-5 w-5 text-[var(--accent-primary)]" />
                        {job.companyName}
                    </div>
                </div>
                {user?.role === 'CANDIDATE' && (
                    <button
                        onClick={handleApply}
                        disabled={applying || hasApplied}
                        className={`mt-6 md:mt-0 flex items-center justify-center px-8 py-3 border-2 border-[var(--text-primary)] text-base font-bold rounded-md text-white shadow-[4px_4px_0px_0px_var(--text-primary)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none ${hasApplied ? 'bg-green-600 cursor-default hover:translate-x-0 hover:translate-y-0 hover:shadow-[4px_4px_0px_0px_var(--text-primary)]' : 'bg-[var(--accent-primary)] active:bg-[var(--accent-secondary)]'}`}
                    >
                        {applying ? 'Applying...' : hasApplied ? 'Applied' : 'Apply Now'}
                    </button>
                )}
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-y-8">
                 <div className="flex items-center text-[var(--text-primary)] p-4 border-2 border-[var(--glass-border)] rounded-md bg-[var(--bg-primary)]">
                    <MapPin className="mr-4 h-6 w-6 text-[var(--accent-primary)]" />
                    <div>
                        <span className="block text-xs font-bold text-[var(--text-secondary)] uppercase">Location</span>
                        <span className="font-bold text-lg">{job.location}</span>
                    </div>
                </div>
                 <div className="flex items-center text-[var(--text-primary)] p-4 border-2 border-[var(--glass-border)] rounded-md bg-[var(--bg-primary)]">
                    <DollarSign className="mr-4 h-6 w-6 text-green-500" />
                    <div>
                        <span className="block text-xs font-bold text-[var(--text-secondary)] uppercase">Salary</span>
                        <span className="font-bold text-lg">{job.salary ? `$${job.salary.toLocaleString()}` : 'Not specified'}</span>
                    </div>
                </div>
                 <div className="flex items-center text-[var(--text-primary)] p-4 border-2 border-[var(--glass-border)] rounded-md bg-[var(--bg-primary)]">
                    <Briefcase className="mr-4 h-6 w-6 text-purple-500" />
                    <div>
                        <span className="block text-xs font-bold text-[var(--text-secondary)] uppercase">Job Type</span>
                         <span className="font-bold text-lg">{job.jobType}</span>
                    </div>
                </div>
                 <div className="flex items-center text-[var(--text-primary)] p-4 border-2 border-[var(--glass-border)] rounded-md bg-[var(--bg-primary)]">
                    <Clock className="mr-4 h-6 w-6 text-orange-500" />
                    <div>
                        <span className="block text-xs font-bold text-[var(--text-secondary)] uppercase">Posted On</span>
                        <span className="font-bold text-lg">{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            <div className="my-10 border-t-2 border-dashed border-[var(--text-secondary)] opacity-50"></div>

            <div>
                <h3 className="text-2xl font-black text-[var(--text-primary)] mb-6 uppercase">Job Description</h3>
                <div className="prose prose-invert prose-lg text-[var(--text-secondary)] max-w-none whitespace-pre-line leading-relaxed font-medium">
                    {job.description}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
