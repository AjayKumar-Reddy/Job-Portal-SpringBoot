'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, Save, FileText, Phone, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import api, { authApi } from '@/api/axios';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';

function Profile() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '', 
    location: user?.location || '',
    bio: user?.bio || '',
    skills: user?.skills || ''
  });
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        location: user.location || '',
        bio: user.bio || '',
        skills: user.skills || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUploadResume = async () => {
    if (!selectedFile) return;
    
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Session expired. Please log out and log in again.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await api.post('/candidate/resume/upload', formData);
      
      setUser({ ...user, ...response.data });
      toast.success("Resume uploaded and parsed successfully!");
      setSelectedFile(null);
    } catch (error) {
      console.error("Failed to upload resume", error);
      const errorMsg = error.response?.data?.message || "Failed to upload resume.";
      toast.error(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadResume = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Session expired. Please log out and log in again.");
      return;
    }

    try {
      const response = await api.get('/candidate/resume', {
        responseType: 'blob'
      });
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL);
    } catch (error) {
      console.error("Failed to download resume", error);
      toast.error("Failed to download resume.");
    }
  };

  const [deletingResume, setDeletingResume] = useState(false);

  const handleDeleteResume = async () => {
    if (!window.confirm("Are you sure you want to delete your resume?")) return;

    setDeletingResume(true);
    try {
      const response = await api.delete('/candidate/resume');
      setUser({ ...user, ...response.data });
      toast.success("Resume deleted successfully!");
    } catch (error) {
      console.error("Failed to delete resume", error);
      toast.error("Failed to delete resume");
    } finally {
      setDeletingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const parsedMobile = formData.mobile === '' || formData.mobile === null || formData.mobile === undefined
        ? null 
        : parseInt(formData.mobile, 10);

      const payload = {
        ...formData,
        mobile: isNaN(parsedMobile) ? null : parsedMobile
      };

      const response = await authApi.put('/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser({ ...user, ...response.data });
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile", error);
      toast.error("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-[#020617] border border-white/10 shadow-2xl rounded-2xl p-8">
        <div className="text-center mb-8">
            <div className="inline-block p-4 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
                <User className="h-12 w-12 text-[var(--color-accent-indigo-light)]" />
            </div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tight">My Profile</h1>
            <p className="text-slate-400 font-medium">Manage your personal information</p>
            {user?.role === 'CANDIDATE' && (
              user.resumeUrl ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full mt-3 uppercase tracking-wider">
                  <CheckCircle className="w-3.5 h-3.5" /> Verified Profile
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-full mt-3 uppercase tracking-wider">
                  <AlertCircle className="w-3.5 h-3.5" /> Unverified Profile (Upload Resume to Apply)
                </div>
              )
            )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Full Name</label>
            <div className="relative">
                <User className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                  placeholder="John Doe"
                />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Email Address</label>
            <div className="relative">
                <Mail className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="block w-full pl-10 pr-3 py-3 bg-slate-950/60 text-slate-500 border border-white/5 rounded-xl cursor-not-allowed font-medium opacity-50"
                />
            </div>
            <p className="text-xs text-slate-500 mt-1 ml-1">*Email cannot be changed</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mobile */}
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Mobile Number</label>
                <div className="relative">
                    <Phone className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                      placeholder="+1 234 567 890"
                    />
                </div>
              </div>

               {/* Location */}
               <div>
                <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Location</label>
                <div className="relative">
                    <MapPin className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                      placeholder="New York, NY"
                    />
                </div>
              </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Bio / Summary</label>
            <div className="relative">
                <FileText className="absolute top-3.5 left-3 h-5 w-5 text-slate-400" />
                <textarea
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                  placeholder="Tell recruiters about yourself..."
                />
            </div>
          </div>

          {/* Skills */}
          {user?.role === 'CANDIDATE' && (
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Skills (Comma separated)</label>
              <div className="relative">
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    className="block w-full px-3 py-3 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                    placeholder="e.g. Java, React, SQL, Spring Boot"
                  />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex justify-center items-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'SAVE CHANGES'}
          </button>
        </form>

        {user?.role === 'CANDIDATE' && (
          <>
            <hr className="border-white/10 my-8" />
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="h-5 w-5 text-[var(--color-accent-indigo-light)]" />
                Resume / CV
              </h2>
              <p className="text-slate-400 text-sm font-medium">
                Upload your resume in PDF format (Max 5MB) so recruiters can view it when you apply for jobs.
              </p>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <div className="flex-1">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-400
                      file:mr-4 file:py-2.5 file:px-4
                      file:rounded-xl file:border-0
                      file:text-sm file:font-bold
                      file:bg-slate-900 file:text-slate-300
                      hover:file:bg-slate-800
                      cursor-pointer focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleUploadResume}
                  disabled={uploading || !selectedFile}
                  className="inline-flex justify-center items-center py-3 px-6 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>

              {user?.resumeUrl && (
                <div className="flex items-center justify-between p-4 bg-slate-900/50 border border-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-green-400" />
                    <div>
                      <p className="text-sm font-bold text-white uppercase">Resume Uploaded</p>
                      <p className="text-xs text-slate-500 font-medium">Ready to be shared with recruiters</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadResume}
                      className="inline-flex justify-center items-center py-2 px-4 rounded-xl text-xs font-bold text-green-400 border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 transition-all active:scale-[0.98]"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteResume}
                      disabled={deletingResume}
                      className="inline-flex justify-center items-center py-2 px-4 rounded-xl text-xs font-bold text-rose-400 border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                    >
                      {deletingResume ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  );
}
