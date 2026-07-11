import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { PlusCircle, ShoppingBag, Trash2, ArrowLeft, Plus } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';

export const Purchase = () => {
  const purchases = useStore((state) => state.purchases);
  const vendors = useStore((state) => state.vendors);
  const products = useStore((state) => state.products);

  const addItem = useStore((state) => state.addItem);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [activeView, setActiveView] = useState('list'); // list | create

  const { register, control, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      vendorId: '',
      date: new Date().toISOString().split('T')[0],
      items: [{ productId: '', quantity: 1, costPrice: 0 }],
      paymentStatus: 'Pending',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchItems = watch('items');

  const handleProductChange = (index, productId) => {
    const selectedProd = products.find((p) => p.id === productId);
    if (selectedProd) {
      setValue(`items.${index}.costPrice`, selectedProd.costPrice);
    }
  };

  const subtotal = watchItems.reduce((sum, item) => {
    const qty = Number(item.quantity || 0);
    const cost = Number(item.costPrice || 0);
    return sum + qty * cost;
  }, 0);

  const grandTotal = subtotal; // Simpler purchase PO calculation

  const onSubmitPurchase = async (data) => {
    const selectedVendor = vendors.find((v) => v.id === data.vendorId);
    const purchaseItems = data.items.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: prod ? prod.name : 'Unknown Product',
        quantity: Number(item.quantity),
        costPrice: Number(item.costPrice),
        total: Number(item.quantity) * Number(item.costPrice),
      };
    });

    const newPurchase = {
      orderNumber: `PO-${Date.now().toString().slice(-6)}`,
      vendorId: data.vendorId,
      vendorName: selectedVendor ? selectedVendor.name : 'Unknown Supplier',
      date: data.date,
      items: purchaseItems,
      subtotal,
      grandTotal,
      status: 'Received', // Receive products immediately for simplicity
      paymentStatus: data.paymentStatus,
    };

    try {
      // Create PO record
      await addItem('purchases', newPurchase);

      // Increment inventory stocks (items received)
      for (const item of purchaseItems) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod) {
          await updateItem('products', prod.id, {
            ...prod,
            stock: prod.stock + item.quantity,
          });
        }
      }

      // Record operational expense transaction if fully or partially paid
      if (data.paymentStatus === 'Paid') {
        await addItem('transactions', {
          date: data.date,
          description: `Supplier payment for Purchase Order ${newPurchase.orderNumber}`,
          category: 'Cost of Goods Sold',
          type: 'Expense',
          amount: grandTotal,
          accountId: 'bank-1', // Silicon Valley Bank checking account
          referenceId: '',
        });
      }

      reset();
      setActiveView('list');
    } catch (e) {
      console.error(e);
    }
  };

  const columns = [
    { key: 'orderNumber', label: 'Order Number' },
    { key: 'vendorName', label: 'Supplier / Vendor' },
    { key: 'date', label: 'Order Date' },
    {
      key: 'grandTotal',
      label: 'Grand Total',
      render: (row) => `$${row.grandTotal.toFixed(2)}`,
    },
    {
      key: 'status',
      label: 'Order Status',
      render: (row) => <Badge variant="success">{row.status}</Badge>,
    },
    {
      key: 'paymentStatus',
      label: 'Payment Status',
      render: (row) => {
        const variant = row.paymentStatus === 'Paid' ? 'success' : 'warning';
        return <Badge variant={variant}>{row.paymentStatus}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          onClick={() => deleteItem('purchases', row.id)}
          className="text-xs text-rose-500 hover:underline"
        >
          Remove
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {activeView === 'list' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
                Purchases & Procurements
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Supply chains, vendor procurement, and purchase logging.
              </p>
            </div>
            <Button onClick={() => setActiveView('create')} variant="primary" icon={PlusCircle}>
              Record Purchase Order
            </Button>
          </div>

          <Card variant="glass">
            <Table
              columns={columns}
              data={purchases}
              searchPlaceholder="Search purchases..."
              searchKeys={['orderNumber', 'vendorName', 'paymentStatus']}
            />
          </Card>
        </>
      )}

      {activeView === 'create' && (
        <div className="space-y-6">
          <div className="flex items-center space-x-2.5">
            <Button onClick={() => setActiveView('list')} variant="secondary" size="sm" icon={ArrowLeft}>
              Back to purchases
            </Button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
              New Purchase Order
            </h1>
          </div>

          <Card variant="glass">
            <form onSubmit={handleSubmit(onSubmitPurchase)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Select
                  {...register('vendorId', { required: 'Vendor is required' })}
                  label="Select Supplier / Vendor"
                  options={[
                    { value: '', label: 'Choose supplier...' },
                    ...vendors.map((v) => ({ value: v.id, label: v.name })),
                  ]}
                  error={errors.vendorId}
                />
                <Input
                  {...register('date')}
                  label="Purchase Date"
                  type="date"
                  error={errors.date}
                />
                <Select
                  {...register('paymentStatus')}
                  label="Payment Status"
                  options={[
                    { value: 'Pending', label: 'Pending Settlement' },
                    { value: 'Paid', label: 'Settled / Paid' },
                  ]}
                />
              </div>

              {/* Items list */}
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Acquisition Items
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
                        {...register(`items.${index}.costPrice`, { required: 'Required' })}
                        type="number"
                        step="0.01"
                        label={index === 0 ? 'Cost Price ($)' : ''}
                      />
                    </div>
                    <div>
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
                  onClick={() => append({ productId: '', quantity: 1, costPrice: 0 })}
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                >
                  Add Row
                </Button>
              </div>

              <div className="flex justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-6">
                <span className="text-sm font-semibold text-slate-500">
                  Sum Total Purchase Cost:
                </span>
                <span className="text-xl font-bold text-slate-900 dark:text-white font-display">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-end space-x-3">
                <Button variant="secondary" onClick={() => setActiveView('list')}>
                  Discard
                </Button>
                <Button type="submit" variant="primary">
                  Verify & Import Goods
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Purchase;
