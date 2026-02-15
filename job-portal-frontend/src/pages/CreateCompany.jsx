import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Building, MapPin, AlignLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';

export default function CreateCompany() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch companies on load
  const fetchCompanies = async () => {
      try {
          const response = await api.get('/recruiter/companies');
          setCompanies(response.data);
      } catch (error) {
          console.error("Failed to fetch companies", error);
      } finally {
          setLoadingCompanies(false);
      }
  };

  useEffect(() => {
      fetchCompanies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/recruiter/company', formData);
      toast.success("Company profile created successfully!");
      setFormData({ name: '', description: '', location: '' });
      fetchCompanies(); // Refresh list
    } catch (error) {
      console.error("Failed to create company", error);
      const errorMessage = error.response?.data?.message || error.response?.data || "Failed to create company";
      toast.error(typeof errorMessage === 'string' ? errorMessage : "Failed to create company");
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (company) => {
      setCompanyToDelete(company);
      setModalOpen(true);
  };

  const handleConfirmDelete = async () => {
      if (!companyToDelete) return;

      setIsDeleting(true);
      try {
          await api.delete(`/recruiter/company/${companyToDelete.id}`);
          toast.success("Company deleted successfully");
          setCompanies(companies.filter(c => c.id !== companyToDelete.id));
      } catch (error) {
          console.error("Failed to delete company", error);
          toast.error("Failed to delete company");
      } finally {
          setIsDeleting(false);
          setModalOpen(false);
          setCompanyToDelete(null);
      }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Create Form */}
          <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[8px_8px_0px_0px_var(--text-primary)] rounded-lg p-8 h-fit">
            <h1 className="text-2xl font-black text-[var(--text-primary)] mb-4 uppercase">Register Company</h1>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Company Name</label>
                <div className="relative">
                    <Building className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="block w-full pl-10 pr-3 py-2 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                      placeholder="Acme Corp"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Location</label>
                <div className="relative">
                    <MapPin className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                      className="block w-full pl-10 pr-3 py-2 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                      placeholder="San Francisco, CA"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Description</label>
                <div className="relative">
                    <AlignLeft className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="block w-full pl-10 pr-3 py-2 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                    placeholder="About..."
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex justify-center py-2 px-4 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-[var(--accent-secondary)]"
                >
                  {loading ? 'Creating...' : 'CREATE COMPANY'}
                </button>
              </div>
            </form>
          </div>

          {/* List of Companies */}
          <div className="space-y-6">
              <h2 className="text-2xl font-black text-[var(--text-primary)] uppercase">My Companies</h2>
              {loadingCompanies ? (
                  <div className="flex justify-center items-center h-40">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"></div>
                  </div>
              ) : companies.length === 0 ? (
                  <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] rounded-lg p-6 text-center text-[var(--text-secondary)]">
                      No companies found. Create one to get started!
                  </div>
              ) : (
                  <div className="space-y-4">
                      {companies.map(company => (
                          <div key={company.id} className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] rounded-lg p-6 relative group transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_var(--text-primary)]">
                              <div className="flex justify-between items-start">
                                  <div>
                                      <h3 className="text-xl font-bold text-[var(--text-primary)]">{company.name}</h3>
                                      <div className="flex items-center text-sm text-[var(--text-secondary)] mt-1 mb-3">
                                          <MapPin className="h-4 w-4 mr-1" />
                                          {company.location}
                                      </div>
                                      <p className="text-sm text-[var(--text-primary)] line-clamp-2">{company.description}</p>
                                  </div>
                                  <button 
                                    onClick={() => openDeleteModal(company)}
                                    className="text-red-500 hover:text-red-700 font-bold text-sm bg-red-100 dark:bg-red-900/20 px-3 py-1 rounded border-2 border-red-500 hover:bg-red-200 transition-colors"
                                  >
                                      DELETE
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
              )}
          </div>
      </div>
      
      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title="Delete Company"
        message={`Are you sure you want to delete "${companyToDelete?.name}"? This will also delete ALL associated jobs.`}
      />
    </div>
  );
}
