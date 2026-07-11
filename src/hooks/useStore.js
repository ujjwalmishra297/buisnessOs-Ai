import { create } from 'zustand';
import { apiService } from '../services/apiService';

export const useStore = create((set, get) => ({
  // --- STATE ---
  user: JSON.parse(localStorage.getItem('bos_active_user') || 'null'),
  company: null,
  theme: localStorage.getItem('bos_theme') || 'dark', // Premium dark mode by default
  loading: false,
  error: null,
  toasts: [], // Real-time notification toasts

  // Tenant Collections
  customers: [],
  vendors: [],
  products: [],
  sales: [],
  purchases: [],
  transactions: [],
  bankAccounts: [],
  employees: [],
  attendance: [],
  leaves: [],
  projects: [],
  tasks: [],
  notifications: [],
  auditLogs: [],
  settings: null,

  // --- ACTIONS ---

  // Toast System
  addToast: (message, type = 'info') => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Theme Action
  setTheme: (theme) => {
    localStorage.setItem('bos_theme', theme);
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    set({ theme });
  },

  initTheme: () => {
    const theme = get().theme;
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
  },

  // Authentication Actions
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const userProfile = await apiService.login(email, password);
      localStorage.setItem('bos_active_user', JSON.stringify(userProfile));
      set({ user: userProfile, loading: false });
      get().addToast(`Welcome back, ${userProfile.displayName}!`, 'success');
      await get().fetchAllTenantData();
    } catch (err) {
      set({ error: err.message, loading: false });
      get().addToast(err.message, 'error');
      throw err;
    }
  },

  register: async (email, password, displayName, role, companyName) => {
    set({ loading: true, error: null });
    try {
      const userProfile = await apiService.register(
        email,
        password,
        displayName,
        role,
        companyName
      );
      localStorage.setItem('bos_active_user', JSON.stringify(userProfile));
      set({ user: userProfile, loading: false });
      get().addToast(`Company and Owner Registered Successfully!`, 'success');
      await get().fetchAllTenantData();
    } catch (err) {
      set({ error: err.message, loading: false });
      get().addToast(err.message, 'error');
      throw err;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await apiService.logout();
      localStorage.removeItem('bos_active_user');
      set({
        user: null,
        company: null,
        loading: false,
        customers: [],
        vendors: [],
        products: [],
        sales: [],
        purchases: [],
        transactions: [],
        bankAccounts: [],
        employees: [],
        attendance: [],
        leaves: [],
        projects: [],
        tasks: [],
        notifications: [],
        auditLogs: [],
      });
      get().addToast('Logged out successfully.', 'info');
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // Update User Profile
  updateProfile: async (data) => {
    const { user } = get();
    if (!user) return;
    set({ loading: true });
    try {
      const updatedUser = await apiService.updateDocument('users', user.id, data);
      localStorage.setItem('bos_active_user', JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      get().addToast('Profile updated successfully!', 'success');
    } catch (err) {
      set({ error: err.message, loading: false });
      get().addToast(err.message, 'error');
    }
  },

  // Multi-Tenant Data Fetch
  fetchAllTenantData: async () => {
    const { user } = get();
    if (!user || !user.companyId) return;

    set({ loading: true });
    try {
      // Fetch Company details
      const companies = await apiService.getDocuments('companies', null, { id: user.companyId });
      const currentCompany = companies[0] || null;

      // Fetch other collections
      const [
        customers,
        vendors,
        products,
        sales,
        purchases,
        transactions,
        bankAccounts,
        employees,
        attendance,
        leaves,
        projects,
        tasks,
        notifications,
        auditLogs,
      ] = await Promise.all([
        apiService.getDocuments('customers', user.companyId),
        apiService.getDocuments('vendors', user.companyId),
        apiService.getDocuments('products', user.companyId),
        apiService.getDocuments('sales', user.companyId),
        apiService.getDocuments('purchases', user.companyId),
        apiService.getDocuments('transactions', user.companyId),
        apiService.getDocuments('bankAccounts', user.companyId),
        apiService.getDocuments('employees', user.companyId),
        apiService.getDocuments('attendance', user.companyId),
        apiService.getDocuments('leaves', user.companyId),
        apiService.getDocuments('projects', user.companyId),
        apiService.getDocuments('tasks', user.companyId),
        apiService.getDocuments('notifications', user.companyId),
        apiService.getDocuments('auditLogs', user.companyId),
      ]);

      set({
        company: currentCompany,
        customers,
        vendors,
        products,
        sales,
        purchases,
        transactions,
        bankAccounts,
        employees,
        attendance,
        leaves,
        projects,
        tasks,
        notifications,
        auditLogs,
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
      get().addToast('Error loading enterprise workspace details.', 'error');
    }
  },

  // --- CRUD ACTIONS FOR COMPONENTS ---

  addItem: async (collectionName, itemData) => {
    const { user } = get();
    if (!user) return;

    const dataWithTenant = {
      ...itemData,
      companyId: user.companyId,
      userId: user.uid,
      userName: user.displayName,
    };

    try {
      const newItem = await apiService.createDocument(collectionName, dataWithTenant);
      set((state) => ({
        [collectionName]: [newItem, ...state[collectionName]],
      }));
      get().addToast(`Record added to ${collectionName} successfully.`, 'success');
      return newItem;
    } catch (err) {
      get().addToast(err.message, 'error');
      throw err;
    }
  },

  updateItem: async (collectionName, itemId, itemData) => {
    const { user } = get();
    if (!user) return;

    const dataWithUser = {
      ...itemData,
      userId: user.uid,
      userName: user.displayName,
    };

    try {
      const updatedItem = await apiService.updateDocument(collectionName, itemId, dataWithUser);
      set((state) => ({
        [collectionName]: state[collectionName].map((item) =>
          item.id === itemId ? updatedItem : item
        ),
      }));
      get().addToast(`Record updated successfully.`, 'success');
      return updatedItem;
    } catch (err) {
      get().addToast(err.message, 'error');
      throw err;
    }
  },

  deleteItem: async (collectionName, itemId) => {
    const { user } = get();
    if (!user) return;

    try {
      await apiService.deleteDocument(
        collectionName,
        itemId,
        user.companyId,
        user.uid,
        user.displayName
      );
      set((state) => ({
        [collectionName]: state[collectionName].filter((item) => item.id !== itemId),
      }));
      get().addToast(`Record removed from ${collectionName}.`, 'info');
    } catch (err) {
      get().addToast(err.message, 'error');
      throw err;
    }
  },

  updateCompanySettings: async (settingsData) => {
    const { user, company } = get();
    if (!user || !company) return;

    try {
      const updatedCompany = await apiService.updateDocument('companies', company.id, {
        settings: { ...company.settings, ...settingsData },
      });
      set({ company: updatedCompany });
      get().addToast('Company configurations saved.', 'success');
    } catch (err) {
      get().addToast(err.message, 'error');
    }
  },
}));
