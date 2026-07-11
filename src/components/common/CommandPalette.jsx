import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Users,
  TrendingUp,
  ShoppingCart,
  Boxes,
  Briefcase,
  FolderKanban,
  FileSpreadsheet,
  Settings,
  Bell,
  User,
  Shield,
  FileCode,
} from 'lucide-react';

const ITEMS = [
  { name: 'Dashboard Analytics', path: '/dashboard', icon: LayoutDashboard, category: 'Pages' },
  { name: 'CRM Customers & Leads', path: '/crm', icon: Users, category: 'Pages' },
  { name: 'Sales Invoices & Orders', path: '/sales', icon: TrendingUp, category: 'Pages' },
  { name: 'Purchase Orders & Vendors', path: '/purchase', icon: ShoppingCart, category: 'Pages' },
  { name: 'Inventory & Warehouses', path: '/inventory', icon: Boxes, category: 'Pages' },
  { name: 'Accounting Book & P&L', path: '/accounting', icon: FileSpreadsheet, category: 'Pages' },
  { name: 'HR Employees & Payroll', path: '/hr', icon: Briefcase, category: 'Pages' },
  { name: 'Projects & Tasks board', path: '/projects', icon: FolderKanban, category: 'Pages' },
  { name: 'Reports Generator', path: '/reports', icon: FileSpreadsheet, category: 'Pages' },
  { name: 'SaaS Settings & Branding', path: '/settings', icon: Settings, category: 'Pages' },
  { name: 'Realtime Notifications', path: '/notifications', icon: Bell, category: 'Pages' },
  { name: 'User Profile Settings', path: '/profile', icon: User, category: 'Pages' },
  { name: 'RBAC Access Configurations', path: '/admin', icon: Shield, category: 'Settings' },
];

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  // Handle Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredItems = ITEMS.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  // Handle keyboard selections inside palette
  const handleKeyDown = (e) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleNavigate(filteredItems[selectedIndex].path);
      }
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[15vh]"
          onKeyDown={handleKeyDown}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-950/45 dark:bg-slate-950/70 backdrop-blur-sm"
          />

          {/* Palette Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800/60 rounded-xl shadow-2xl overflow-hidden flex flex-col z-10 backdrop-blur-md"
          >
            {/* Search Input */}
            <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-800/80">
              <Search className="w-5 h-5 text-slate-400 mr-3" />
              <input
                autoFocus
                placeholder="Type a command or page name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full py-4 bg-transparent outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
              />
              <kbd className="hidden sm:inline-flex items-center h-5 select-none px-1.5 font-mono text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
                ESC
              </kbd>
            </div>

            {/* List */}
            <div className="max-h-[350px] overflow-y-auto p-2">
              {filteredItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">
                  No matching shortcuts found.
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={item.path}
                      onClick={() => handleNavigate(item.path)}
                      className={`flex items-center px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-100
                        ${
                          isSelected
                            ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-semibold border-l-4 border-brand-500 pl-2'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                        }`}
                    >
                      <Icon className={`w-4 h-4 mr-3 ${isSelected ? 'text-brand-500' : 'text-slate-400'}`} />
                      <span className="text-sm flex-1">{item.name}</span>
                      <span className="text-xs text-slate-400 bg-slate-50 dark:bg-slate-850 px-2 py-0.5 rounded border border-slate-200/50 dark:border-slate-800">
                        {item.category}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
