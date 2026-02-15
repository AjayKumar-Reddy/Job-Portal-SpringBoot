import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Clock } from 'lucide-react';

export default function JobCard({ job }) {
  return (
    <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all duration-300 rounded-lg group">
      <div className="p-6">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)] truncate">
                    <Link to={`/jobs/${job.id}`} className="hover:text-[var(--accent-primary)] transition-colors">
                        {job.title}
                    </Link>
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wide">{job.companyName}</p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-none border border-[var(--text-primary)] text-xs font-bold bg-[var(--accent-secondary)] text-[var(--bg-primary)] shadow-[2px_2px_0px_0px_var(--text-primary)]">
                {job.jobType}
            </span>
        </div>
        
        <div className="mt-4 flex flex-wrap items-center text-sm text-[var(--text-secondary)] gap-y-2 gap-x-4 font-medium">
          <div className="flex items-center">
            <MapPin className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--accent-primary)]" />
            {job.location}
          </div>
          <div className="flex items-center">
            <DollarSign className="flex-shrink-0 mr-1.5 h-4 w-4 text-green-500" />
            {job.salary ? `$${job.salary.toLocaleString()}` : 'Not specified'}
          </div>
           <div className="flex items-center">
            <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--accent-secondary)]" />
            {new Date(job.createdAt).toLocaleDateString()}
          </div>
        </div>
        
        <div className="mt-4">
             <p className="text-sm text-[var(--text-secondary)] line-clamp-2 border-l-2 border-[var(--glass-border)] pl-3 italic">{job.description}</p>
        </div>

        <div className="mt-6">
          <Link
            to={`/jobs/${job.id}`}
            className="w-full flex justify-center items-center px-4 py-2 border-2 border-[var(--text-primary)] text-sm font-bold rounded-md text-[var(--text-primary)] bg-transparent hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] transition-all uppercase tracking-wider"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
