import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Bell,
  Sun,
  Moon,
  Search,
  Plus,
  LogOut,
  User,
  Settings,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Sidebar from '../components/common/Sidebar';
import ToastContainer from '../components/ui/ToastContainer';
import CommandPalette from '../components/common/CommandPalette';

export const DashboardLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const user = useStore((state) => state.user);
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);
  const initTheme = useStore((state) => state.initTheme);
  const notifications = useStore((state) => state.notifications);
  const logout = useStore((state) => state.logout);
  const navigate = useNavigate();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const unreadNotifs = notifications.filter((n) => !n.read);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Sidebar */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main Content Area */}
      <div
        className={`transition-all duration-300 min-h-screen flex flex-col
          ${isCollapsed ? 'pl-20' : 'pl-64'}`}
      >
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
          
          {/* Left: Search Trigger */}
          <div className="flex-1 max-w-md">
            <button
              onClick={() => {
                // Dispatch event to open CommandPalette
                const event = new KeyboardEvent('keydown', {
                  key: 'k',
                  ctrlKey: true,
                  bubbles: true,
                });
                window.dispatchEvent(event);
              }}
              className="w-full max-w-xs flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-400 hover:text-slate-500 hover:border-slate-300 dark:hover:border-slate-700 transition-all text-xs"
            >
              <span className="flex items-center">
                <Search className="w-3.5 h-3.5 mr-2" />
                Search page or actions...
              </span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 font-mono text-[9px] text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 rounded">
                Ctrl+K
              </kbd>
            </button>
          </div>

          {/* Right: Quick Actions, Theme, Notifications, User Menu */}
          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent-rose animate-pulse" />
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 glass-panel border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-20 py-2">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Notifications ({unreadNotifs.length})
                      </span>
                      <Link
                        to="/notifications"
                        onClick={() => setIsNotificationsOpen(false)}
                        className="text-[10px] text-brand-500 font-semibold hover:underline"
                      >
                        View All
                      </Link>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-center text-slate-400 py-6">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className={`px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-900 border-b border-slate-100 dark:border-slate-900 text-xs ${
                              n.read ? 'opacity-60' : 'font-semibold'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-slate-400 text-[10px]">
                                {n.type}
                              </span>
                              <span className="text-slate-400 text-[9px]">
                                {new Date(n.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-200 truncate">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Divider */}
            <span className="w-px h-6 bg-slate-200 dark:bg-slate-800" />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2.5 focus:outline-none"
              >
                <img
                  src={
                    user?.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'
                  }
                  alt="Avatar"
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-850"
                />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-52 glass-panel border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-20 py-1">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 text-xs">
                      <p className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {user?.displayName}
                      </p>
                      <p className="text-slate-400 dark:text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center px-4 py-2.5 text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <User className="w-4 h-4 mr-2.5 text-slate-400" />
                      My Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center px-4 py-2.5 text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                    >
                      <Settings className="w-4 h-4 mr-2.5 text-slate-400" />
                      Settings
                    </Link>
                    {['Super Admin', 'Company Owner'].includes(user?.role) && (
                      <Link
                        to="/admin"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center px-4 py-2.5 text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 mr-2.5 text-slate-400" />
                        Admin RBAC
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full text-left px-4 py-2.5 text-xs text-rose-600 dark:text-rose-450 hover:bg-rose-500/5 transition-colors border-t border-slate-100 dark:border-slate-900"
                    >
                      <LogOut className="w-4 h-4 mr-2.5 text-rose-500" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Utilities */}
      <ToastContainer />
      <CommandPalette />
    </div>
  );
};

export default DashboardLayout;
