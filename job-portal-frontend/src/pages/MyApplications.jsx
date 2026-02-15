import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/candidate/applications');
        if (response.data && response.data.content) {
            setApplications(response.data.content);
        } else {
            // Fallback if data is not paginated or structure is different
            setApplications(response.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch applications", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
      switch(status) {
          case 'APPLIED': return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-blue-200 text-blue-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">APPLIED</span>;
          case 'REVIEWING': return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-yellow-200 text-yellow-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">REVIEWING</span>;
          case 'INTERVIEWING': return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-purple-200 text-purple-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">INTERVIEWING</span>;
          case 'OFFERED': return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-green-200 text-green-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">OFFERED</span>;
          case 'REJECTED': return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-red-200 text-red-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">REJECTED</span>;
          default: return <span className="px-2 py-0.5 inline-flex text-xs leading-5 font-bold border border-[var(--text-primary)] rounded-none bg-gray-200 text-gray-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">{status}</span>;
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>

      {applications.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
            {applications.map((app) => (
              <div key={app.id} className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all duration-300 rounded-lg p-6 relative">
                 <div className="flex justify-between items-start mb-4">
                     <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] truncate max-w-[200px]">
                            {app.job?.title || 'Unknown Job'}
                        </h3>
                         <div className="flex items-center text-sm font-medium text-[var(--text-secondary)] mt-1">
                             <Briefcase className="flex-shrink-0 mr-1.5 h-4 w-4" />
                             {app.job?.companyName || 'Unknown Company'}
                        </div>
                     </div>
                     <div className="flex-shrink-0">
                       {getStatusBadge(app.status)}
                     </div>
                 </div>

                 <div className="mt-4 pt-4 border-t-2 border-[var(--glass-border)] flex justify-between items-center">
                      <p className="flex items-center text-sm text-[var(--text-secondary)] font-medium">
                        <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--accent-secondary)]" />
                        Applied on {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                      
                      {app.job?.id && (
                             <Link to={`/jobs/${app.job.id}`} className="inline-flex items-center px-3 py-1 border-2 border-[var(--text-primary)] text-xs font-bold rounded-md text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] transition-colors uppercase">
                                 View Job
                             </Link>
                         )}
                 </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[var(--bg-secondary)] rounded-lg border-2 border-dashed border-[var(--text-secondary)]">
          <Briefcase className="mx-auto h-12 w-12 text-[var(--text-secondary)]" />
          <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">No applications yet</h3>
          <p className="mt-1 text-[var(--text-secondary)]">Start applying for jobs to see them here.</p>
          <div className="mt-8">
            <Link
              to="/jobs"
              className="inline-flex items-center px-6 py-3 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
