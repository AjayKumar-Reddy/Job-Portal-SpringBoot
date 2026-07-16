'use client';

import Link from 'next/link';
import { Search, Briefcase, Users, Building, ArrowRight, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '@/api/axios';
import JobCard from '@/components/JobCard';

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
      {/* Premium Hero Section */}
      <section className="relative mt-10">
        <div className="bg-[#020617] border border-white/10 p-8 sm:p-16 rounded-2xl shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all duration-300">
            {/* Abstract Decorative Elements */}
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
                <Zap className="w-64 h-64 text-indigo-400 transform rotate-12" />
            </div>
            
            <div className="relative z-10 max-w-4xl">
              <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-white mb-6 leading-tight">
                FIND YOUR <span className="bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent italic">FUTURE</span> <br/>
                WORK TODAY.
              </h1>
              <p className="mt-6 text-xl sm:text-2xl text-slate-400 font-medium max-w-2xl border-l-4 border-[var(--color-accent-indigo)] pl-6 mb-10">
                Connect with top employers and discover opportunities that match your skills. No fluff, just jobs.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                 <Link
                  href="/jobs"
                  className="flex items-center justify-center px-8 py-4 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white text-lg font-bold rounded-xl transition-all active:scale-[0.98]"
                >
                  <Search className="mr-2 h-6 w-6" />
                  BROWSE JOBS
                </Link>
                 <Link
                  href="/register"
                  className="flex items-center justify-center px-8 py-4 bg-white/5 hover:bg-white/10 text-white text-lg font-bold border border-white/15 rounded-xl transition-all active:scale-[0.98]"
                >
                  GET STARTED <ArrowRight className="ml-2 h-6 w-6" />
                </Link>
              </div>
            </div>
        </div>
      </section>

      {/* Stats Section */}
      <section>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Stat Card 1 */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-1 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-white">1k+</h3>
                      <Briefcase className="h-10 w-10 text-[var(--color-accent-indigo-light)]" />
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Live Jobs</p>
              </div>
              
              {/* Stat Card 2 */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-1 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-white">500+</h3>
                      <Building className="h-10 w-10 text-indigo-400" />
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Companies</p>
              </div>
              
              {/* Stat Card 3 */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-1 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-5xl font-black text-white">10k+</h3>
                      <Users className="h-10 w-10 text-pink-400" />
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Candidates</p>
              </div>
          </div>
      </section>

      {/* Recent Jobs Section */}
      <section>
        <div className="flex flex-col sm:flex-row justify-between items-end mb-10 border-b border-white/10 pb-4">
            <div>
                 <h2 className="text-4xl font-black text-white uppercase tracking-tight">Recent <span className="text-[var(--color-accent-indigo-light)]">Drops</span></h2>
                 <p className="mt-2 text-slate-400 font-mono">Fresh opportunities just landed.</p>
            </div>
            <Link href="/jobs" className="hidden sm:flex items-center text-white font-semibold text-lg hover:text-[var(--color-accent-indigo-light)] transition-colors group">
                VIEW ALL JOBS
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform border border-white/25 rounded-full p-0.5" />
            </Link>
        </div>
        
        {loading ? (
           <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div>
           </div>
        ) : recentJobs.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentJobs.map(job => (
                <JobCard key={job.id} job={job} />
            ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-[#020617] border border-dashed border-white/10 rounded-xl">
                <p className="text-slate-400 text-xl font-mono">No jobs posted yet.</p>
                <Link href="/recruiter/create-job" className="mt-6 inline-block px-6 py-3 bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white font-bold rounded-xl transition-all">
                    POST A JOB
                </Link>
            </div>
        )}
        
         <div className="mt-8 sm:hidden text-center">
             <Link href="/jobs" className="inline-block w-full py-4 border border-white/15 rounded-xl font-bold text-white hover:bg-white/5 transition-colors uppercase">
                View all jobs
            </Link>
         </div>
      </section>
    </div>
  );
}
