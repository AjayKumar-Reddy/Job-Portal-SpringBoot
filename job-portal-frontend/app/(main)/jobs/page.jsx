'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/axios';
import JobCard from '@/components/JobCard';
import { Search, MapPin, Filter, X } from 'lucide-react';

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [filters, setFilters] = useState({
    keyword: '',
    location: ''
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let url = '/jobs';
      if (filters.keyword || filters.location) {
        url = `/jobs/search?keyword=${filters.keyword}&location=${filters.location}`;
      }
      
      const response = await api.get(url);
      if (response.data && response.data.content) {
          setJobs(response.data.content);
      } else {
          setJobs([]);
      }
    } catch (error) {
      console.error("Failed to fetch jobs", error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's applied jobs to mark them
  const fetchAppliedJobs = async () => {
    if (!user || user.role !== 'CANDIDATE') return;
    try {
      const response = await api.get('/candidate/applications?size=1000');
      const data = response.data;
      const content = data.content || data || [];
      const ids = new Set(content.map(app => app.job?.id).filter(Boolean));
      setAppliedJobIds(ids);
    } catch (error) {
      // Silently fail — non-critical
      console.error("Failed to fetch applied jobs", error);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchAppliedJobs();
  }, []); // Initial load

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };
  
  const clearFilters = () => {
      setFilters({ keyword: '', location: '' });
      setLoading(true);
      api.get('/jobs').then(res => {
          setJobs(res.data.content || []);
          setLoading(false);
      }).catch(err => setLoading(false));
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#020617] border border-white/10 p-6 rounded-xl shadow-2xl">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="keyword" className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">KEYWORDS</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                type="text"
                name="keyword"
                id="keyword"
                placeholder="Job title, skills, or company"
                value={filters.keyword}
                onChange={handleFilterChange}
                className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                />
            </div>
          </div>
          
          <div className="md:col-span-4">
             <label htmlFor="location" className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">LOCATION</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-slate-400" />
                </div>
                <input
                type="text"
                name="location"
                id="location"
                placeholder="City, state, or remote"
                value={filters.location}
                onChange={handleFilterChange}
                className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all sm:text-sm font-medium"
                />
            </div>
          </div>
          
          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              className="flex-1 flex justify-center items-center py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98]"
            >
              <Filter className="mr-2 h-4 w-4" />
              SEARCH
            </button>
            {(filters.keyword || filters.location) && (
                 <button
                  type="button"
                  onClick={clearFilters}
                  className="flex justify-center items-center py-3 px-3 border border-white/15 rounded-xl text-white bg-white/5 hover:bg-white/10 transition-all active:scale-[0.98]"
                  title="Clear Filters"
                >
                  <X className="h-5 w-5" />
                </button>
            )}
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-6">
             <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                {loading ? 'Searching...' : `${jobs.length} ${jobs.length === 1 ? 'Job' : 'Jobs'} Found`}
            </h2>
        </div>
        
        {loading ? (
             <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div>
             </div>
        ) : jobs.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             {jobs.map(job => (
                <JobCard key={job.id} job={job} isApplied={appliedJobIds.has(job.id)} />
            ))}
          </div>
        ) : (
             <div className="text-center py-20 bg-[#020617] border border-dashed border-white/10 rounded-xl">
                <Search className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                <h3 className="text-lg font-bold text-white">No jobs found</h3>
                <p className="mt-1 text-slate-400">Try adjusting your search terms or location.</p>
                <div className="mt-6">
                    <button 
                        onClick={clearFilters}
                        className="inline-flex items-center px-6 py-3 border border-white/15 rounded-xl text-white hover:bg-white/5 transition-all font-semibold"
                    >
                        CLEAR FILTERS
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
