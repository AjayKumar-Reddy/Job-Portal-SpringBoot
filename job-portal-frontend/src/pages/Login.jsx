import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Github, Loader2, ArrowLeft, Mail, Lock } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      toast.success("Login successful!");
      navigate('/');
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
        <Link to="/" className="absolute -top-16 left-0 flex items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            BACK TO HOME
        </Link>
      <div className="w-full">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-[var(--text-primary)] mb-2 uppercase">Welcome Back</h2>
            <p className="text-[var(--text-secondary)] font-medium">Sign in to access your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-[var(--text-primary)] mb-1 uppercase">Email Address</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[var(--text-primary)]" />
                </div>
                <input
                type="email"
                required
                className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                type="password"
                required
                className="w-full pl-10 px-4 py-2 bg-[var(--bg-primary)] border-2 border-[var(--text-primary)] rounded-md focus:ring-0 focus:border-[var(--accent-primary)] focus:shadow-[4px_4px_0px_0px_var(--accent-primary)] outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border-2 border-[var(--text-primary)] rounded-md shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold text-white bg-[var(--accent-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none focus:outline-none transition-all uppercase"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign In'}
          </button>
        </form>

        <div className="mt-8">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t-2 border-[var(--text-primary)] opacity-50"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold">OR</span>
                </div>
            </div>

            <div className="mt-6">
                <button
                    onClick={handleGithubLogin}
                    className="w-full inline-flex justify-center items-center px-4 py-2 border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_0px_var(--text-primary)] text-sm font-bold rounded-md text-[var(--text-primary)] bg-[var(--bg-primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all uppercase"
                >
                    <Github className="h-5 w-5 mr-2" />
                    <span>Sign in with GitHub</span>
                </button>
                <p className="mt-2 text-xs text-center text-[var(--text-secondary)] font-medium">
                    * GitHub login is available for <strong>Candidates only</strong>.
                </p>
            </div>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)] font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-[var(--accent-primary)] hover:underline decoration-2 underline-offset-2">
                Sign up now
            </Link>
        </p>
      </div>
    </div>
  );
}
