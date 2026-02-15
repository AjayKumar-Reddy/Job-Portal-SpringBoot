import { Link } from 'react-router-dom';
import { Search, Briefcase, Users, Building, ArrowRight, Zap, Target, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios';
import JobCard from '../components/JobCard';

export default function Home() {
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const response = await api.get('/jobs?page=0&size=3');
        if (response.data && response.data.content) {
             setRecentJobs(response.data.content);
        }
      } catch (error) {
        console.error("Failed to fetch jobs", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentJobs();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Neo-Brutalist Hero Section */}
      <section className="relative mx-4 sm:mx-0 mt-10">
        <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] p-8 sm:p-16 rounded-none sm:rounded-xl shadow-[8px_8px_0px_0px_var(--accent-primary)] relative overflow-hidden group hover:shadow-[12px_12px_0px_0px_var(--accent-secondary)] transition-all duration-300">
            {/* Abstract Decorative Elements */}
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
                <Zap className="w-64 h-64 text-[var(--text-primary)] transform rotate-12" />
            </div>
            
            <div className="relative z-10 max-w-4xl">
              <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-[var(--text-primary)] mb-6 leading-tight">
                FIND YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-2 italic">FUTURE</span> <br/>
                WORK TODAY.
              </h1>
              <p className="mt-6 text-xl sm:text-2xl text-[var(--text-secondary)] font-medium max-w-2xl border-l-4 border-[var(--accent-primary)] pl-6 mb-10">
                Connect with top employers and discover opportunities that match your skills. No fluff, just jobs.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                 <Link
                  to="/jobs"
                  className="flex items-center justify-center px-8 py-4 bg-[var(--accent-primary)] text-white text-lg font-bold border-2 border-black shadow-[4px_4px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-[var(--accent-secondary)]"
                >
                  <Search className="mr-2 h-6 w-6" />
                  BROWSE JOBS
                </Link>
                 <Link
                  to="/register"
                  className="flex items-center justify-center px-8 py-4 bg-[var(--bg-primary)] text-[var(--text-primary)] text-lg font-bold border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-secondary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                >
                  GET STARTED <ArrowRight className="ml-2 h-6 w-6" />
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* Neo-Brutalist Stats Section */}
      <section className="mx-4 sm:mx-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Stat Card 1 */}
              <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] p-6 shadow-[4px_4px_0px_0px_var(--text-primary)] hover:shadow-[6px_6px_0px_0px_var(--accent-primary)] transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-[var(--text-primary)]">1k+</h3>
                      <Briefcase className="h-10 w-10 text-[var(--accent-secondary)]" />
                  </div>
                  <p className="text-lg font-bold text-[var(--text-secondary)] uppercase tracking-wider">Live Jobs</p>
              </div>
              
              {/* Stat Card 2 */}
               <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] p-6 shadow-[4px_4px_0px_0px_var(--text-primary)] hover:shadow-[6px_6px_0px_0px_var(--accent-primary)] transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-[var(--text-primary)]">500+</h3>
                      <Building className="h-10 w-10 text-[var(--accent-primary)]" />
                  </div>
                  <p className="text-lg font-bold text-[var(--text-secondary)] uppercase tracking-wider">Companies</p>
              </div>
              
              {/* Stat Card 3 */}
               <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] p-6 shadow-[4px_4px_0px_0px_var(--text-primary)] hover:shadow-[6px_6px_0px_0px_var(--accent-primary)] transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-[var(--text-primary)]">10k+</h3>
                       <Users className="h-10 w-10 text-pink-500" />
                  </div>
                  <p className="text-lg font-bold text-[var(--text-secondary)] uppercase tracking-wider">Candidates</p>
              </div>
          </div>
      </section>

      {/* Recent Jobs Section */}
      <section className="px-4 sm:px-0">
        <div className="flex flex-col sm:flex-row justify-between items-end mb-10 border-b-4 border-[var(--text-secondary)] pb-4">
            <div>
                 <h2 className="text-4xl font-black text-[var(--text-primary)] uppercase tracking-tight">Recent <span className="text-[var(--accent-primary)]">Drops</span></h2>
                 <p className="mt-2 text-[var(--text-secondary)] font-mono">Fresh opportunities just landed.</p>
            </div>
            <Link to="/jobs" className="hidden sm:flex items-center text-[var(--text-primary)] font-bold text-lg hover:text-[var(--accent-primary)] transition-colors group">
                VIEW ALL JOBS
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform border-2 border-[var(--text-primary)] rounded-full p-0.5" />
            </Link>
        </div>
        
        {loading ? (
           <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent-primary)] border-t-transparent"></div>
           </div>
        ) : recentJobs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentJobs.map(job => (
                <JobCard key={job.id} job={job} />
            ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-[var(--bg-secondary)] border-2 border-dashed border-[var(--text-secondary)]">
                <p className="text-[var(--text-secondary)] text-xl font-mono">No jobs posted yet.</p>
                <Link to="/recruiter/create-job" className="mt-6 inline-block px-6 py-3 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold hover:bg-[var(--accent-primary)] hover:text-white transition-colors">
                    POST A JOB
                </Link>
            </div>
        )}
        
         <div className="mt-8 sm:hidden text-center">
             <Link to="/jobs" className="inline-block w-full py-4 border-2 border-[var(--text-primary)] font-bold text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] transition-colors uppercase">
                View all jobs
            </Link>
         </div>
      </section>
    </div>
  );
}
