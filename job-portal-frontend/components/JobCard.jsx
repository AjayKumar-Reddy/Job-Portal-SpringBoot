'use client';

import Link from 'next/link';
import { MapPin, Briefcase, DollarSign, Clock, CheckCircle } from 'lucide-react';

export default function JobCard({ job, isApplied = false }) {
  return (
    <div className={`glass-card hover:bg-white/10 border shadow-lg rounded-xl overflow-hidden group transition-all duration-300 relative ${
      isApplied 
        ? 'border-emerald-500/30 bg-emerald-500/[0.03]' 
        : 'border-white/10'
    }`}>
      {/* Applied badge - top right corner */}
      {isApplied && (
        <div className="absolute top-3 right-3 z-10">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" />
            <span className="text-[10px] font-black uppercase tracking-wider">Applied</span>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-4">
            <h3 className="text-xl font-bold text-white truncate">
              <Link href={`/jobs/${job.id}`} className="hover:text-[var(--color-accent-indigo-light)] transition-colors">
                {job.title}
              </Link>
            </h3>
            <p className="mt-1 text-sm font-medium text-slate-400 uppercase tracking-wide">{job.companyName}</p>
          </div>
          {/* Job type badge - pushed left when applied badge is shown */}
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 whitespace-nowrap ${isApplied ? 'mt-7' : ''}`}>
            {job.jobType}
          </span>
        </div>
        
        <div className="mt-4 flex flex-wrap items-center text-sm text-slate-400 gap-y-2 gap-x-4 font-medium">
          <div className="flex items-center">
            <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--color-accent-indigo-light)]" />
            {job.location}
          </div>
          <div className="flex items-center">
            <DollarSign className="flex-shrink-0 mr-1.5 h-4 w-4 text-green-500" />
            {job.salary ? `$${job.salary.toLocaleString()}` : 'Not specified'}
          </div>
          <div className="flex items-center">
            <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-indigo-400" />
            {new Date(job.createdAt).toLocaleDateString()}
          </div>
        </div>
        
        <div className="mt-4">
          <p className="text-sm text-slate-400 line-clamp-2 border-l-2 border-white/10 pl-3 italic">{job.description}</p>
        </div>

        <div className="mt-6">
          <Link
            href={`/jobs/${job.id}`}
            className={`w-full flex justify-center items-center px-4 py-2.5 border rounded-xl font-semibold text-sm transition active:scale-[0.98] uppercase tracking-wider ${
              isApplied 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                : 'bg-white/5 hover:bg-white/10 border-white/15 hover:border-white/25 text-white'
            }`}
          >
            {isApplied ? (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                View Application
              </>
            ) : (
              'View Details'
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
