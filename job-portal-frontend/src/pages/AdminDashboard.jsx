import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Trash2, Building, Briefcase } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';

export default function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('companies');
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteType, setDeleteType] = useState(null); // 'company' or 'job'
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        api.get('/admin/companies'),
        api.get('/jobs?size=1000') // Fetch all jobs for admin management
      ]);

      setCompanies(companiesRes.data || []);
      setJobs(jobsRes.data.content || []);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (type, item) => {
      setDeleteType(type);
      setItemToDelete(item);
      setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    
    setIsDeleting(true);
    try {
        if (deleteType === 'company') {
            await api.delete(`/admin/company/${itemToDelete.id}`);
            setCompanies(companies.filter(c => c.id !== itemToDelete.id));
            toast.success("Company deleted successfully");
            // Refresh jobs as well since deleting a company deletes its jobs
            fetchData();
        } else if (deleteType === 'job') {
            await api.delete(`/admin/job/${itemToDelete.id}`);
            setJobs(jobs.filter(j => j.id !== itemToDelete.id));
            toast.success("Job deleted successfully");
        }
    } catch (error) {
        toast.error(`Failed to delete ${deleteType}`);
        console.error(error);
    } finally {
        setIsDeleting(false);
        setModalOpen(false);
        setItemToDelete(null);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase tracking-tight">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="border-b-2 border-[var(--text-primary)] mb-6">
        <nav className="-mb-0.5 flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('companies')}
            className={`${
              activeTab === 'companies'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)]'
            } whitespace-nowrap py-4 px-1 border-b-4 font-black uppercase text-sm flex items-center transition-colors`}
          >
            <Building className="mr-2 h-5 w-5" />
            Companies
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`${
              activeTab === 'jobs'
                ? 'border-[var(--accent-secondary)] text-[var(--accent-secondary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)]'
            } whitespace-nowrap py-4 px-1 border-b-4 font-black uppercase text-sm flex items-center transition-colors`}
          >
            <Briefcase className="mr-2 h-5 w-5" />
            Jobs
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[8px_8px_0px_0px_var(--text-primary)] rounded-lg overflow-hidden">
        <ul className="divide-y-2 divide-[var(--text-primary)]">
          {activeTab === 'companies' ? (
            companies.length > 0 ? (
              companies.map((company) => (
                <li key={company.id} className="px-6 py-4 hover:bg-[var(--bg-primary)] transition-colors flex justify-between items-center group">
                  <div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] uppercase">{company.name}</h3>
                    <p className="text-sm font-medium text-[var(--text-secondary)] flex items-center mt-1">
                        <Building className="h-4 w-4 mr-1" />
                        {company.location}
                    </p>
                  </div>
                  <button
                    onClick={() => openDeleteModal('company', company)}
                    className="p-2 text-red-600 hover:bg-red-100 border-2 border-transparent hover:border-red-600 rounded shadow-[2px_2px_0px_0px_transparent] hover:shadow-[2px_2px_0px_0px_red] transition-all"
                    title="Delete Company"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              ))
            ) : (
                <li className="px-6 py-8 text-center text-[var(--text-secondary)] font-bold italic">No companies found.</li>
            )
          ) : (
            jobs.length > 0 ? (
              jobs.map((job) => (
                <li key={job.id} className="px-6 py-4 hover:bg-[var(--bg-primary)] transition-colors flex justify-between items-center group">
                  <div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] uppercase">{job.title}</h3>
                    <p className="text-sm font-medium text-[var(--text-secondary)] flex items-center mt-1">
                        <Briefcase className="h-4 w-4 mr-1" />
                        {job.companyName} • {job.location}
                    </p>
                  </div>
                  <button
                    onClick={() => openDeleteModal('job', job)}
                    className="p-2 text-red-600 hover:bg-red-100 border-2 border-transparent hover:border-red-600 rounded shadow-[2px_2px_0px_0px_transparent] hover:shadow-[2px_2px_0px_0px_red] transition-all"
                    title="Delete Job"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              ))
            ) : (
                <li className="px-6 py-8 text-center text-[var(--text-secondary)] font-bold italic">No jobs found.</li>
            )
          )}
        </ul>
      </div>

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title={`Delete ${deleteType === 'company' ? 'Company' : 'Job'}`}
        message={
            deleteType === 'company' 
            ? `Are you sure you want to delete "${itemToDelete?.name}"? This will also delete all jobs associated with this company. This action cannot be undone.`
            : `Are you sure you want to delete "${itemToDelete?.title}"? This action cannot be undone.`
        }
      />
    </div>
  );
}
