import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  ShoppingCart,
  Boxes,
  FileSpreadsheet,
  Briefcase,
  FolderKanban,
  Settings,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';

export const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const user = useStore((state) => state.user);
  const company = useStore((state) => state.company);
  const logout = useStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Check RBAC permissions for a menu item
  const hasAccess = (allowedRoles) => {
    if (!allowedRoles) return true;
    return allowedRoles.includes(user?.role);
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'CRM', path: '/crm', icon: Users, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Sales Executive'] },
    { name: 'Sales', path: '/sales', icon: TrendingUp, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Accountant', 'Sales Executive'] },
    { name: 'Purchase', path: '/purchase', icon: ShoppingCart, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Accountant'] },
    { name: 'Inventory', path: '/inventory', icon: Boxes, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Inventory Manager'] },
    { name: 'Accounting', path: '/accounting', icon: FileSpreadsheet, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Accountant'] },
    { name: 'HR / Payroll', path: '/hr', icon: Briefcase, allowedRoles: ['Super Admin', 'Company Owner', 'HR'] },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet, allowedRoles: ['Super Admin', 'Company Owner', 'Manager', 'Accountant'] },
    { name: 'Settings', path: '/settings', icon: Settings, allowedRoles: ['Super Admin', 'Company Owner'] },
    { name: 'Admin RBAC', path: '/admin', icon: ShieldAlert, allowedRoles: ['Super Admin', 'Company Owner'] },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 bg-white dark:bg-slate-950 border-r border-slate-200/60 dark:border-slate-800/60 flex flex-col justify-between
        ${isCollapsed ? 'w-20' : 'w-64'}`}
    >
      {/* Brand & Toggle Header */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40">
          <div className="flex items-center space-x-2.5 overflow-hidden">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-blue flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20">
              B
            </div>
            {!isCollapsed && (
              <span className="font-display font-bold text-sm tracking-wide bg-gradient-to-r from-brand-600 via-accent-violet to-accent-blue bg-clip-text text-transparent">
                BUSINESSOS AI
              </span>
            )}
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Tenant Information Card */}
        {!isCollapsed && company && (
          <div className="mx-4 mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/30 flex items-center space-x-2.5">
            {company.logo ? (
              <img src={company.logo} alt="Logo" className="w-8 h-8 rounded-md object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-xs">
                {company.name[0]}
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {company.name}
              </p>
              <div className="flex items-center text-[10px] text-brand-600 dark:text-brand-400 font-bold space-x-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI Tenant Active</span>
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation Links */}
        <nav className="px-3 mt-4 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)]">
          {navItems.map(
            (item) =>
              hasAccess(item.allowedRoles) && (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center py-2.5 rounded-lg text-sm transition-all duration-150 group relative
                    ${isCollapsed ? 'px-0 justify-center' : 'px-3'}
                    ${
                      isActive
                        ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-semibold shadow-sm border-l-4 border-brand-500 pl-2'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }
                  `}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && <span className="ml-3 truncate">{item.name}</span>}

                  {/* Tooltip on Collapsed view */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-2 py-1 rounded bg-slate-950 text-white text-xs opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-md">
                      {item.name}
                    </div>
                  )}
                </NavLink>
              )
          )}
        </nav>
      </div>

      {/* User Information and Log Out Footer */}
      <div className="p-3 border-t border-slate-200/50 dark:border-slate-800/40">
        {!isCollapsed && user && (
          <div className="flex items-center space-x-2.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/10 mb-3">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'}
              alt="Avatar"
              className="w-8 h-8 rounded-full object-cover border border-brand-500/20"
            />
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {user.displayName}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                {user.role}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-500/5 hover:text-rose-700 dark:hover:text-rose-300 rounded-lg w-full transition-all duration-150
            ${isCollapsed ? 'px-0 justify-center' : 'px-3'}`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="ml-3 font-semibold">Log Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
