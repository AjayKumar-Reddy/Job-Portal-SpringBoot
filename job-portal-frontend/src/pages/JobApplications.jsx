import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { User, Mail, Calendar, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function JobApplications() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState(''); // Ideally fetch this too, or pass via state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get(`/recruiter/applications/${jobId}`);
        if (response.data && response.data.content) {
            setApplications(response.data.content);
        } else if (Array.isArray(response.data)) {
            setApplications(response.data);
        }
        
        // Optional: Fetch job details to show title
        try {
            const jobRes = await api.get(`/jobs/${jobId}`);
             setJobTitle(jobRes.data.title);
        } catch (e) {
            // ignore if fails, title just won't show
        }

      } catch (error) {
        console.error("Failed to fetch applications", error);
        toast.error("Failed to load applications");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [jobId]);

  const handleStatusChange = async (applicationId, newStatus) => {
      try {
          await api.put(`/recruiter/applications/${applicationId}/status`, null, {
              params: { status: newStatus }
          });
          
          setApplications(prev => prev.map(app => 
              app.id === applicationId ? { ...app, status: newStatus } : app
          ));
          toast.success(`Status updated to ${newStatus}`);
      } catch (error) {
          console.error("Failed to update status", error);
          toast.error("Failed to update status");
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
       <div className="flex items-center space-x-4">
        <Link to="/recruiter/jobs" className="text-gray-500 hover:text-gray-700">
            <ArrowLeft className="h-6 w-6" />
        </Link>
        <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase tracking-tight">
            Applications {jobTitle && `for "${jobTitle}"`}
        </h1>
      </div>

      {applications.length > 0 ? (
        <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[8px_8px_0px_0px_var(--text-primary)] rounded-lg overflow-hidden">
          <ul className="divide-y-2 divide-[var(--text-primary)]">
            {applications.map((app) => (
              <li key={app.id} className="px-6 py-6 hover:bg-[var(--bg-primary)] transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-12 w-12 bg-[var(--accent-secondary)] border-2 border-[var(--text-primary)] rounded-full flex items-center justify-center shadow-[2px_2px_0px_0px_var(--text-primary)]">
                        <User className="h-6 w-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-xl font-bold text-[var(--text-primary)]">
                        {app.candidate ? app.candidate.name : 'Unknown Candidate'}
                      </h3>
                      <div className="flex items-center text-sm font-medium text-[var(--text-secondary)] mt-1">
                        <Mail className="flex-shrink-0 mr-1.5 h-4 w-4" />
                        {app.candidate ? app.candidate.email : 'No email'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                     <span className={`px-3 py-1 inline-flex text-xs leading-5 font-black uppercase border-2 border-[var(--text-primary)] shadow-[2px_2px_0px_0px_var(--text-primary)]
                        ${app.status === 'APPLIED' ? 'bg-blue-200 text-blue-900' : 
                          app.status === 'SHORTLISTED' ? 'bg-yellow-200 text-yellow-900' :
                          app.status === 'REJECTED' ? 'bg-red-200 text-red-900' :
                          'bg-gray-200 text-gray-900'}`}>
                        {app.status}
                      </span>
                      
                      <div className="relative">
                        <select 
                            className="appearance-none bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] text-[var(--text-primary)] text-sm font-bold py-2 pl-3 pr-8 shadow-[4px_4px_0px_0px_var(--text-primary)] focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-none transition-all cursor-pointer uppercase"
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        >
                            <option value="APPLIED">APPLIED</option>
                            <option value="SHORTLISTED">SHORTLISTED</option>
                            <option value="REJECTED">REJECTED</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[var(--text-primary)]">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                      </div>

                      <p className="flex items-center text-xs text-[var(--text-secondary)] font-bold uppercase mt-1">
                        <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-[var(--accent-secondary)]" />
                        Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="text-center py-16 bg-[var(--bg-secondary)] rounded-lg border-2 border-dashed border-[var(--text-secondary)]">
          <User className="mx-auto h-12 w-12 text-[var(--text-secondary)]" />
          <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)] uppercase">No applications yet</h3>
          <p className="mt-1 text-[var(--text-secondary)] font-medium">Wait for candidates to apply to this job.</p>
        </div>

      )}
    </div>
  );
}
