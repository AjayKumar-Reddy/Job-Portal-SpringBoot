'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { User, Mail, Lock, Briefcase, Loader2, ArrowLeft } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CANDIDATE' 
  });
  const { register } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        await register(formData);
        toast.success("Registration successful! Please login.");
        router.push('/login');
    } catch (error) {
        toast.error("Registration failed. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center relative">
         <Link href="/" className="absolute -top-16 left-0 flex items-center text-slate-400 hover:text-white font-bold transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            BACK TO HOME
        </Link>
      <div className="w-full">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2 uppercase">Create Account</h2>
            <p className="text-slate-400 font-medium">Join us to find your dream job or hire top talent</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Full Name</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                    placeholder="John Doe"
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Email Address</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                    placeholder="you@example.com"
                />
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Password</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                    placeholder="••••••••"
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">I am a</label>
            <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Briefcase className="h-5 w-5 text-slate-400" />
                </div>
                <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white transition-all appearance-none font-bold"
                >
                    <option value="CANDIDATE">Candidate (Looking for a job)</option>
                    <option value="RECRUITER">Recruiter (Hiring for a company)</option>
                </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] focus:outline-none uppercase"
          >
            {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400 font-medium">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-[var(--color-accent-indigo-light)] hover:underline decoration-2 underline-offset-2">
                Sign in
            </Link>
        </p>
      </div>
    </div>
  );
}
