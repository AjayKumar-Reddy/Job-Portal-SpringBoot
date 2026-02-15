import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Briefcase, MapPin, DollarSign, Building } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateJob() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    jobType: 'FULL_TIME',
    companyName: '' // Note: Backend usually infers company from recruiter or requires ID. 
    // Checking JobRequest DTO: title, description, location, salary, jobType, companyId.
    // So we need companyId. 
    // RecruiterController has createCompany. 
    // Maybe we need to fetch companies first?
    // User flow: Recruiter creates company, then creates job?
    // Or Recruiter has one company?
    // RecruiterController has `getMyCompanies`.
    // So a recruiter must select a company to post a job for.
  });
  
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loading, setLoading] = useState(false);

  // We need to fetch companies when component loads
  useEffect(() => {
      const fetchCompanies = async () => {
          try {
              const response = await api.get('/recruiter/companies');
              setCompanies(response.data);
              if (response.data.length > 0) {
                  setFormData(prev => ({ ...prev, companyId: response.data[0].id }));
              }
          } catch (error) {
              console.error("Failed to fetch companies", error);
              toast.error("Please create a company profile first.");
          } finally {
              setLoadingCompanies(false);
          }
      };
      fetchCompanies();
  }, []); 

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[8px_8px_0px_0px_var(--text-primary)] rounded-lg p-8">
        <h1 className="text-3xl font-black text-[var(--text-primary)] mb-6 uppercase">Post a New Job</h1>
        
        <form onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            try {
                // Ensure salary is double
                const data = {
                    ...formData,
                    salary: parseFloat(formData.salary)
                };
                await api.post('/recruiter/job', data);
                toast.success("Job posted successfully!");
                navigate('/recruiter/jobs');
            } catch (error) {
                console.error(error);
                toast.error("Failed to post job");
            } finally {
                setLoading(false);
            }
        }} className="space-y-6">
          
          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Job Title</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Briefcase className="h-5 w-5 text-[var(--text-secondary)]" />
                </div>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                  placeholder="e.g. Senior Software Engineer"
                />
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Company</label>
             <div className="mt-1">
                 {loadingCompanies ? (
                     <p className="text-[var(--text-secondary)]">Loading companies...</p>
                 ) : companies.length > 0 ? (
                     <select
                        value={formData.companyId}
                        onChange={e => setFormData({...formData, companyId: e.target.value})}
                        className="block w-full pl-3 pr-10 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm leading-6"
                     >
                        {companies.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                     </select>
                 ) : (
                     <div className="text-red-500 text-sm font-medium">
                         You need to create a company profile first. 
                         <Link to="/recruiter/companies" className="ml-2 font-bold text-[var(--accent-primary)] hover:underline">
                             Create Company Profile
                         </Link>
                     </div>
                 )}
             </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Location</label>
             <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-[var(--text-secondary)]" />
                </div>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                  placeholder="e.g. New York, NY"
                />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Salary</label>
                 <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-[var(--text-secondary)]" />
                    </div>
                    <input
                      type="number"
                      required
                      value={formData.salary}
                      onChange={e => setFormData({...formData, salary: e.target.value})}
                      className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                      placeholder="e.g. 120000"
                    />
                </div>
              </div>

               <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Job Type</label>
                <select
                    value={formData.jobType}
                    onChange={e => setFormData({...formData, jobType: e.target.value})}
                    className="block w-full pl-3 pr-10 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm leading-6"
                >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Description</label>
            <div className="mt-1">
              <textarea
                rows={5}
                required
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="block w-full px-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all sm:text-sm placeholder-gray-500 font-medium"
                placeholder="Detailed job description..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="ml-3 inline-flex justify-center py-3 px-6 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-[var(--accent-secondary)] disabled:opacity-50 disabled:shadow-none disabled:translate-x-[2px] disabled:translate-y-[2px]"
            >
              {loading ? 'Posting...' : 'POST JOB'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
