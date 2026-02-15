import { useState, useEffect } from 'react';
import api from '../api/axios';
import JobCard from '../components/JobCard';
import { Search, MapPin, Filter, X } from 'lucide-react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    fetchJobs();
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
      // Trigger fetch with empty filters
      setLoading(true);
      api.get('/jobs').then(res => {
          setJobs(res.data.content || []);
          setLoading(false);
      }).catch(err => setLoading(false));
  };

  return (
    <div className="space-y-8">
      <div className="bg-[var(--bg-secondary)] p-6 rounded-lg border-2 border-[var(--text-primary)] shadow-[6px_6px_0px_0px_var(--text-primary)]">
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="keyword" className="block text-sm font-bold text-[var(--text-primary)] mb-1">KEYWORDS</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-[var(--text-secondary)]" />
                </div>
                <input
                type="text"
                name="keyword"
                id="keyword"
                placeholder="Job title, skills, or company"
                value={filters.keyword}
                onChange={handleFilterChange}
                className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                />
            </div>
          </div>
          
          <div className="md:col-span-4">
             <label htmlFor="location" className="block text-sm font-bold text-[var(--text-primary)] mb-1">LOCATION</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-[var(--text-secondary)]" />
                </div>
                <input
                type="text"
                name="location"
                id="location"
                placeholder="City, state, or remote"
                value={filters.location}
                onChange={handleFilterChange}
                className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                />
            </div>
          </div>
          
          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              className="flex-1 flex justify-center items-center py-3 px-4 border-2 border-[var(--text-primary)] rounded-md shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-[var(--accent-secondary)]"
            >
              <Filter className="mr-2 h-4 w-4" />
              SEARCH
            </button>
            {(filters.keyword || filters.location) && (
                 <button
                  type="button"
                  onClick={clearFilters}
                  className="flex justify-center items-center py-3 px-3 border-2 border-[var(--text-primary)] rounded-md shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold text-[var(--text-primary)] bg-[var(--bg-secondary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                  title="Clear Filters"
                >
                  <X className="h-5 w-5" />
                </button>
            )}
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b-2 border-[var(--text-secondary)] pb-2 mb-6">
             <h2 className="text-2xl font-black text-[var(--text-primary)] uppercase tracking-tight">
                {loading ? 'Searching...' : `${jobs.length} ${jobs.length === 1 ? 'Job' : 'Jobs'} Found`}
            </h2>
        </div>
        
        {loading ? (
             <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent-primary)] border-t-transparent"></div>
             </div>
        ) : jobs.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             {jobs.map(job => (
                <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
             <div className="text-center py-20 bg-[var(--bg-secondary)] rounded-lg border-2 border-dashed border-[var(--text-secondary)]">
                <Search className="mx-auto h-12 w-12 text-[var(--text-secondary)] mb-4" />
                <h3 className="text-lg font-bold text-[var(--text-primary)]">No jobs found</h3>
                <p className="mt-1 text-[var(--text-secondary)]">Try adjusting your search terms or location.</p>
                <div className="mt-6">
                    <button 
                        onClick={clearFilters}
                        className="inline-flex items-center px-6 py-3 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-[var(--text-primary)] bg-transparent hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] transition-all"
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
