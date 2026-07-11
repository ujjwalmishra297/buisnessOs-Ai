import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, Search, Barcode, QrCode, Warehouse, Package, Boxes, LayoutGrid } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

export const Inventory = () => {
  const products = useStore((state) => state.products);
  const addItem = useStore((state) => state.addItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isScanOpen, setIsScanOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onSubmitProduct = async (data) => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const sku = `${data.category.substring(0, 3).toUpperCase()}-${data.name.substring(0, 3).toUpperCase()}-${randomSuffix}`;
    const barcodeVal = `890${randomSuffix}5678${Math.floor(10 + Math.random() * 90)}`;

    const newProduct = {
      name: data.name,
      sku,
      category: data.category,
      brand: data.brand,
      warehouse: data.warehouse,
      stock: Number(data.stock),
      minStock: Number(data.minStock),
      unitPrice: Number(data.unitPrice),
      costPrice: Number(data.costPrice),
      barcode: barcodeVal,
      qrCode: `QR-${sku}`,
    };

    try {
      await addItem('products', newProduct);
      setIsModalOpen(false);
      reset();
    } catch (e) {
      console.error(e);
    }
  };

  const columns = [
    { key: 'name', label: 'Item Name' },
    { key: 'sku', label: 'SKU Code' },
    { key: 'category', label: 'Category' },
    {
      key: 'stock',
      label: 'Stock Level',
      render: (row) => {
        const isLow = row.stock <= row.minStock;
        return (
          <div className="flex items-center space-x-2">
            <span className={`font-bold ${isLow ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>
              {row.stock}
            </span>
            {isLow && <Badge variant="danger">Low Stock</Badge>}
          </div>
        );
      },
    },
    { key: 'warehouse', label: 'Warehouse / Branch' },
    {
      key: 'unitPrice',
      label: 'Selling Price',
      render: (row) => `$${row.unitPrice.toFixed(2)}`,
    },
    {
      key: 'codes',
      label: 'Print Labels',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedProduct(row);
              setIsScanOpen(true);
            }}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <Barcode className="w-4 h-4" />
          </button>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          onClick={() => deleteItem('products', row.id)}
          className="text-xs text-rose-500 hover:underline hover:text-rose-600 transition-colors"
        >
          Remove
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Warehouse Inventory
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Catalog lists, stock level monitoring, barcode prints, and multi-depot trackers.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" icon={PlusCircle}>
          Add Product Item
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="glass" className="flex items-center space-x-4">
          <div className="p-3 bg-brand-500/10 text-brand-500 rounded-lg">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Items Cataloged</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{products.length} Products</h3>
          </div>
        </Card>

        <Card variant="glass" className="flex items-center space-x-4">
          <div className="p-3 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-lg">
            <Warehouse className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Depot Subdivisions</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">2 Warehouses</h3>
          </div>
        </Card>

        <Card variant="glass" className="flex items-center space-x-4">
          <div className="p-3 bg-rose-500/10 text-rose-500 rounded-lg">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Depleted Inventory</p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {products.filter((p) => p.stock <= p.minStock).length} Low Stock
            </h3>
          </div>
        </Card>
      </div>

      {/* Main Table */}
      <Card variant="glass">
        <Table
          columns={columns}
          data={products}
          searchPlaceholder="Search catalog by name, SKU or warehouse location..."
          searchKeys={['name', 'sku', 'warehouse', 'category']}
        />
      </Card>

      {/* Add Product Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Product Item">
        <form onSubmit={handleSubmit(onSubmitProduct)} className="space-y-4">
          <Input
            {...register('name', { required: 'Product name is required' })}
            label="Product Name"
            placeholder="e.g. Ergonomic Office Desk"
            error={errors.name}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              {...register('category', { required: 'Category is required' })}
              label="Category"
              options={[
                { value: 'Electronics', label: 'Electronics' },
                { value: 'Furniture', label: 'Furniture' },
                { value: 'Accessories', label: 'Office Accessories' },
              ]}
              error={errors.category}
            />
            <Input
              {...register('brand', { required: 'Brand is required' })}
              label="Brand / Manufacturer"
              placeholder="e.g. Helix"
              error={errors.brand}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              {...register('warehouse', { required: 'Warehouse location is required' })}
              label="Storage Depot"
              options={[
                { value: 'Headquarters', label: 'Main Headquarters' },
                { value: 'East Coast Hub', label: 'East Coast Distribution Hub' },
              ]}
              error={errors.warehouse}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                {...register('stock', { required: 'Required' })}
                label="Stock Level"
                type="number"
                error={errors.stock}
              />
              <Input
                {...register('minStock', { required: 'Required' })}
                label="Alert Min"
                type="number"
                error={errors.minStock}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              {...register('costPrice', { required: 'Cost price is required' })}
              label="Acquisition Cost ($)"
              type="number"
              step="0.01"
              error={errors.costPrice}
            />
            <Input
              {...register('unitPrice', { required: 'Selling price is required' })}
              label="Unit Sale Price ($)"
              type="number"
              step="0.01"
              error={errors.unitPrice}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Discard
            </Button>
            <Button type="submit">
              Register Item
            </Button>
          </div>
        </form>
      </Modal>

      {/* Barcode & QR code review overlay */}
      <Modal isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} title="Product Labels Details">
        {selectedProduct && (
          <div className="space-y-6 flex flex-col items-center justify-center p-4">
            <div className="text-center">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{selectedProduct.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">SKU: {selectedProduct.sku}</p>
            </div>

            {/* Simulated Barcode */}
            <div className="border border-slate-200/50 dark:border-slate-850 p-4 rounded-lg bg-white flex flex-col items-center justify-center">
              <div className="flex items-center space-x-[2px] h-12 bg-white px-2">
                {selectedProduct.barcode.split('').map((char, idx) => {
                  const width = char === '0' || char === '2' ? 'w-1' : char === '8' || char === '9' ? 'w-2.5' : 'w-[2px]';
                  const spacing = idx % 3 === 0 ? 'mr-[2px]' : '';
                  return <div key={idx} className={`bg-black h-full ${width} ${spacing}`} />;
                })}
              </div>
              <p className="text-[10px] text-black font-mono tracking-widest mt-1.5">{selectedProduct.barcode}</p>
            </div>

            {/* Simulated QR Code */}
            <div className="border border-slate-200/50 dark:border-slate-850 p-4 rounded-lg bg-white flex flex-col items-center justify-center">
              <div className="w-28 h-28 border border-slate-100 bg-white grid grid-cols-6 gap-[1.5px] p-2">
                {Array.from({ length: 36 }).map((_, idx) => {
                  const filled = idx % 2 === 0 || idx % 5 === 0 || idx < 6 || idx % 6 === 0;
                  return (
                    <div
                      key={idx}
                      className={`${filled ? 'bg-black' : 'bg-white'} rounded-[1px]`}
                    />
                  );
                })}
              </div>
              <p className="text-[10px] text-black font-mono mt-2 uppercase tracking-wide">
                {selectedProduct.qrCode}
              </p>
            </div>

            <Button onClick={() => setIsScanOpen(false)} variant="secondary">
              Close Preview
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Inventory;
