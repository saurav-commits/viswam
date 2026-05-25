
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: "AIzaSyAW3xmD7mluNjlVjHF2ffbPO_79UnGsLTo",
  authDomain: "viswam-physics-4786c.firebaseapp.com",
  databaseURL: "https://viswam-physics-4786c-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "viswam-physics-4786c",
  storageBucket: "viswam-physics-4786c.firebasestorage.app",
  messagingSenderId: "381323962538",
  appId: "1:381323962538:web:a8ec5a3932aecc5059c8d3",
  measurementId: "G-WE6SFMPCKS"
};

// Singleton initialization for Next.js to prevent duplicate initialization during HMR
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
