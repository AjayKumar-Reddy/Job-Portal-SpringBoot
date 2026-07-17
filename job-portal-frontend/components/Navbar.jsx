'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { LogOut, Sun, Moon, Menu, X, User } from 'lucide-react';
import { useState } from 'react';
import NotificationDropdown from '@/components/NotificationDropdown';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navLinkClass = (path) => {
    const isActive = pathname === path;
    return `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition-colors duration-200 ${
      isActive 
        ? "border-[var(--color-accent-indigo-light)] text-white" 
        : "border-transparent text-slate-400 hover:text-white hover:border-[var(--color-accent-indigo-light)]"
    }`;
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-white/10 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-gradient tracking-tighter">JobPortal</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/" className={navLinkClass('/')}>Home</Link>
              <Link href="/jobs" className={navLinkClass('/jobs')}>Jobs</Link>
              
              {user?.role === 'CANDIDATE' && (
                <>
                  <Link href="/my-applications" className={navLinkClass('/my-applications')}>My Applications</Link>
                  <Link href="/ai-assistant" className={navLinkClass('/ai-assistant')}>AI Assistant</Link>
                </>
              )}
              
              {user?.role === 'RECRUITER' && (
                <>
                  <Link href="/recruiter/create-job" className={navLinkClass('/recruiter/create-job')}>Post Job</Link>
                  <Link href="/recruiter/companies" className={navLinkClass('/recruiter/companies')}>Companies</Link>
                  <Link href="/recruiter/jobs" className={navLinkClass('/recruiter/jobs')}>My Jobs</Link>
                </>
              )}
              
              {user?.role === 'ADMIN' && (
                <Link href="/admin" className={navLinkClass('/admin')}>Admin Dashboard</Link>
              )}
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-400 hover:bg-white/5 hover:text-white transition-colors focus:outline-none"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-slate-300">
                  Hello, <span className="text-[var(--color-accent-indigo-light)] font-bold">{user.name}</span>
                </span>
                <NotificationDropdown />
                <Link href="/profile" className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/5 transition-colors focus:outline-none" title="My Profile">
                  <User className="h-5 w-5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-slate-400 hover:text-red-400 hover:bg-white/5 transition-colors focus:outline-none"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <Link href="/login" className="text-slate-400 hover:text-white px-3 py-2 rounded-md text-sm font-semibold transition-colors">
                  Login
                </Link>
                <Link href="/register" className="bg-[var(--color-accent-indigo)] hover:bg-[var(--color-accent-indigo-hover)] text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-[0.98]">
                  Register
                </Link>
              </div>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="-mr-2 flex items-center sm:hidden">
            {user && <NotificationDropdown />}
            <button
              onClick={toggleTheme}
              className="mx-2 p-2 rounded-full text-slate-400 hover:bg-white/5 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-white/5 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="sm:hidden glass border-t border-white/10">
          <div className="pt-2 pb-3 space-y-1">
            <Link href="/" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">Home</Link>
            <Link href="/jobs" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">Jobs</Link>
            {user?.role === 'CANDIDATE' && (
              <>
                <Link href="/my-applications" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">My Applications</Link>
                <Link href="/ai-assistant" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">AI Assistant</Link>
              </>
            )}
            {user?.role === 'RECRUITER' && (
              <>
                <Link href="/recruiter/create-job" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">Post Job</Link>
                <Link href="/recruiter/companies" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">Companies</Link>
                <Link href="/recruiter/jobs" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">My Jobs</Link>
              </>
            )}
            {user?.role === 'ADMIN' && (
              <Link href="/admin" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5 hover:border-[var(--color-accent-indigo-light)] hover:text-white">Admin Dashboard</Link>
            )}
            
            {user ? (
              <>
                <Link href="/profile" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5">Profile</Link>
                <button onClick={handleLogout} className="block w-full text-left pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-red-400 hover:bg-white/5">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-slate-300 hover:bg-white/5">Login</Link>
                <Link href="/register" className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-semibold text-[var(--color-accent-indigo-light)] hover:bg-white/5">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
