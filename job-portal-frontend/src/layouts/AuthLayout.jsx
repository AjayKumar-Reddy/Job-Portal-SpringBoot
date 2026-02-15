import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-black text-[var(--text-primary)] uppercase tracking-tight">
          Job Portal
        </h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[var(--bg-secondary)] py-8 px-4 shadow-[8px_8px_0px_0px_var(--text-primary)] border-2 border-[var(--text-primary)] sm:rounded-lg sm:px-10">
          <Outlet />
        </div>
      </div>
        <Toaster position="top-right" />
    </div>
  );
}
