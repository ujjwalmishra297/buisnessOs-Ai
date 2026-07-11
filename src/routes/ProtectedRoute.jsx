import React from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Button } from '../components/ui/Button';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const user = useStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check RBAC permissions
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full mb-4 border border-rose-500/20">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white mb-2">
          Security Clearence Denied
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
          Your current profile role (<span className="font-semibold text-rose-500">{user.role}</span>) does not possess permission to view this module. Please contact your company administrator to request access.
        </p>
        <Button onClick={() => window.history.back()} variant="secondary" icon={ArrowLeft}>
          Go Back
        </Button>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
