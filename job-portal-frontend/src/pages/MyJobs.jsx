import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Calendar, Clock, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const response = await api.get('/recruiter/jobs');
      if (response.data && response.data.content) {
          setJobs(response.data.content);
      }
    } catch (error) {
      console.error("Failed to fetch my jobs", error);
      toast.error("Failed to load your jobs");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (job) => {
      setJobToDelete(job);
      setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
      if (!jobToDelete) return;

      setIsDeleting(true);
      try {
          await api.delete(`/recruiter/job/${jobToDelete.id}`);
          setJobs(jobs.filter(j => j.id !== jobToDelete.id));
          toast.success("Job deleted successfully");
      } catch (error) {
          console.error("Failed to delete job", error);
          toast.error("Failed to delete job");
      } finally {
          setIsDeleting(false);
          setModalOpen(false);
          setJobToDelete(null);
      }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Posted Jobs</h1>
        <Link
          to="/recruiter/create-job"
          className="inline-flex items-center px-4 py-2 border-2 border-[var(--text-primary)] text-sm font-bold rounded-md shadow-[4px_4px_0px_0px_var(--text-primary)] text-white bg-[var(--accent-secondary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase"
        >
          Post New Job
        </Link>
      </div>

      {jobs.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            {jobs.map((job) => (
              <div key={job.id} className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all duration-300 rounded-lg group p-6 relative">
                 <div className="flex justify-between items-start mb-4">
                     <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] truncate max-w-[200px] sm:max-w-xs">
                           {job.title}
                        </h3>
                        <div className="flex items-center text-sm font-medium text-[var(--text-secondary)] mt-1">
                             <Briefcase className="flex-shrink-0 mr-1.5 h-4 w-4" />
                             {job.companyName}
                        </div>
                     </div>
                     <span className="inline-flex items-center px-3 py-1 rounded-none border border-[var(--text-primary)] text-xs font-bold bg-green-200 text-green-900 shadow-[2px_2px_0px_0px_var(--text-primary)]">
                        {job.jobType}
                     </span>
                 </div>

                 <div className="space-y-2 mb-6">
                    <p className="flex items-center text-sm text-[var(--text-secondary)] font-medium">
                        <MapPin className="flex-shrink-0 mr-2 h-4 w-4 text-[var(--accent-primary)]" />
                        {job.location}
                    </p>
                     <p className="flex items-center text-sm text-[var(--text-secondary)] font-medium">
                        <Calendar className="flex-shrink-0 mr-2 h-4 w-4 text-[var(--accent-secondary)]" />
                        Posted on {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                 </div>

                 <div className="flex justify-between items-center mt-auto border-t-2 border-[var(--glass-border)] pt-4">
                     {/* Application Count */}
                      {job.applicationCount > 0 ? (
                          <Link to={`/recruiter/job/${job.id}/applications`} className="flex items-center text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors group/link">
                              <span className="bg-[var(--accent-primary)] text-white py-0.5 px-2.5 rounded-full text-xs font-bold mr-2 border border-[var(--text-primary)]">
                                {job.applicationCount}
                              </span>
                              APPLICANTS
                          </Link>
                      ) : (
                          <span className="text-sm font-bold text-[var(--text-secondary)] opacity-60">NO APPLICANTS</span>
                      )}

                      <div className="flex space-x-3">
                           <Link to={`/jobs/${job.id}`} className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] font-bold text-sm uppercase">View</Link>
                           <button
                            onClick={() => openDeleteModal(job)}
                            className="text-red-600 hover:text-red-800 font-bold text-sm uppercase transition-colors"
                            title="Delete Job"
                          >
                             DELETE
                          </button>
                      </div>
                 </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[var(--bg-secondary)] rounded-lg border-2 border-dashed border-[var(--text-secondary)]">
          <Briefcase className="mx-auto h-12 w-12 text-[var(--text-secondary)]" />
          <h3 className="mt-4 text-lg font-bold text-[var(--text-primary)]">No jobs posted</h3>
          <p className="mt-1 text-[var(--text-secondary)]">Get started by creating a new job posting.</p>
          <div className="mt-8">
            <Link
              to="/recruiter/create-job"
              className="inline-flex items-center px-6 py-3 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
              POST A JOB
            </Link>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title="Delete Job"
        message={`Are you sure you want to delete "${jobToDelete?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
