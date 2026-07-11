import React from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, Shield, Building, Save } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export const Profile = () => {
  const user = useStore((state) => state.user);
  const company = useStore((state) => state.company);
  const updateProfile = useStore((state) => state.updateProfile);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      displayName: user?.displayName || '',
      phoneNumber: user?.phoneNumber || '',
      avatar: user?.avatar || '',
    },
  });

  const onSubmitProfile = async (data) => {
    await updateProfile(data);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
          Profile Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Update your personal staff details and review workspace clearance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-2 space-y-6">
          <Card variant="glass">
            <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display border-b border-slate-200 dark:border-slate-800 pb-2">
                Personal Credentials
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  {...register('displayName', { required: 'Name is required' })}
                  label="Display Full Name"
                  placeholder="e.g. Sarah Jenkins"
                  icon={User}
                  error={errors.displayName}
                />
                <Input
                  label="Login Email (Static ID)"
                  value={user?.email || ''}
                  type="email"
                  icon={Mail}
                  disabled
                  helperText="Primary email cannot be changed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  {...register('phoneNumber')}
                  label="Phone Number"
                  placeholder="e.g. +1 (555) 0199"
                  icon={Phone}
                />
                <Input
                  {...register('avatar')}
                  label="Profile Image URL"
                  placeholder="e.g. https://images.unsplash.com/..."
                />
              </div>

              <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 pt-4 mt-6">
                <Button type="submit" variant="primary" icon={Save}>
                  Save Profile changes
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Workspace Clearance metadata */}
        <div className="space-y-6">
          <Card variant="glass">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display">
              Clearance & Workspace
            </h3>
            <div className="space-y-4 text-xs font-semibold">
              <div className="flex items-center space-x-3 py-1 border-b border-slate-100 dark:border-slate-900">
                <Building className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-slate-400 font-normal">Active Company</p>
                  <p className="text-slate-800 dark:text-slate-200 truncate font-bold mt-0.5">
                    {company?.name || 'Loading company...'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 py-1 border-b border-slate-100 dark:border-slate-900">
                <Shield className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div>
                  <p className="text-slate-400 font-normal">Clearance Level</p>
                  <p className="text-slate-850 dark:text-slate-200 font-bold mt-0.5">{user?.role}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-2">
                  System Clearance Permissions
                </p>
                <div className="flex flex-wrap gap-1.5 font-normal text-[10px]">
                  <span className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                    Read Workspace
                  </span>
                  <span className="bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                    Write Tasks
                  </span>
                  {['Super Admin', 'Company Owner', 'Accountant'].includes(user?.role) && (
                    <span className="bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded border border-emerald-500/20">
                      Disburse Treasury
                    </span>
                  )}
                  {['Super Admin', 'Company Owner', 'HR'].includes(user?.role) && (
                    <span className="bg-purple-500/10 text-purple-600 px-2 py-0.5 rounded border border-purple-500/20">
                      Roster Modifiers
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
