import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Briefcase, Loader2, ArrowLeft } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CANDIDATE' 
  });
  const { register } = useAuth();
  const navigate = useNavigate();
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
        navigate('/login');
    } catch (error) {
        toast.error("Registration failed. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center relative">
         <Link to="/" className="absolute -top-16 left-0 flex items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            BACK TO HOME
        </Link>
      <div className="w-full">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-[var(--text-primary)] mb-2 uppercase">Create Account</h2>
            <p className="text-[var(--text-secondary)] font-medium">Join us to find your dream job or hire top talent</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Full Name</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-[var(--text-primary)]" />
                </div>
                <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all font-medium"
                    placeholder="John Doe"
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Email Address</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[var(--text-primary)]" />
                </div>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all font-medium"
                    placeholder="you@example.com"
                />
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Password</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[var(--text-primary)]" />
                </div>
                <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all font-medium"
                    placeholder="••••••••"
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">I am a</label>
            <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Briefcase className="h-5 w-5 text-[var(--text-primary)]" />
                </div>
                <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                     className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] transition-all appearance-none font-bold"
                >
                    <option value="CANDIDATE">Candidate (Looking for a job)</option>
                    <option value="RECRUITER">Recruiter (Hiring for a company)</option>
                </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center py-3 px-4 border-2 border-[var(--text-primary)] rounded-md shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none focus:outline-none transition-all uppercase"
          >
            {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)] font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[var(--accent-primary)] hover:underline decoration-2 underline-offset-2">
                Sign in
            </Link>
        </p>
      </div>
    </div>
  );
}
