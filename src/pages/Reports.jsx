import React, { useState } from 'react';
import { FileSpreadsheet, Download, RefreshCw, BarChart2 } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';

export const Reports = () => {
  const sales = useStore((state) => state.sales);
  const products = useStore((state) => state.products);
  const transactions = useStore((state) => state.transactions);
  const employees = useStore((state) => state.employees);

  const [reportType, setReportType] = useState('sales');

  // CSV Generator Helper (pure JS browser utility)
  const handleExportCSV = () => {
    let headers = [];
    let rows = [];
    let fileName = `BusinessOS_${reportType}_Report.csv`;

    if (reportType === 'sales') {
      headers = ['Invoice Number', 'Customer Name', 'Date', 'Subtotal', 'Tax', 'Discount', 'Grand Total', 'Status'];
      rows = sales.map((s) => [
        s.invoiceNumber,
        s.customerName,
        s.date,
        s.subtotal.toFixed(2),
        s.tax.toFixed(2),
        s.discount.toFixed(2),
        s.grandTotal.toFixed(2),
        s.status,
      ]);
    } else if (reportType === 'inventory') {
      headers = ['SKU', 'Product Name', 'Category', 'Stock Level', 'Min Stock Level', 'Cost Price', 'Selling Price', 'Warehouse'];
      rows = products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.stock,
        p.minStock,
        p.costPrice.toFixed(2),
        p.unitPrice.toFixed(2),
        p.warehouse,
      ]);
    } else if (reportType === 'accounting') {
      headers = ['Transaction Date', 'Description', 'Category', 'Type', 'Amount'];
      rows = transactions.map((t) => [
        t.date,
        t.description,
        t.category,
        t.type,
        t.amount.toFixed(2),
      ]);
    } else if (reportType === 'hr') {
      headers = ['Name', 'Department', 'Designation', 'Email', 'Monthly Salary', 'Status', 'Join Date'];
      rows = employees.map((e) => [
        e.name,
        e.department,
        e.designation,
        e.email,
        e.salary.toFixed(2),
        e.status,
        e.joinDate,
      ]);
    }

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Aggregated data views for previewing reports
  const getPreviewColumns = () => {
    if (reportType === 'sales') {
      return [
        { key: 'invoiceNumber', label: 'Invoice #' },
        { key: 'customerName', label: 'Customer Name' },
        { key: 'date', label: 'Emission Date' },
        { key: 'grandTotal', label: 'Grand Total', render: (row) => `$${row.grandTotal.toFixed(2)}` },
        { key: 'status', label: 'Payment Status', render: (row) => <Badge variant={row.status === 'Paid' ? 'success' : 'warning'}>{row.status}</Badge> },
      ];
    } else if (reportType === 'inventory') {
      return [
        { key: 'sku', label: 'SKU Code' },
        { key: 'name', label: 'Item Name' },
        { key: 'stock', label: 'Stock Level' },
        { key: 'unitPrice', label: 'Selling Price', render: (row) => `$${row.unitPrice.toFixed(2)}` },
        { key: 'warehouse', label: 'Storage Depot' },
      ];
    } else if (reportType === 'accounting') {
      return [
        { key: 'date', label: 'Transaction Date' },
        { key: 'description', label: 'Description' },
        { key: 'type', label: 'Flow Type', render: (row) => <Badge variant={row.type === 'Income' ? 'success' : 'danger'}>{row.type}</Badge> },
        { key: 'amount', label: 'Amount', render: (row) => `$${row.amount.toFixed(2)}` },
      ];
    } else {
      return [
        { key: 'name', label: 'Staff Name' },
        { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' },
        { key: 'salary', label: 'Monthly Salary', render: (row) => `$${row.salary.toLocaleString()}` },
      ];
    }
  };

  const getPreviewData = () => {
    if (reportType === 'sales') return sales;
    if (reportType === 'inventory') return products;
    if (reportType === 'accounting') return transactions;
    return employees;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
            Reports & Analytics Exporter
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Generate and export ledger sheets, payroll, inventory catalogs, and invoice statements.
          </p>
        </div>
        <Button onClick={handleExportCSV} variant="primary" icon={Download}>
          Export CSV Spreadsheet
        </Button>
      </div>

      {/* Selector Widget */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold text-slate-450 uppercase tracking-wide">
          Select Target Module Report:
        </label>
        <select
          value={reportType}
          onChange={(e) => setReportType(e.target.value)}
          className="rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white px-3.5 py-2 font-semibold outline-none focus:ring-2 focus:ring-brand-500/25"
        >
          <option value="sales">Sales Invoice Statement</option>
          <option value="inventory">Warehouse Inventory Catalog</option>
          <option value="accounting">Transactions Cash Book Ledger</option>
          <option value="hr">Roster Employees Payroll</option>
        </select>
      </div>

      {/* Preview Card */}
      <Card variant="glass">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 font-display flex items-center">
          <BarChart2 className="w-4 h-4 mr-2 text-brand-500" />
          Live Spreadsheet Preview
        </h3>
        <Table
          columns={getPreviewColumns()}
          data={getPreviewData()}
          searchPlaceholder="Filter columns..."
          searchKeys={['name', 'customerName', 'invoiceNumber', 'sku', 'description', 'department']}
        />
      </Card>
    </div>
  );
};

export default Reports;
