import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '../context/ThemeContext';

export default function MainLayout() {
  return (
    <ThemeProvider>
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 relative">
          <div className="retro-grid"></div>
          <Navbar />
          <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 relative z-10">
            <Outlet />
          </main>
          <Toaster position="top-right" 
              toastOptions={{
                  style: {
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--accent-secondary)',
                  }
              }}
          />
        </div>
    </ThemeProvider>
  );
}
