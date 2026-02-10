import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyD3fLKKyviUo8uMr-oCbL571wgvHm302dI',
  authDomain: 'paradise-th.firebaseapp.com',
  projectId: 'paradise-th',
  storageBucket: 'paradise-th.firebasestorage.app',
  messagingSenderId: '292823068946',
  appId: '1:292823068946:android:5cd8c752d4e5b5f7f903cb',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
