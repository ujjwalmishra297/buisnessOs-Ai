// Mock Database Service for offline testing, local persistence, and zero-config demos.
// Simulates Firestore collections in LocalStorage.

const INITIAL_COMPANIES = [
  {
    id: 'company-1',
    name: 'Acme Corp',
    domain: 'acme.com',
    logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
    branding: { primaryColor: '#6366f1', secondaryColor: '#06b6d4' },
    settings: {
      taxRate: 18, // GST 18%
      currency: 'USD',
      multipleWarehouses: true,
      branches: ['Headquarters', 'East Coast Hub'],
    },
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'company-2',
    name: 'TechVanguard',
    domain: 'techvanguard.com',
    logo: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=100&auto=format&fit=crop&q=60',
    branding: { primaryColor: '#8b5cf6', secondaryColor: '#f43f5e' },
    settings: {
      taxRate: 15,
      currency: 'EUR',
      multipleWarehouses: false,
      branches: ['Berlin Main'],
    },
    createdAt: '2026-02-15T00:00:00Z',
  },
];

const INITIAL_USERS = [
  {
    id: 'user-owner',
    uid: 'user-owner',
    email: 'owner@acme.com',
    displayName: 'Sarah Jenkins',
    role: 'Company Owner',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0199',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-01-01T10:00:00Z',
  },
  {
    id: 'user-accountant',
    uid: 'user-accountant',
    email: 'accountant@acme.com',
    displayName: 'David Miller',
    role: 'Accountant',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0233',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-01-10T11:00:00Z',
  },
  {
    id: 'user-hr',
    uid: 'user-hr',
    email: 'hr@acme.com',
    displayName: 'Sophia Alvarez',
    role: 'HR',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0188',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-01-12T09:30:00Z',
  },
  {
    id: 'user-inventory',
    uid: 'user-inventory',
    email: 'inventory@acme.com',
    displayName: 'Marcus Chen',
    role: 'Inventory Manager',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0277',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    id: 'user-employee',
    uid: 'user-employee',
    email: 'employee@acme.com',
    displayName: 'Alex Carter',
    role: 'Employee',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0399',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'user-manager',
    uid: 'user-manager',
    email: 'manager@acme.com',
    displayName: 'Emma Watson',
    role: 'Manager',
    companyId: 'company-1',
    phoneNumber: '+1 (555) 0411',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-01-05T09:00:00Z',
  },
  {
    id: 'user-tv-owner',
    uid: 'user-tv-owner',
    email: 'owner@techvanguard.com',
    displayName: 'Dieter Krause',
    role: 'Company Owner',
    companyId: 'company-2',
    phoneNumber: '+49 30 123456',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    emailVerified: true,
    createdAt: '2026-02-15T12:00:00Z',
  },
];

const INITIAL_CUSTOMERS = [
  { id: 'cust-1', companyId: 'company-1', name: 'Stark Industries', contactPerson: 'Pepper Potts', email: 'pepper@stark.com', phone: '+1-555-0800', status: 'Active', type: 'Customer', address: '10880 Malibu Point, CA', createdAt: '2026-01-05T00:00:00Z' },
  { id: 'cust-2', companyId: 'company-1', name: 'Wayne Enterprises', contactPerson: 'Lucius Fox', email: 'lfox@wayne.com', phone: '+1-555-0900', status: 'Active', type: 'Customer', address: '1007 Mountain Drive, Gotham', createdAt: '2026-01-10T00:00:00Z' },
  { id: 'cust-3', companyId: 'company-1', name: 'Oscorp Technologies', contactPerson: 'Harry Osborn', email: 'hosborn@oscorp.com', phone: '+1-555-0700', status: 'Lead', type: 'Customer', address: 'Times Square, NY', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'cust-4', companyId: 'company-2', name: 'Globex Corp', contactPerson: 'Hank Scorpio', email: 'hscorpio@globex.com', phone: '+49-40-7777', status: 'Active', type: 'Customer', address: 'Cypress Creek, OR', createdAt: '2026-02-20T00:00:00Z' },
];

const INITIAL_VENDORS = [
  { id: 'vend-1', companyId: 'company-1', name: 'Omni Consumer Products', contactPerson: 'Dick Jones', email: 'jones@ocp.com', phone: '+1-555-0600', status: 'Active', type: 'Vendor', address: 'Detroit, MI', createdAt: '2026-01-02T00:00:00Z' },
  { id: 'vend-2', companyId: 'company-1', name: 'Cyberdyne Systems', contactPerson: 'Miles Dyson', email: 'mdyson@cyberdyne.com', phone: '+1-555-0500', status: 'Active', type: 'Vendor', address: 'Sunnyvale, CA', createdAt: '2026-01-15T00:00:00Z' },
];

const INITIAL_PRODUCTS = [
  { id: 'prod-1', companyId: 'company-1', name: 'Quantum Laptop Pro', sku: 'LAP-QNT-001', category: 'Electronics', brand: 'Helix', warehouse: 'Headquarters', stock: 45, minStock: 10, unitPrice: 1499.99, costPrice: 850.00, barcode: '8901234567890', qrCode: 'QNT-LAP-PRO-1', createdAt: '2026-01-05T00:00:00Z' },
  { id: 'prod-2', companyId: 'company-1', name: 'Ultrawide Curved Monitor 38"', sku: 'MON-ULT-038', category: 'Electronics', brand: 'Helix', warehouse: 'Headquarters', stock: 24, minStock: 5, unitPrice: 799.99, costPrice: 420.00, barcode: '8901234567891', qrCode: 'MON-38-ULT', createdAt: '2026-01-05T00:00:00Z' },
  { id: 'prod-3', companyId: 'company-1', name: 'Mechanical Ergonomic Keyboard', sku: 'KEY-ERG-002', category: 'Accessories', brand: 'KeyForge', warehouse: 'East Coast Hub', stock: 120, minStock: 20, unitPrice: 189.99, costPrice: 90.00, barcode: '8901234567892', qrCode: 'KEY-ERG-MEC', createdAt: '2026-01-06T00:00:00Z' },
  { id: 'prod-4', companyId: 'company-1', name: 'Wireless Precision Mouse', sku: 'MOU-WRL-003', category: 'Accessories', brand: 'KeyForge', warehouse: 'East Coast Hub', stock: 8, minStock: 15, unitPrice: 99.99, costPrice: 45.00, barcode: '8901234567893', qrCode: 'MOU-PREC-WRL', createdAt: '2026-01-06T00:00:00Z' }, // Low stock (8 < 15)
  { id: 'prod-5', companyId: 'company-1', name: 'Ergonomic Mesh Chair v2', sku: 'CHR-ERG-002', category: 'Furniture', brand: 'SitWell', warehouse: 'Headquarters', stock: 15, minStock: 3, unitPrice: 349.99, costPrice: 180.00, barcode: '8901234567894', qrCode: 'CHR-ERG-V2', createdAt: '2026-01-10T00:00:00Z' },
];

const INITIAL_SALES = [
  { id: 'inv-1', companyId: 'company-1', invoiceNumber: 'INV-2026-001', customerId: 'cust-1', customerName: 'Stark Industries', date: '2026-06-01', dueDate: '2026-07-01', items: [{ productId: 'prod-1', name: 'Quantum Laptop Pro', quantity: 5, price: 1499.99, total: 7499.95 }, { productId: 'prod-2', name: 'Ultrawide Curved Monitor 38"', quantity: 2, price: 799.99, total: 1599.98 }], subtotal: 9099.93, tax: 1637.99, discount: 0, grandTotal: 10737.92, amountPaid: 10737.92, status: 'Paid', paymentMethod: 'Bank Transfer', createdAt: '2026-06-01T00:00:00Z' },
  { id: 'inv-2', companyId: 'company-1', invoiceNumber: 'INV-2026-002', customerId: 'cust-2', customerName: 'Wayne Enterprises', date: '2026-06-15', dueDate: '2026-07-15', items: [{ productId: 'prod-1', name: 'Quantum Laptop Pro', quantity: 10, price: 1499.99, total: 14999.90 }, { productId: 'prod-3', name: 'Mechanical Ergonomic Keyboard', quantity: 10, price: 189.99, total: 1899.90 }], subtotal: 16899.80, tax: 3041.96, discount: 500.00, grandTotal: 19441.76, amountPaid: 0, status: 'Unpaid', paymentMethod: '-', createdAt: '2026-06-15T00:00:00Z' },
  { id: 'inv-3', companyId: 'company-1', invoiceNumber: 'INV-2026-003', customerId: 'cust-1', customerName: 'Stark Industries', date: '2026-07-02', dueDate: '2026-08-02', items: [{ productId: 'prod-5', name: 'Ergonomic Mesh Chair v2', quantity: 4, price: 349.99, total: 1399.96 }], subtotal: 1399.96, tax: 251.99, discount: 0, grandTotal: 1651.95, amountPaid: 651.95, status: 'Partially Paid', paymentMethod: 'Credit Card', createdAt: '2026-07-02T00:00:00Z' },
];

const INITIAL_PURCHASES = [
  { id: 'pur-1', companyId: 'company-1', orderNumber: 'PO-2026-001', vendorId: 'vend-1', vendorName: 'Omni Consumer Products', date: '2026-05-10', items: [{ productId: 'prod-1', name: 'Quantum Laptop Pro', quantity: 20, costPrice: 850.00, total: 17000.00 }], subtotal: 17000.00, tax: 3060.00, grandTotal: 20060.00, status: 'Received', paymentStatus: 'Paid', createdAt: '2026-05-10T00:00:00Z' },
  { id: 'pur-2', companyId: 'company-1', orderNumber: 'PO-2026-002', vendorId: 'vend-2', vendorName: 'Cyberdyne Systems', date: '2026-06-20', items: [{ productId: 'prod-3', name: 'Mechanical Ergonomic Keyboard', quantity: 50, costPrice: 90.00, total: 4500.00 }], subtotal: 4500.00, tax: 810.00, grandTotal: 5310.00, status: 'Ordered', paymentStatus: 'Pending', createdAt: '2026-06-20T00:00:00Z' },
];

const INITIAL_TRANSACTIONS = [
  // Income from inv-1
  { id: 'tx-1', companyId: 'company-1', date: '2026-06-01', description: 'Payment received for INV-2026-001', category: 'Sales Revenue', type: 'Income', amount: 10737.92, accountId: 'bank-1', referenceId: 'inv-1', createdAt: '2026-06-01T00:00:00Z' },
  // Expense for pur-1
  { id: 'tx-2', companyId: 'company-1', date: '2026-05-11', description: 'Purchase Order PO-2026-001 payment', category: 'Cost of Goods Sold', type: 'Expense', amount: 20060.00, accountId: 'bank-1', referenceId: 'pur-1', createdAt: '2026-05-11T00:00:00Z' },
  // General operational expenses
  { id: 'tx-3', companyId: 'company-1', date: '2026-06-28', description: 'AWS Hosting Bill', category: 'Software/SaaS', type: 'Expense', amount: 450.00, accountId: 'bank-2', referenceId: '', createdAt: '2026-06-28T00:00:00Z' },
  { id: 'tx-4', companyId: 'company-1', date: '2026-06-30', description: 'Monthly Office Rental', category: 'Rent', type: 'Expense', amount: 3200.00, accountId: 'bank-1', referenceId: '', createdAt: '2026-06-30T00:00:00Z' },
  { id: 'tx-5', companyId: 'company-1', date: '2026-07-01', description: 'Salary Disbursement - June', category: 'Payroll Expense', type: 'Expense', amount: 15400.00, accountId: 'bank-1', referenceId: '', createdAt: '2026-07-01T00:00:00Z' },
  // Income from partially paid invoice
  { id: 'tx-6', companyId: 'company-1', date: '2026-07-02', description: 'Deposit for INV-2026-003', category: 'Sales Revenue', type: 'Income', amount: 651.95, accountId: 'bank-2', referenceId: 'inv-3', createdAt: '2026-07-02T00:00:00Z' },
];

const INITIAL_BANK_ACCOUNTS = [
  { id: 'bank-1', companyId: 'company-1', name: 'Silicon Valley Bank (Main Operational)', accountType: 'Checking', accountNumber: '******4829', balance: 145829.40, currency: 'USD' },
  { id: 'bank-2', companyId: 'company-1', name: 'Chase Merchant Account', accountType: 'Credit Card Hub', accountNumber: '******9102', balance: 34102.80, currency: 'USD' },
];

const INITIAL_EMPLOYEES = [
  { id: 'emp-1', companyId: 'company-1', userId: 'user-owner', name: 'Sarah Jenkins', department: 'Executive', designation: 'CEO & Founder', email: 'owner@acme.com', salary: 18000.00, status: 'Active', joinDate: '2026-01-01' },
  { id: 'emp-2', companyId: 'company-1', userId: 'user-accountant', name: 'David Miller', department: 'Finance', designation: 'Chief Accountant', email: 'accountant@acme.com', salary: 7500.00, status: 'Active', joinDate: '2026-01-10' },
  { id: 'emp-3', companyId: 'company-1', userId: 'user-hr', name: 'Sophia Alvarez', department: 'Human Resources', designation: 'HR Director', email: 'hr@acme.com', salary: 6800.00, status: 'Active', joinDate: '2026-01-12' },
  { id: 'emp-4', companyId: 'company-1', userId: 'user-inventory', name: 'Marcus Chen', department: 'Operations', designation: 'Logistics Supervisor', email: 'inventory@acme.com', salary: 5500.00, status: 'Active', joinDate: '2026-01-15' },
  { id: 'emp-5', companyId: 'company-1', userId: 'user-employee', name: 'Alex Carter', department: 'Engineering', designation: 'Senior Frontend Engineer', email: 'employee@acme.com', salary: 8500.00, status: 'Active', joinDate: '2026-02-01' },
  { id: 'emp-6', companyId: 'company-1', userId: 'user-manager', name: 'Emma Watson', department: 'Engineering', designation: 'Engineering Manager', email: 'manager@acme.com', salary: 11000.00, status: 'Active', joinDate: '2026-01-05' },
];

const INITIAL_ATTENDANCE = [
  { id: 'att-1', companyId: 'company-1', employeeId: 'emp-5', date: '2026-07-09', checkIn: '08:58 AM', checkOut: '05:30 PM', hoursWorked: 8.5, status: 'On Time' },
  { id: 'att-2', companyId: 'company-1', employeeId: 'emp-5', date: '2026-07-08', checkIn: '09:15 AM', checkOut: '06:00 PM', hoursWorked: 8.75, status: 'Late' },
  { id: 'att-3', companyId: 'company-1', employeeId: 'emp-5', date: '2026-07-10', checkIn: '08:45 AM', checkOut: '-', hoursWorked: 0, status: 'Present' }, // Checked in today
];

const INITIAL_LEAVES = [
  { id: 'leave-1', companyId: 'company-1', employeeId: 'emp-5', employeeName: 'Alex Carter', type: 'Sick Leave', startDate: '2026-06-12', endDate: '2026-06-13', totalDays: 2, reason: 'High fever', status: 'Approved', approvedBy: 'Sophia Alvarez' },
  { id: 'leave-2', companyId: 'company-1', employeeId: 'emp-5', employeeName: 'Alex Carter', type: 'Casual Leave', startDate: '2026-07-20', endDate: '2026-07-24', totalDays: 5, reason: 'Family vacation', status: 'Pending', approvedBy: '-' },
];

const INITIAL_PROJECTS = [
  { id: 'proj-1', companyId: 'company-1', name: 'BusinessOS v2 Portal', description: 'Next-gen enterprise dashboard architecture.', status: 'In Progress', progress: 65, client: 'Internal Product', dueDate: '2026-09-30', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'proj-2', companyId: 'company-1', name: 'Stark ERP Integration', description: 'Custom logistics hookup with Stark API endpoints.', status: 'Planning', progress: 10, client: 'Stark Industries', dueDate: '2026-11-15', createdAt: '2026-06-01T00:00:00Z' },
];

const INITIAL_TASKS = [
  { id: 'task-1', companyId: 'company-1', projectId: 'proj-1', name: 'Implement Framer Motion transitions', description: 'Add beautiful glass-card and page entrance animations.', status: 'in-progress', priority: 'High', assignee: 'Alex Carter', assigneeAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=50&auto=format&fit=crop&q=80', dueDate: '2026-07-15' },
  { id: 'task-2', companyId: 'company-1', projectId: 'proj-1', name: 'Setup multi-tenant mock DB persistence', description: 'Configure state slice loaders for LocalStorage fallbacks.', status: 'done', priority: 'Urgent', assignee: 'Sarah Jenkins', assigneeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&auto=format&fit=crop&q=80', dueDate: '2026-07-09' },
  { id: 'task-3', companyId: 'company-1', projectId: 'proj-1', name: 'Design general ledger accounting tables', description: 'Create dynamic balance sheet and trail statements.', status: 'todo', priority: 'Medium', assignee: 'David Miller', assigneeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&auto=format&fit=crop&q=80', dueDate: '2026-07-25' },
  { id: 'task-4', companyId: 'company-1', projectId: 'proj-2', name: 'Review Stark security handshake', description: 'Audit public keys and client payload hashes.', status: 'todo', priority: 'High', assignee: 'Emma Watson', assigneeAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&auto=format&fit=crop&q=80', dueDate: '2026-08-01' },
];

const INITIAL_NOTIFICATIONS = [
  { id: 'notif-1', companyId: 'company-1', type: 'Low Stock', message: 'Warning: Wireless Precision Mouse is down to 8 units.', read: false, createdAt: '2026-07-10T00:05:00Z' },
  { id: 'notif-2', companyId: 'company-1', type: 'Invoice', message: 'Invoice INV-2026-002 has passed its emission threshold.', read: true, createdAt: '2026-07-09T14:30:00Z' },
  { id: 'notif-3', companyId: 'company-1', type: 'Leave', message: 'Alex Carter requested Casual Leave for 5 days.', read: false, createdAt: '2026-07-09T18:22:00Z' },
];

const INITIAL_AUDIT_LOGS = [
  { id: 'log-1', companyId: 'company-1', userId: 'user-owner', userName: 'Sarah Jenkins', action: 'CREATE_INVOICE', details: 'Created INV-2026-003 for Stark Industries', ipAddress: '192.168.1.102', timestamp: '2026-07-02T10:00:00Z' },
  { id: 'log-2', companyId: 'company-1', userId: 'user-hr', userName: 'Sophia Alvarez', action: 'APPROVE_LEAVE', details: 'Approved Sick Leave request for Alex Carter', ipAddress: '192.168.1.105', timestamp: '2026-06-14T09:00:00Z' },
  { id: 'log-3', companyId: 'company-1', userId: 'user-inventory', userName: 'Marcus Chen', action: 'STOCK_UPDATE', details: 'Updated stock of Wireless Precision Mouse from 12 to 8 units', ipAddress: '192.168.1.107', timestamp: '2026-07-10T00:04:45Z' },
];

class MockDataService {
  constructor() {
    this.init();
  }

  init() {
    this._checkAndSet('companies', INITIAL_COMPANIES);
    this._checkAndSet('users', INITIAL_USERS);
    this._checkAndSet('customers', INITIAL_CUSTOMERS);
    this._checkAndSet('vendors', INITIAL_VENDORS);
    this._checkAndSet('products', INITIAL_PRODUCTS);
    this._checkAndSet('sales', INITIAL_SALES);
    this._checkAndSet('purchases', INITIAL_PURCHASES);
    this._checkAndSet('transactions', INITIAL_TRANSACTIONS);
    this._checkAndSet('bankAccounts', INITIAL_BANK_ACCOUNTS);
    this._checkAndSet('employees', INITIAL_EMPLOYEES);
    this._checkAndSet('attendance', INITIAL_ATTENDANCE);
    this._checkAndSet('leaves', INITIAL_LEAVES);
    this._checkAndSet('projects', INITIAL_PROJECTS);
    this._checkAndSet('tasks', INITIAL_TASKS);
    this._checkAndSet('notifications', INITIAL_NOTIFICATIONS);
    this._checkAndSet('auditLogs', INITIAL_AUDIT_LOGS);
  }

  _checkAndSet(key, initialData) {
    if (!localStorage.getItem(`bos_${key}`)) {
      localStorage.setItem(`bos_${key}`, JSON.stringify(initialData));
    }
  }

  _getData(key) {
    return JSON.parse(localStorage.getItem(`bos_${key}`) || '[]');
  }

  _setData(key, data) {
    localStorage.setItem(`bos_${key}`, JSON.stringify(data));
  }

  // Simulated Async operations for API feel
  async getDocs(collection, companyId, queryFilters = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let items = this._getData(collection);
        if (companyId) {
          items = items.filter((item) => item.companyId === companyId);
        }
        // Basic filtering
        Object.keys(queryFilters).forEach((filterKey) => {
          items = items.filter((item) => item[filterKey] === queryFilters[filterKey]);
        });
        resolve(items);
      }, 150);
    });
  }

  async addDoc(collection, data) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const items = this._getData(collection);
        const newDoc = {
          id: `${collection.substring(0, 3)}-${Date.now()}`,
          createdAt: new Date().toISOString(),
          ...data,
        };
        items.push(newDoc);
        this._setData(collection, items);

        // Auto audit log for state actions
        if (collection !== 'auditLogs' && collection !== 'notifications') {
          this.logActivity(
            data.companyId,
            data.userId || 'system',
            data.userName || 'System Action',
            `ADD_${collection.toUpperCase()}`,
            `Added document into ${collection} with ID: ${newDoc.id}`
          );
        }

        resolve(newDoc);
      }, 150);
    });
  }

  async updateDoc(collection, docId, data) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const items = this._getData(collection);
        const index = items.findIndex((item) => item.id === docId);
        if (index === -1) return reject(new Error('Document not found'));

        const updatedDoc = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        items[index] = updatedDoc;
        this._setData(collection, items);

        if (collection !== 'auditLogs' && collection !== 'notifications') {
          this.logActivity(
            updatedDoc.companyId,
            data.userId || 'system',
            data.userName || 'System Action',
            `UPDATE_${collection.toUpperCase()}`,
            `Updated document in ${collection} ID: ${docId}`
          );
        }

        resolve(updatedDoc);
      }, 150);
    });
  }

  async deleteDoc(collection, docId, companyId, userId, userName) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const items = this._getData(collection);
        const index = items.findIndex((item) => item.id === docId);
        if (index === -1) return reject(new Error('Document not found'));

        const deletedDoc = items[index];
        const newItems = items.filter((item) => item.id !== docId);
        this._setData(collection, newItems);

        this.logActivity(
          companyId,
          userId || 'system',
          userName || 'System Action',
          `DELETE_${collection.toUpperCase()}`,
          `Deleted document in ${collection} ID: ${docId}`
        );

        resolve(deletedDoc);
      }, 150);
    });
  }

  async logActivity(companyId, userId, userName, action, details) {
    const logs = this._getData('auditLogs');
    const newLog = {
      id: `log-${Date.now()}`,
      companyId,
      userId,
      userName,
      action,
      details,
      ipAddress: '127.0.0.1 (Local Session)',
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    this._setData('auditLogs', logs.slice(0, 100)); // Cap logs at 100 items
  }

  // Specialized Auth Operations
  async loginMockUser(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = this._getData('users');
        const user = users.find((u) => u.email === email);
        if (user) {
          // In mock mode, we accept any matching email
          resolve(user);
        } else {
          reject(new Error('Invalid email or user credentials.'));
        }
      }, 300);
    });
  }

  async registerMockUser(email, password, displayName, role, companyName) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Create Company
        const companyId = `company-${Date.now()}`;
        const newCompany = {
          id: companyId,
          name: companyName,
          domain: email.split('@')[1] || 'domain.com',
          logo: '',
          branding: { primaryColor: '#6366f1', secondaryColor: '#06b6d4' },
          settings: { taxRate: 18, currency: 'USD', multipleWarehouses: true, branches: ['Headquarters'] },
          createdAt: new Date().toISOString(),
        };

        const companies = this._getData('companies');
        companies.push(newCompany);
        this._setData('companies', companies);

        // Create User
        const newUser = {
          id: `user-${Date.now()}`,
          uid: `user-${Date.now()}`,
          email,
          displayName,
          role,
          companyId,
          phoneNumber: '',
          avatar: '',
          emailVerified: true,
          createdAt: new Date().toISOString(),
        };

        const users = this._getData('users');
        users.push(newUser);
        this._setData('users', users);

        // Set Initial Employees Profile
        const newEmployee = {
          id: `emp-${Date.now()}`,
          companyId,
          userId: newUser.uid,
          name: displayName,
          department: 'Executive',
          designation: role,
          email,
          salary: 10000.00,
          status: 'Active',
          joinDate: new Date().toISOString().split('T')[0],
        };
        const employees = this._getData('employees');
        employees.push(newEmployee);
        this._setData('employees', employees);

        resolve(newUser);
      }, 400);
    });
  }
}

export const mockDB = new MockDataService();
export default mockDB;
