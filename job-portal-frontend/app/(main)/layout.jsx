'use client';

import Navbar from '@/components/Navbar';
import FloatingChatbot from '@/components/FloatingChatbot';

export default function MainLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 relative z-10">
        {children}
      </main>
      <FloatingChatbot />
    </div>
  );
}
