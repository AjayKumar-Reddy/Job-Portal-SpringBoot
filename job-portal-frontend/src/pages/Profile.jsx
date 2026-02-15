import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Save, FileText, Phone, MapPin } from 'lucide-react';
import { authApi } from '../api/axios';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '', 
    location: user?.location || '',
    bio: user?.bio || ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await authApi.put('/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...user, ...response.data });
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile", error);
      toast.error("Failed to update profile. Ensure backend endpoint exists.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-[var(--bg-secondary)] border-2 border-[var(--text-primary)] shadow-[8px_8px_0px_0px_var(--text-primary)] rounded-lg p-8">
        <div className="text-center mb-8">
            <div className="inline-block p-4 rounded-full bg-[var(--accent-secondary)] border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] mb-4">
                <User className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase tracking-tight">My Profile</h1>
            <p className="text-[var(--text-secondary)] font-medium">Manage your personal information</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Full Name</label>
            <div className="relative">
                <User className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                  placeholder="John Doe"
                />
            </div>
          </div>

          {/* Email (Read Only usually) */}
          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Email Address</label>
            <div className="relative">
                <Mail className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-gray-100 text-[var(--text-secondary)] rounded-md cursor-not-allowed font-medium opacity-70"
                />
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1 ml-1">*Email cannot be changed</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mobile - Future Proofing */}
              <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Mobile Number</label>
                <div className="relative">
                    <Phone className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                      placeholder="+1 234 567 890"
                    />
                </div>
              </div>

               {/* Location - Future Proofing */}
               <div>
                <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Location</label>
                <div className="relative">
                    <MapPin className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                      placeholder="New York, NY"
                    />
                </div>
              </div>
          </div>

          {/* Bio - Future Proofing */}
          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Bio / Summary</label>
            <div className="relative">
                <FileText className="absolute top-3 left-3 h-5 w-5 text-[var(--text-secondary)]" />
                <textarea
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border-2 border-[var(--text-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] transition-all font-medium"
                  placeholder="Tell recruiters about yourself..."
                />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex justify-center items-center py-3 px-4 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:bg-[var(--accent-secondary)] disabled:opacity-50"
          >
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'SAVE CHANGES'}
          </button>
        </form>
      </div>
    </div>
  );
}
