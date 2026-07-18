'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import { Briefcase, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';

function CreateJob() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    jobType: 'FULL_TIME',
    companyId: '',
    requiredSkills: ''
  });
  
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
      const fetchCompanies = async () => {
          try {
              const response = await api.get('/recruiter/companies');
              setCompanies(response.data);
              if (response.data.length > 0) {
                  setFormData(prev => ({ ...prev, companyId: response.data[0].id }));
              }
          } catch (error) {
              console.error("Failed to fetch companies", error);
              toast.error("Please create a company profile first.");
          } finally {
              setLoadingCompanies(false);
          }
      };
      fetchCompanies();
  }, []); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        const data = {
            ...formData,
            salary: parseFloat(formData.salary)
        };
        await api.post('/recruiter/job', data);
        toast.success("Job posted successfully!");
        router.push('/recruiter/jobs');
    } catch (error) {
        console.error(error);
        toast.error("Failed to post job");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-[#020617] border border-white/10 shadow-2xl rounded-2xl p-8">
        <h1 className="text-3xl font-black text-white mb-6 uppercase">Post a New Job</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Job Title</label>
            <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Briefcase className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                  placeholder="e.g. Senior Software Engineer"
                />
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Company</label>
             <div className="mt-1">
                 {loadingCompanies ? (
                     <p className="text-slate-400">Loading companies...</p>
                 ) : companies.length > 0 ? (
                     <select
                        value={formData.companyId}
                        onChange={e => setFormData({...formData, companyId: e.target.value})}
                        className="block w-full pl-3 pr-10 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white transition-all sm:text-sm leading-6"
                     >
                        {companies.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                     </select>
                 ) : (
                     <div className="text-red-400 text-sm font-medium">
                         You need to create a company profile first. 
                         <Link href="/recruiter/companies" className="ml-2 font-bold text-[var(--color-accent-indigo-light)] hover:underline">
                             Create Company Profile
                         </Link>
                     </div>
                 )}
             </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Location</label>
             <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                  placeholder="e.g. New York, NY"
                />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Salary</label>
                 <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      required
                      value={formData.salary}
                      onChange={e => setFormData({...formData, salary: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                      placeholder="e.g. 120000"
                    />
                </div>
              </div>

               <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Job Type</label>
                <select
                    value={formData.jobType}
                    onChange={e => setFormData({...formData, jobType: e.target.value})}
                    className="block w-full pl-3 pr-10 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white transition-all sm:text-sm leading-6"
                >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Required Skills (Comma separated)</label>
            <div className="mt-1">
              <input
                type="text"
                value={formData.requiredSkills}
                onChange={e => setFormData({...formData, requiredSkills: e.target.value})}
                className="block w-full px-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                placeholder="e.g. Java, React, Docker, Spring Boot"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Description</label>
            <div className="mt-1">
              <textarea
                rows={5}
                required
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="block w-full px-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                placeholder="Detailed job description..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="ml-3 inline-flex justify-center py-3 px-6 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'Posting...' : 'POST JOB'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CreateJobPage() {
  return (
    <ProtectedRoute allowedRoles={['RECRUITER']}>
      <CreateJob />
    </ProtectedRoute>
  );
}
