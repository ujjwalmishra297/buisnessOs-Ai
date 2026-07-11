import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, Search, User, Mail, Phone, Building, ArrowRight, DollarSign } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const CRM = () => {
  const customers = useStore((state) => state.customers);
  const vendors = useStore((state) => state.vendors);
  const addItem = useStore((state) => state.addItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [activeTab, setActiveTab] = useState('contacts'); // contacts | pipeline
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Combine contacts for search index
  const allContacts = [
    ...customers.map((c) => ({ ...c, kind: 'Customer' })),
    ...vendors.map((v) => ({ ...v, kind: 'Vendor' })),
  ];

  const onSubmitContact = async (data) => {
    try {
      const collectionName = data.kind === 'Vendor' ? 'vendors' : 'customers';
      await addItem(collectionName, {
        name: data.name,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        status: data.status,
        address: data.address,
        type: data.kind,
      });
      setIsModalOpen(false);
      reset();
    } catch (e) {
      console.error(e);
    }
  };

  // Static pipeline stages & mock deal items
  const pipelineStages = ['Lead', 'Contact', 'Negotiation', 'Won', 'Lost'];
  const mockDeals = [
    { id: 'deal-1', name: 'Cloud migration contract', company: 'Stark Industries', value: 85000, stage: 'Negotiation' },
    { id: 'deal-2', name: 'ERP Software Licensing', company: 'Wayne Enterprises', value: 120000, stage: 'Won' },
    { id: 'deal-3', name: 'Logistics support contract', company: 'Oscorp Technologies', value: 45000, stage: 'Contact' },
    { id: 'deal-4', name: 'AI modeling consultancy', company: 'Globex Corp', value: 95000, stage: 'Lead' },
  ];

  const columns = [
    { key: 'name', label: 'Company Name' },
    { key: 'contactPerson', label: 'Contact Representative' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'kind',
      label: 'Classification',
      render: (row) => (
        <Badge variant={row.kind === 'Customer' ? 'brand' : 'purple'}>{row.kind}</Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Active' ? 'success' : 'warning'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          onClick={() => {
            const collection = row.kind === 'Vendor' ? 'vendors' : 'customers';
            deleteItem(collection, row.id);
          }}
          className="text-xs text-rose-500 hover:underline"
        >
          Remove
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Customer Relationship Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Lead pipelines, customer logs, and vendor registries.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" icon={PlusCircle}>
          Register Contact
        </Button>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('contacts')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'contacts'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Workspace Directory
        </button>
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'pipeline'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Active Deal Pipeline
        </button>
      </div>

      {/* Contacts List Grid */}
      {activeTab === 'contacts' && (
        <Card variant="glass">
          <Table
            columns={columns}
            data={allContacts}
            searchPlaceholder="Search entities..."
            searchKeys={['name', 'contactPerson', 'email', 'kind']}
          />
        </Card>
      )}

      {/* Pipeline Board */}
      {activeTab === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {pipelineStages.map((stage) => {
            const stageDeals = mockDeals.filter((d) => d.stage === stage);
            return (
              <div key={stage} className="flex flex-col space-y-3 bg-slate-50/50 dark:bg-slate-900/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-850/40">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {stage}
                  </h3>
                  <Badge variant={stage === 'Won' ? 'success' : stage === 'Lost' ? 'danger' : 'info'}>
                    {stageDeals.length}
                  </Badge>
                </div>
                <div className="flex-1 space-y-3 min-h-[300px]">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="p-4 rounded-lg bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 shadow-sm hover:border-brand-500/30 transition-all cursor-grab"
                    >
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {deal.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">{deal.company}</p>
                      <div className="flex items-center text-xs font-semibold text-brand-600 dark:text-brand-400 mt-3">
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>{deal.value.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Enterprise Contact">
        <form onSubmit={handleSubmit(onSubmitContact)} className="space-y-4">
          <Select
            {...register('kind', { required: 'Classification is required' })}
            label="Classification"
            options={[
              { value: 'Customer', label: 'Customer / Lead' },
              { value: 'Vendor', label: 'Vendor / supplier' },
            ]}
          />

          <Input
            {...register('name', { required: 'Company name is required' })}
            label="Company Name"
            placeholder="e.g. Acme Corp"
            icon={Building}
            error={errors.name}
          />

          <Input
            {...register('contactPerson', { required: 'Contact person is required' })}
            label="Contact Representative"
            placeholder="e.g. Pepper Potts"
            icon={User}
            error={errors.contactPerson}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              {...register('email', { required: 'Email is required' })}
              label="Email Address"
              placeholder="e.g. office@acme.com"
              type="email"
              icon={Mail}
              error={errors.email}
            />
            <Input
              {...register('phone')}
              label="Phone Number"
              placeholder="e.g. +1-555-0800"
              icon={Phone}
            />
          </div>

          <Select
            {...register('status')}
            label="Initial Status"
            options={[
              { value: 'Active', label: 'Active Partner' },
              { value: 'Lead', label: 'Pre-sales Lead' },
            ]}
          />

          <Input
            {...register('address')}
            label="Mailing Address"
            placeholder="e.g. 123 Main St, New York"
          />

          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Register Partner
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CRM;
