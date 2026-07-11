import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { PlusCircle, Printer, FileText, Trash2, DollarSign, Plus, ArrowLeft } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const Sales = () => {
  const sales = useStore((state) => state.sales);
  const customers = useStore((state) => state.customers);
  const products = useStore((state) => state.products);
  const company = useStore((state) => state.company);

  const addItem = useStore((state) => state.addItem);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [activeView, setActiveView] = useState('list'); // list | create | view
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      customerId: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ productId: '', quantity: 1, price: 0 }],
      discount: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Bank Transfer',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchItems = watch('items');
  const watchDiscount = Number(watch('discount') || 0);

  // Automatically fetch unitPrice when a product is selected
  const handleProductChange = (index, productId) => {
    const selectedProd = products.find((p) => p.id === productId);
    if (selectedProd) {
      setValue(`items.${index}.price`, selectedProd.unitPrice);
    }
  };

  // Calculations
  const subtotal = watchItems.reduce((sum, item) => {
    const qty = Number(item.quantity || 0);
    const prc = Number(item.price || 0);
    return sum + qty * prc;
  }, 0);

  const taxRate = company?.settings?.taxRate || 18;
  const tax = subtotal * (taxRate / 100);
  const grandTotal = Math.max(0, subtotal + tax - watchDiscount);

  const onSubmitInvoice = async (data) => {
    const selectedCust = customers.find((c) => c.id === data.customerId);
    const invoiceItems = data.items.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: prod ? prod.name : 'Unknown Product',
        quantity: Number(item.quantity),
        price: Number(item.price),
        total: Number(item.quantity) * Number(item.price),
      };
    });

    const amountPaid = data.paymentStatus === 'Paid' ? grandTotal : 0;

    const newInvoice = {
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      customerId: data.customerId,
      customerName: selectedCust ? selectedCust.name : 'Walk-in Customer',
      date: data.date,
      dueDate: data.dueDate,
      items: invoiceItems,
      subtotal,
      tax,
      discount: watchDiscount,
      grandTotal,
      amountPaid,
      status: data.paymentStatus,
      paymentMethod: data.paymentMethod,
    };

    try {
      // Add invoice to database
      const savedInvoice = await addItem('sales', newInvoice);

      // Inventory adjustment (decrement stock levels)
      for (const item of invoiceItems) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod) {
          await updateItem('products', prod.id, {
            ...prod,
            stock: Math.max(0, prod.stock - item.quantity),
          });
        }
      }

      // Add corresponding Accounting Transaction ledger
      if (amountPaid > 0) {
        await addItem('transactions', {
          date: data.date,
          description: `Sales revenue payment for ${newInvoice.invoiceNumber}`,
          category: 'Sales Revenue',
          type: 'Income',
          amount: amountPaid,
          accountId: 'bank-1', // svb Checking account
          referenceId: savedInvoice.id,
        });
      }

      reset();
      setActiveView('list');
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #' },
    { key: 'customerName', label: 'Customer' },
    { key: 'date', label: 'Emission Date' },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'grandTotal',
      label: 'Grand Total',
      render: (row) => `$${row.grandTotal.toFixed(2)}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variant =
          row.status === 'Paid' ? 'success' : row.status === 'Partially Paid' ? 'warning' : 'danger';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedInvoice(row);
              setActiveView('view');
            }}
            className="text-xs text-brand-650 hover:underline"
          >
            Review PDF
          </button>
          <button
            onClick={() => deleteItem('sales', row.id)}
            className="text-xs text-rose-500 hover:underline"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* List View */}
      {activeView === 'list' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
                Sales & Invoicing
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Emit, review, and print tenant transaction documents.
              </p>
            </div>
            <Button onClick={() => setActiveView('create')} variant="primary" icon={PlusCircle}>
              Create Invoice
            </Button>
          </div>

          <Card variant="glass">
            <Table
              columns={columns}
              data={sales}
              searchPlaceholder="Search invoices..."
              searchKeys={['invoiceNumber', 'customerName', 'status']}
            />
          </Card>
        </>
      )}

      {/* Create Invoice view */}
      {activeView === 'create' && (
        <div className="space-y-6">
          <div className="flex items-center space-x-2.5">
            <Button onClick={() => setActiveView('list')} variant="secondary" size="sm" icon={ArrowLeft}>
              Back to Invoices
            </Button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              Create New Invoice
            </h1>
          </div>

          <Card variant="glass">
            <form onSubmit={handleSubmit(onSubmitInvoice)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Select
                  {...register('customerId', { required: 'Customer is required' })}
                  label="Select Customer"
                  options={[
                    { value: '', label: 'Choose customer...' },
                    ...customers.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                  error={errors.customerId}
                />
                <Input
                  {...register('date')}
                  label="Invoice Date"
                  type="date"
                  error={errors.date}
                />
                <Input
                  {...register('dueDate')}
                  label="Due Date"
                  type="date"
                  error={errors.dueDate}
                />
              </div>

              {/* Items Grid */}
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Line Items
                </label>
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div className="md:col-span-2">
                      <Select
                        {...register(`items.${index}.productId`, { required: 'Required' })}
                        options={[
                          { value: '', label: 'Select product...' },
                          ...products.map((p) => ({ value: p.id, label: `${p.name} (Stock: ${p.stock})` })),
                        ]}
                        onChange={(e) => handleProductChange(index, e.target.value)}
                        label={index === 0 ? 'Product Name' : ''}
                      />
                    </div>
                    <div>
                      <Input
                        {...register(`items.${index}.quantity`, { required: 'Required' })}
                        type="number"
                        min="1"
                        label={index === 0 ? 'Quantity' : ''}
                      />
                    </div>
                    <div>
                      <Input
                        {...register(`items.${index}.price`, { required: 'Required' })}
                        type="number"
                        step="0.01"
                        label={index === 0 ? 'Unit Price ($)' : ''}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      {fields.length > 1 && (
                        <Button
                          variant="danger"
                          onClick={() => remove(index)}
                          className="px-2.5 py-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                <Button
                  onClick={() => append({ productId: '', quantity: 1, price: 0 })}
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                >
                  Add Row
                </Button>
              </div>

              {/* Aggregations */}
              <div className="flex flex-col md:flex-row md:justify-between items-end border-t border-slate-200 dark:border-slate-800 pt-6 gap-6">
                <div className="grid grid-cols-2 gap-4 w-full md:max-w-md">
                  <Input
                    {...register('discount')}
                    label="Discount Amount ($)"
                    type="number"
                    step="0.01"
                  />
                  <Select
                    {...register('paymentStatus')}
                    label="Payment Status"
                    options={[
                      { value: 'Unpaid', label: 'Unpaid' },
                      { value: 'Paid', label: 'Fully Paid' },
                    ]}
                  />
                </div>

                <div className="w-full md:max-w-xs space-y-1.5 text-right font-semibold">
                  <div className="flex justify-between text-slate-500 text-xs">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-xs">
                    <span>GST ({taxRate}%):</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  {watchDiscount > 0 && (
                    <div className="flex justify-between text-rose-500 text-xs">
                      <span>Discount:</span>
                      <span>-${watchDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg text-slate-900 dark:text-white font-bold border-t border-slate-200 dark:border-slate-800 pt-1.5">
                    <span>Grand Total:</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <Button variant="secondary" onClick={() => setActiveView('list')}>
                  Discard
                </Button>
                <Button type="submit" variant="primary">
                  Save & Emit
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Review Invoice view (Print layout) */}
      {activeView === 'view' && selectedInvoice && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button onClick={() => setActiveView('list')} variant="secondary" size="sm" icon={ArrowLeft}>
              Back
            </Button>
            <Button onClick={handlePrint} variant="primary" icon={Printer}>
              Print Invoice
            </Button>
          </div>

          {/* Printable Invoice Card */}
          <div id="printable-invoice" className="glass-panel rounded-xl p-8 max-w-3xl mx-auto border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-850 pb-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
                  {company?.name || 'Your Company'}
                </h2>
                <p className="text-xs text-slate-400 mt-1">Tax ID: BOS-ACME-49129</p>
                <p className="text-xs text-slate-400">Headquarters branch office</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-brand-600 dark:text-brand-450 uppercase tracking-widest bg-brand-500/10 px-3 py-1 rounded-full">
                  INVOICE
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-3 font-display">
                  {selectedInvoice.invoiceNumber}
                </p>
                <p className="text-xs text-slate-400 mt-1">Date: {selectedInvoice.date}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 my-6 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Billed To:
                </p>
                <p className="font-bold text-slate-900 dark:text-white text-sm">
                  {selectedInvoice.customerName}
                </p>
                <p className="text-slate-400 mt-1">Stark Industries Group</p>
                <p className="text-slate-400">pepper@stark.com</p>
              </div>
              <div className="text-right">
                <p className="font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Payment Details:
                </p>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {selectedInvoice.paymentMethod}
                </p>
                <p className="text-slate-450 mt-1 font-bold">
                  Status:{' '}
                  <span
                    className={
                      selectedInvoice.status === 'Paid'
                        ? 'text-emerald-500'
                        : selectedInvoice.status === 'Partially Paid'
                        ? 'text-amber-500'
                        : 'text-rose-500'
                    }
                  >
                    {selectedInvoice.status}
                  </span>
                </p>
                <p className="text-slate-400 mt-1">Due Date: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-xs border-collapse border-b border-slate-200 dark:border-slate-800">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-2">Item Details</th>
                  <th className="px-4 py-2 text-right">Quantity</th>
                  <th className="px-4 py-2 text-right">Unit Price</th>
                  <th className="px-4 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100 dark:border-slate-900">
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500">{item.quantity}</td>
                    <td className="px-4 py-3 text-right text-slate-500">${item.price.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-white">
                      ${item.total.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary Totals */}
            <div className="flex justify-end mt-6 text-xs">
              <div className="w-56 space-y-1.5 text-right font-semibold">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span>${selectedInvoice.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST ({taxRate}%):</span>
                  <span>${selectedInvoice.tax.toFixed(2)}</span>
                </div>
                {selectedInvoice.discount > 0 && (
                  <div className="flex justify-between text-rose-500">
                    <span>Discount:</span>
                    <span>-${selectedInvoice.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-slate-900 dark:text-white font-bold border-t border-slate-200 dark:border-slate-850 pt-2">
                  <span>Total Due:</span>
                  <span>${selectedInvoice.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mt-12 text-center text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-6">
              Thank you for choosing {company?.name}! If you have any inquiries regarding this document, contact accounting@bos.com.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
