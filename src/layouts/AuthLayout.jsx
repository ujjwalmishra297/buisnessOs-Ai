import React from 'react';
import { Outlet } from 'react-router-dom';
import ToastContainer from '../components/ui/ToastContainer';

export const AuthLayout = () => {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-slate-900 overflow-hidden px-4">
      {/* Premium Background Gradients (Glowing Orbs) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none animate-pulse-subtle" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-accent-blue/10 blur-[120px] pointer-events-none animate-pulse-subtle" style={{ animationDelay: '1s' }} />

      {/* Main Content Card Container */}
      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-blue flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-500/30 mb-3">
            B
          </div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-white">
            BusinessOS AI
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise Operating System & Insights
          </p>
        </div>

        <Outlet />
      </div>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
};

export default AuthLayout;
