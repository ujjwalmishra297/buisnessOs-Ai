import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, Search, Wallet, TrendingUp, TrendingDown, RefreshCw, FileText } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const Accounting = () => {
  const transactions = useStore((state) => state.transactions);
  const bankAccounts = useStore((state) => state.bankAccounts);
  const products = useStore((state) => state.products);
  const sales = useStore((state) => state.sales);
  const purchases = useStore((state) => state.purchases);

  const addItem = useStore((state) => state.addItem);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [activeTab, setActiveTab] = useState('ledger'); // ledger | pl | balance
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Aggregate values dynamically
  const revenueTotal = sales.reduce((acc, sale) => acc + (sale.grandTotal || 0), 0);
  const cogsTotal = purchases.reduce((acc, pur) => acc + (pur.grandTotal || 0), 0);
  const grossProfit = revenueTotal - cogsTotal;

  // Operating Expenses (non-COGS expenses in transactions)
  const opExpenses = transactions.filter((tx) => tx.type === 'Expense' && tx.category !== 'Cost of Goods Sold');
  const totalOpExpenses = opExpenses.reduce((acc, tx) => acc + tx.amount, 0);

  const netIncome = grossProfit - totalOpExpenses;

  // Balance Sheet aggregations
  const bankBalancesSum = bankAccounts.reduce((acc, b) => acc + b.balance, 0);
  const inventoryValueSum = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
  const totalAssets = bankBalancesSum + inventoryValueSum;

  const accountsPayable = purchases.filter((p) => p.paymentStatus !== 'Paid').reduce((acc, p) => acc + p.grandTotal, 0);
  const accountsReceivable = sales.filter((s) => s.status !== 'Paid').reduce((acc, s) => acc + (s.grandTotal - s.amountPaid), 0);

  const onSubmitTransaction = async (data) => {
    const txAmt = Number(data.amount);
    const newTx = {
      date: data.date,
      description: data.description,
      category: data.category,
      type: data.type,
      amount: txAmt,
      accountId: data.accountId,
      referenceId: '',
    };

    try {
      // Create transaction
      await addItem('transactions', newTx);

      // Adjust bank account balance in state
      const selectedBank = bankAccounts.find((b) => b.id === data.accountId);
      if (selectedBank) {
        const balanceChange = data.type === 'Income' ? txAmt : -txAmt;
        await updateItem('bankAccounts', selectedBank.id, {
          ...selectedBank,
          balance: selectedBank.balance + balanceChange,
        });
      }

      setIsModalOpen(false);
      reset();
    } catch (e) {
      console.error(e);
    }
  };

  const ledgerColumns = [
    { key: 'date', label: 'Date' },
    { key: 'description', label: 'Description' },
    { key: 'category', label: 'Category' },
    {
      key: 'type',
      label: 'Type',
      render: (row) => (
        <Badge variant={row.type === 'Income' ? 'success' : 'danger'}>{row.type}</Badge>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span className={row.type === 'Income' ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
          {row.type === 'Income' ? '+' : '-'}${row.amount.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          onClick={() => deleteItem('transactions', row.id)}
          className="text-xs text-rose-500 hover:underline"
        >
          Remove
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            General Ledger & Accounting
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Cash books, dynamic P&L parameters, bank registry, and trials reporting.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" icon={PlusCircle}>
          Record Cash Transaction
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'ledger'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          General Ledger
        </button>
        <button
          onClick={() => setActiveTab('pl')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'pl'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Profit & Loss Statement
        </button>
        <button
          onClick={() => setActiveTab('balance')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer
            ${activeTab === 'balance'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
        >
          Balance Sheet
        </button>
      </div>

      {/* General Ledger list */}
      {activeTab === 'ledger' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card variant="glass">
              <Table
                columns={ledgerColumns}
                data={transactions}
                searchPlaceholder="Search transactions..."
                searchKeys={['description', 'category', 'type']}
              />
            </Card>
          </div>

          {/* Bank balances widget */}
          <div className="space-y-6">
            <Card variant="glass">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display flex items-center">
                <Wallet className="w-4 h-4 mr-2 text-brand-500" />
                Liquid Treasury Balances
              </h3>
              <div className="space-y-4">
                {bankAccounts.map((acc) => (
                  <div key={acc.id} className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/30">
                    <p className="text-xs text-slate-400 font-semibold">{acc.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{acc.accountType} - {acc.accountNumber}</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white mt-3 font-display">
                      ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* P&L Statement */}
      {activeTab === 'pl' && (
        <Card variant="glass" className="max-w-2xl mx-auto">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 font-display border-b border-slate-200 dark:border-slate-800 pb-3">
            Income Statement (Profit & Loss)
          </h3>
          <div className="space-y-4 text-sm font-semibold">
            {/* Sales Revenue */}
            <div className="flex justify-between text-slate-700 dark:text-slate-350">
              <span>Operating Revenue (Sales Invoices)</span>
              <span>${revenueTotal.toLocaleString()}</span>
            </div>
            {/* Cost of Goods Sold */}
            <div className="flex justify-between text-slate-500 border-b border-slate-200 dark:border-slate-800 pb-2">
              <span>Cost of Goods Sold (Procurements)</span>
              <span>-${cogsTotal.toLocaleString()}</span>
            </div>
            {/* Gross Profit */}
            <div className="flex justify-between text-slate-900 dark:text-white font-bold border-b border-slate-200 dark:border-slate-800 pb-2 text-base">
              <span>Gross Profit Margin</span>
              <span>${grossProfit.toLocaleString()}</span>
            </div>

            {/* Operating Expenses */}
            <div className="pt-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Operating Expenditures
            </div>
            {opExpenses.map((exp) => (
              <div key={exp.id} className="flex justify-between text-slate-500 font-normal pl-4">
                <span>{exp.description}</span>
                <span>-${exp.amount.toLocaleString()}</span>
              </div>
            ))}
            {opExpenses.length === 0 && (
              <p className="text-xs text-slate-400 pl-4">No additional operating expenses logged.</p>
            )}
            <div className="flex justify-between text-slate-750 dark:text-slate-350 border-b border-slate-200 dark:border-slate-800 pb-2">
              <span>Total Operating Cost</span>
              <span>-${totalOpExpenses.toLocaleString()}</span>
            </div>

            {/* Net Profit */}
            <div className="flex justify-between text-lg text-emerald-500 font-bold pt-4 border-t border-double border-slate-200 dark:border-slate-800">
              <span>Net Income</span>
              <span>${netIncome.toLocaleString()}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Balance Sheet */}
      {activeTab === 'balance' && (
        <Card variant="glass" className="max-w-2xl mx-auto">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 font-display border-b border-slate-200 dark:border-slate-800 pb-3">
            Realtime Assets & Liabilities Balance Sheet
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            {/* Assets */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1">
                Assets
              </h4>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Cash in Banks</span>
                <span>${bankBalancesSum.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Inventory Valuations</span>
                <span>${inventoryValueSum.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Accounts Receivable</span>
                <span>${accountsReceivable.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-900 dark:text-white font-bold border-t border-slate-200 dark:border-slate-800 pt-2">
                <span>Total Assets</span>
                <span>${(totalAssets + accountsReceivable).toLocaleString()}</span>
              </div>
            </div>

            {/* Liabilities & Equity */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1">
                Liabilities & Equity
              </h4>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Accounts Payable</span>
                <span>${accountsPayable.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Paid-up Reserves</span>
                <span>$100,000</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-350">
                <span>Retained Earnings</span>
                <span>${netIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-900 dark:text-white font-bold border-t border-slate-200 dark:border-slate-800 pt-2">
                <span>Total Liab. & Equity</span>
                <span>${(100000 + netIncome + accountsPayable).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Record Transaction Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Cash Transaction">
        <form onSubmit={handleSubmit(onSubmitTransaction)} className="space-y-4">
          <Input
            {...register('description', { required: 'Description is required' })}
            label="Transaction Description"
            placeholder="e.g. Server hosting or consultant deposit"
            error={errors.description}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              {...register('type', { required: 'Type is required' })}
              label="Transaction Flow"
              options={[
                { value: 'Expense', label: 'Cash Expense (Out)' },
                { value: 'Income', label: 'Cash Income (In)' },
              ]}
              error={errors.type}
            />
            <Select
              {...register('category', { required: 'Category is required' })}
              label="Tax Classification Category"
              options={[
                { value: 'Sales Revenue', label: 'Sales Revenue' },
                { value: 'Software/SaaS', label: 'Software / SaaS' },
                { value: 'Rent', label: 'Rent / Office Space' },
                { value: 'Payroll Expense', label: 'Payroll Expense' },
                { value: 'Utilities', label: 'Utilities / Bills' },
              ]}
              error={errors.category}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              {...register('amount', { required: 'Amount is required' })}
              label="Amount ($)"
              type="number"
              step="0.01"
              error={errors.amount}
            />
            <Select
              {...register('accountId', { required: 'Account is required' })}
              label="Select Bank Account"
              options={bankAccounts.map((b) => ({ value: b.id, label: `${b.name} (${b.accountNumber})` }))}
              error={errors.accountId}
            />
          </div>

          <Input
            {...register('date', { required: 'Date is required' })}
            label="Transaction Date"
            type="date"
            error={errors.date}
          />

          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Log Ledger Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Accounting;
