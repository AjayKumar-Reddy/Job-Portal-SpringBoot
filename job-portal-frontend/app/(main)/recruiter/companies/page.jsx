'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Building, MapPin, AlignLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmationModal from '@/components/ConfirmationModal';
import ProtectedRoute from '@/components/ProtectedRoute';

function CreateCompany() {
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
      await api.post('/recruiter/companies', formData);
      toast.success("Company profile created successfully!");
      setFormData({ name: '', description: '', location: '' });
      fetchCompanies(); 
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
          await api.delete(`/recruiter/companies/${companyToDelete.id}`);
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
          <div className="bg-[#020617] border border-white/10 shadow-2xl rounded-2xl p-8 h-fit">
            <h1 className="text-2xl font-black text-white mb-4 uppercase">Register Company</h1>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Company Name</label>
                <div className="relative">
                    <Building className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                      placeholder="Acme Corp"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Location</label>
                <div className="relative">
                    <MapPin className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                      placeholder="San Francisco, CA"
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Description</label>
                <div className="relative">
                    <AlignLeft className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                    placeholder="About..."
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex justify-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98]"
                >
                  {loading ? 'Creating...' : 'CREATE COMPANY'}
                </button>
              </div>
            </form>
          </div>

          {/* List of Companies */}
          <div className="space-y-6">
              <h2 className="text-2xl font-black text-white uppercase">My Companies</h2>
              {loadingCompanies ? (
                  <div className="flex justify-center items-center h-40">
                      <div className="animate-spin rounded-full h-8 w-8 border-4 border-[var(--color-accent-indigo)] border-t-transparent"></div>
                  </div>
              ) : companies.length === 0 ? (
                  <div className="bg-[#020617] border border-white/10 rounded-xl p-6 text-center text-slate-400">
                      No companies found. Create one to get started!
                  </div>
              ) : (
                  <div className="space-y-4">
                      {companies.map(company => (
                          <div key={company.id} className="glass-card border border-white/10 rounded-xl p-6 relative transition-all duration-300">
                              <div className="flex justify-between items-start">
                                  <div className="flex-1 min-w-0 pr-4">
                                      <h3 className="text-xl font-bold text-white truncate">{company.name}</h3>
                                      <div className="flex items-center text-sm text-slate-400 mt-1 mb-3">
                                          <MapPin className="h-4 w-4 mr-1 text-[var(--color-accent-indigo-light)]" />
                                          {company.location}
                                      </div>
                                      <p className="text-sm text-slate-300 line-clamp-2">{company.description}</p>
                                  </div>
                                  <button 
                                    onClick={() => openDeleteModal(company)}
                                    className="text-red-400 hover:text-red-300 font-bold text-xs bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap"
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

export default function CreateCompanyPage() {
  return (
    <ProtectedRoute allowedRoles={['RECRUITER']}>
      <CreateCompany />
    </ProtectedRoute>
  );
}
