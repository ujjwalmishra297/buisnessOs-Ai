import { isFirebaseConfigured, auth, db } from '../firebase/config';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged as fbOnAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { mockDB } from './mockDataService';

class ApiService {
  // --- AUTH SERVICES ---

  async login(email, password) {
    if (isFirebaseConfigured) {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (!userDoc.exists()) {
        throw new Error('User record not found in database.');
      }
      return userDoc.data();
    } else {
      return mockDB.loginMockUser(email, password);
    }
  }

  async register(email, password, displayName, role, companyName) {
    if (isFirebaseConfigured) {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // Create company document
      const companyRef = doc(collection(db, 'companies'));
      const companyId = companyRef.id;
      const companyData = {
        id: companyId,
        name: companyName,
        domain: email.split('@')[1] || 'domain.com',
        logo: '',
        branding: { primaryColor: '#6366f1', secondaryColor: '#06b6d4' },
        settings: {
          taxRate: 18,
          currency: 'USD',
          multipleWarehouses: true,
          branches: ['Headquarters'],
        },
        createdAt: new Date().toISOString(),
      };
      await setDoc(companyRef, companyData);

      // Create user document
      const userData = {
        id: uid,
        uid: uid,
        email,
        displayName,
        role,
        companyId,
        phoneNumber: '',
        avatar: '',
        emailVerified: false,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', uid), userData);

      // Update Auth Profile
      await updateProfile(userCredential.user, { displayName });

      // Create employee record
      const empRef = doc(collection(db, 'employees'));
      const employeeData = {
        id: empRef.id,
        companyId,
        userId: uid,
        name: displayName,
        department: 'Executive',
        designation: role,
        email,
        salary: 10000.00,
        status: 'Active',
        joinDate: new Date().toISOString().split('T')[0],
      };
      await setDoc(empRef, employeeData);

      return userData;
    } else {
      return mockDB.registerMockUser(email, password, displayName, role, companyName);
    }
  }

  async logout() {
    if (isFirebaseConfigured) {
      await signOut(auth);
    }
    return true;
  }

  onAuthStateChange(callback) {
    if (isFirebaseConfigured) {
      return fbOnAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
            if (userDoc.exists()) {
              callback(userDoc.data());
            } else {
              callback(null);
            }
          } catch (e) {
            console.error('Error fetching authenticated user details', e);
            callback(null);
          }
        } else {
          callback(null);
        }
      });
    } else {
      // Mock persistent auth check: read from session/local storage
      const activeUser = JSON.parse(localStorage.getItem('bos_active_user') || 'null');
      callback(activeUser);
      // Return a mock unsubscribe function
      return () => {};
    }
  }

  // --- FIRESTORE CRUD SERVICES ---

  async getDocuments(collectionName, companyId, queryFilters = {}) {
    if (isFirebaseConfigured) {
      const colRef = collection(db, collectionName);
      let q = query(colRef, where('companyId', '==', companyId));

      // Append filters
      Object.keys(queryFilters).forEach((key) => {
        q = query(q, where(key, '==', queryFilters[key]));
      });

      const querySnapshot = await getDocs(q);
      const docs = [];
      querySnapshot.forEach((d) => {
        docs.push({ id: d.id, ...d.data() });
      });
      return docs;
    } else {
      return mockDB.getDocs(collectionName, companyId, queryFilters);
    }
  }

  async createDocument(collectionName, data) {
    if (isFirebaseConfigured) {
      const colRef = collection(db, collectionName);
      const docRef = await addDoc(colRef, {
        ...data,
        createdAt: new Date().toISOString(),
      });
      const id = docRef.id;

      // Update document to save ID internally as well
      await updateDoc(docRef, { id });

      // Audit Log
      if (collectionName !== 'auditLogs' && collectionName !== 'notifications') {
        await this.logActivity(
          data.companyId,
          data.userId || 'system',
          data.userName || 'System User',
          `ADD_${collectionName.toUpperCase()}`,
          `Added document in ${collectionName} with ID: ${id}`
        );
      }

      return { id, ...data };
    } else {
      return mockDB.addDoc(collectionName, data);
    }
  }

  async updateDocument(collectionName, docId, data) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      });

      // Audit Log
      if (collectionName !== 'auditLogs' && collectionName !== 'notifications') {
        await this.logActivity(
          data.companyId,
          data.userId || 'system',
          data.userName || 'System User',
          `UPDATE_${collectionName.toUpperCase()}`,
          `Updated document in ${collectionName} with ID: ${docId}`
        );
      }

      return { id: docId, ...data };
    } else {
      return mockDB.updateDoc(collectionName, docId, data);
    }
  }

  async deleteDocument(collectionName, docId, companyId, userId, userName) {
    if (isFirebaseConfigured) {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);

      // Audit Log
      await this.logActivity(
        companyId,
        userId || 'system',
        userName || 'System User',
        `DELETE_${collectionName.toUpperCase()}`,
        `Deleted document in ${collectionName} with ID: ${docId}`
      );

      return { id: docId };
    } else {
      return mockDB.deleteDoc(collectionName, docId, companyId, userId, userName);
    }
  }

  async logActivity(companyId, userId, userName, action, details) {
    if (isFirebaseConfigured) {
      const logRef = collection(db, 'auditLogs');
      await addDoc(logRef, {
        companyId,
        userId,
        userName,
        action,
        details,
        ipAddress: 'Firebase API Client',
        timestamp: new Date().toISOString(),
      });
    } else {
      await mockDB.logActivity(companyId, userId, userName, action, details);
    }
  }
}

export const apiService = new ApiService();
export default apiService;
