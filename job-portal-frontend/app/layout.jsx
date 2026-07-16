import './globals.css';
import Providers from './providers';

export const metadata = {
  title: 'JobPortal - Modern Recruitment Platform',
  description: 'Connect with top employers and discover opportunities that match your skills.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen relative text-slate-200">
        {/* Background glow overlay */}
        <div className="fixed inset-0 bg-[#030712] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.08),rgba(255,255,255,0))] pointer-events-none z-[-10]"></div>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
