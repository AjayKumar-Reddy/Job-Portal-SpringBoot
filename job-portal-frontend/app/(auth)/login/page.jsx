'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Github, Loader2, ArrowLeft, Mail, Lock } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      toast.success("Login successful!");
      router.push('/');
    } catch (error) {
      toast.error("Invalid credentials");
    } finally {
        setLoading(false);
    }
  };

  const handleGithubLogin = () => {
      window.location.href = "http://localhost:8080/oauth2/authorization/github";
  };

  return (
    <div className="flex items-center justify-center relative">
        <Link href="/" className="absolute -top-16 left-0 flex items-center text-slate-400 hover:text-white font-bold transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            BACK TO HOME
        </Link>
      <div className="w-full">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2 uppercase">Welcome Back</h2>
            <p className="text-slate-400 font-medium">Sign in to access your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-1.5 uppercase">Email Address</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                type="email"
                required
                className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                type="password"
                required
                className="w-full pl-10 px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl focus:border-[var(--color-accent-indigo-light)] focus:ring-1 focus:ring-[var(--color-accent-indigo-light)] outline-none text-white placeholder-slate-500 transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] transition-all active:scale-[0.98] uppercase"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign In'}
          </button>
        </form>

        <div className="mt-8">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-[#020617] text-slate-400 font-bold">OR</span>
                </div>
            </div>

            <div className="mt-6">
                <button
                    onClick={handleGithubLogin}
                    className="w-full inline-flex justify-center items-center px-4 py-2.5 border border-white/15 rounded-xl text-white bg-white/5 hover:bg-white/10 transition-all active:scale-[0.98] uppercase font-bold"
                >
                    <Github className="h-5 w-5 mr-2" />
                    <span>Sign in with GitHub</span>
                </button>
                <p className="mt-2 text-xs text-center text-slate-500 font-medium">
                    * GitHub login is available for <strong>Candidates only</strong>.
                </p>
            </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400 font-medium">
            Don't have an account?{' '}
            <Link href="/register" className="font-bold text-[var(--color-accent-indigo-light)] hover:underline decoration-2 underline-offset-2">
                Sign up now
            </Link>
        </p>
      </div>
    </div>
  );
}
