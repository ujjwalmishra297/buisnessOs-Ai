import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, Key, Lock, AlertCircle } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import mockDB from '../services/mockDataService';

export const Admin = () => {
  const user = useStore((state) => state.user);
  const addToast = useStore((state) => state.addToast);
  const [usersList, setUsersList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch all tenant users
  const fetchTenantUsers = async () => {
    setIsLoading(true);
    try {
      const allUsers = await mockDB.getDocs('users', user?.companyId);
      setUsersList(allUsers);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantUsers();
  }, [user]);

  // Adjust User Role Action
  const handleRoleChange = async (targetUserId, newRole) => {
    try {
      await mockDB.updateDoc('users', targetUserId, { role: newRole });
      addToast(`Updated user role clearance successfully.`, 'success');
      
      // If we updated ourselves, update the active user store
      if (targetUserId === user.id) {
        useStore.setState((state) => ({
          user: { ...state.user, role: newRole },
        }));
      }

      await fetchTenantUsers();
    } catch (e) {
      addToast(e.message, 'error');
    }
  };

  const columns = [
    { key: 'displayName', label: 'User Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Security Role Clearance',
      render: (row) => (
        <select
          value={row.role}
          onChange={(e) => handleRoleChange(row.id, e.target.value)}
          className="rounded-lg text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 px-2 py-1 font-semibold outline-none focus:ring-1 focus:ring-brand-500"
        >
          <option value="Super Admin">Super Admin</option>
          <option value="Company Owner">Company Owner</option>
          <option value="Manager">Manager</option>
          <option value="Accountant">Accountant</option>
          <option value="Inventory Manager">Inventory Manager</option>
          <option value="Sales Executive">Sales Executive</option>
          <option value="HR">HR Officer</option>
          <option value="Employee">Standard Employee</option>
        </select>
      ),
    },
    {
      key: 'status',
      label: 'Access Status',
      render: (row) => <Badge variant="success">Active Session</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display flex items-center">
            <ShieldCheck className="w-6 h-6 mr-2.5 text-brand-500" />
            Security & RBAC Controls
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Manage multi-user clearances, verify authorization boundaries, and configure firestore policies.
          </p>
        </div>
      </div>

      {/* Alert notification explaining security bounds */}
      <Card variant="glass" className="border-l-4 border-l-brand-500 bg-brand-500/5 py-4">
        <div className="flex items-start">
          <AlertCircle className="w-5 h-5 text-brand-500 mr-3 mt-0.5 flex-shrink-0" />
          <div className="text-xs">
            <p className="font-bold text-slate-900 dark:text-white">Role-Based Access Control Mode</p>
            <p className="text-slate-450 mt-1 font-normal">
              Changing a staff member's security role instantly updates their workspace restrictions. Protects route navigation, database queries, and mutation triggers across CRM, Sales, Accounting, and HR panels.
            </p>
          </div>
        </div>
      </Card>

      {/* Users table */}
      <Card variant="glass">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display flex items-center">
          <UserCheck className="w-4 h-4 mr-2 text-slate-400" />
          Active Workspace Members
        </h3>
        <Table
          columns={columns}
          data={usersList}
          isLoading={isLoading}
          searchPlaceholder="Search members..."
          searchKeys={['displayName', 'email', 'role']}
        />
      </Card>
    </div>
  );
};

export default Admin;
