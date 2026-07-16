'use client';

import Link from 'next/link';
import { MapPin, Briefcase, DollarSign, Clock } from 'lucide-react';

export default function JobCard({ job }) {
  return (
    <div className="glass-card hover:bg-white/10 border border-white/10 shadow-lg rounded-xl overflow-hidden group transition-all duration-300">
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
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 whitespace-nowrap">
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
            className="w-full flex justify-center items-center px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/25 rounded-xl text-white font-semibold text-sm transition active:scale-[0.98] uppercase tracking-wider"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
