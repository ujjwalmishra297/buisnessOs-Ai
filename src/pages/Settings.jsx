import React from 'react';
import { useForm } from 'react-hook-form';
import { Settings as SettingsIcon, Save, Sparkles, Sliders } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';

export const Settings = () => {
  const company = useStore((state) => state.company);
  const updateCompanySettings = useStore((state) => state.updateCompanySettings);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      companyName: company?.name || '',
      taxRate: company?.settings?.taxRate || 18,
      currency: company?.settings?.currency || 'USD',
      multipleWarehouses: company?.settings?.multipleWarehouses ? 'true' : 'false',
    },
  });

  const onSubmitSettings = async (data) => {
    await updateCompanySettings({
      taxRate: Number(data.taxRate),
      currency: data.currency,
      multipleWarehouses: data.multipleWarehouses === 'true',
    });
    // Dynamically update document title / branding name
    if (data.companyName) {
      // Create a minor document title adjustment or update company name key if supported
      await useStore.getState().updateItem('companies', company.id, {
        ...company,
        name: data.companyName,
      });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display flex items-center">
          <SettingsIcon className="w-6 h-6 mr-2.5 text-brand-500" />
          Company Tenant Configurations
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Fine-tune tax ratios, workspace localization, multiple depots, and brand identities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Settings form */}
        <div className="md:col-span-2 space-y-6">
          <Card variant="glass">
            <form onSubmit={handleSubmit(onSubmitSettings)} className="space-y-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display border-b border-slate-200 dark:border-slate-800 pb-2 flex items-center">
                <Sliders className="w-4 h-4 mr-2 text-slate-400" />
                Operational Settings
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  {...register('companyName')}
                  label="Registered Company Name"
                  placeholder="e.g. Acme Corp"
                />
                <Input
                  {...register('taxRate', { required: 'Tax rate is required' })}
                  label="Default GST / Tax Rate (%)"
                  type="number"
                  error={errors.taxRate}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  {...register('currency')}
                  label="Preferred Currency Symbol"
                  options={[
                    { value: 'USD', label: 'US Dollars ($)' },
                    { value: 'EUR', label: 'Euros (€)' },
                    { value: 'INR', label: 'Indian Rupees (₹)' },
                    { value: 'GBP', label: 'British Pounds (£)' },
                  ]}
                />
                <Select
                  {...register('multipleWarehouses')}
                  label="Multi-Warehouse Locations"
                  options={[
                    { value: 'true', label: 'Enable Multiple Warehouses' },
                    { value: 'false', label: 'Disable (Single Depot Only)' },
                  ]}
                />
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-805">
                <Button type="submit" variant="primary" icon={Save}>
                  Save Workspace settings
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Feature Flags / Branding widget */}
        <div className="space-y-6">
          <Card variant="glass" className="relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 bg-brand-500/10 text-brand-500 rounded-bl-xl font-bold flex items-center text-[10px] space-x-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Dashboard</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 mt-2 font-display">
              Enterprise Feature Flags
            </h3>
            <div className="space-y-4 text-xs font-semibold">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-900">
                <div>
                  <p className="text-slate-800 dark:text-slate-200">AI Business Assistant</p>
                  <p className="text-[10px] text-slate-400 font-normal">Automated invoice scanning</p>
                </div>
                <Badge variant="brand">Active</Badge>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-900">
                <div>
                  <p className="text-slate-800 dark:text-slate-200">Smart Sales Forecasting</p>
                  <p className="text-[10px] text-slate-400 font-normal">Predict cashflow using Recharts trends</p>
                </div>
                <Badge variant="purple">Active</Badge>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <div>
                  <p className="text-slate-800 dark:text-slate-200">Advanced Backup Storage</p>
                  <p className="text-[10px] text-slate-400 font-normal">Daily snapshot syncs</p>
                </div>
                <Badge variant="info">Enabled</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
