import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, Sun, Moon, Menu, X, User } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = "border-transparent text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)] inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200";

  return (
    <nav className="glass sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-gradient tracking-tighter">JobPortal</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link to="/" className={navLinkClass}>Home</Link>
              <Link to="/jobs" className={navLinkClass}>Jobs</Link>
              
              {user?.role === 'CANDIDATE' && (
                <Link to="/my-applications" className={navLinkClass}>My Applications</Link>
              )}
              
              {user?.role === 'RECRUITER' && (
                <>
                    <Link to="/recruiter/create-job" className={navLinkClass}>Post Job</Link>
                    <Link to="/recruiter/companies" className={navLinkClass}>Companies</Link>
                    <Link to="/recruiter/jobs" className={navLinkClass}>My Jobs</Link>
                </>
              )}
              
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className={navLinkClass}>Admin Dashboard</Link>
              )}
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent-secondary)] transition-colors focus:outline-none"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                    Hello, <span className="text-[var(--accent-primary)]">{user.name}</span>
                </span>
                <Link to="/profile" className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-secondary)] transition-colors focus:outline-none" title="My Profile">
                    <User className="h-5 w-5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-secondary)] transition-colors focus:outline-none"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
                <div className="flex space-x-4">
                  <Link to="/login" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-2 rounded-md text-sm font-medium transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-secondary)] px-4 py-2 rounded-md text-sm font-medium shadow-lg shadow-[var(--neon-glow)] transition-all duration-300 transform hover:-translate-y-0.5">
                    Register
                  </Link>
                </div>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="-mr-2 flex items-center sm:hidden">
             <button
              onClick={toggleTheme}
              className="mr-2 p-2 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="sm:hidden glass border-t border-[var(--glass-border)]">
          <div className="pt-2 pb-3 space-y-1">
            <Link to="/" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]">Home</Link>
            <Link to="/jobs" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]">Jobs</Link>
            {/* Add other mobile links similarly if needed */}
             {user ? (
                 <button onClick={handleLogout} className="block w-full text-left pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-red-500 hover:bg-[var(--bg-secondary)]">Logout</button>
             ) : (
                 <>
                    <Link to="/login" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]">Login</Link>
                    <Link to="/register" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-secondary)]">Register</Link>
                 </>
             )}
          </div>
        </div>
      )}
    </nav>
  );
}
