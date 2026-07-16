'use client';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-black text-white uppercase tracking-tight">
          Job Portal
        </h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#020617] border border-white/10 py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
}
