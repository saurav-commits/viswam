'use client';

/**
 * Unified Firebase Compatibility Bridge
 * Consolidates React hooks and Firebase instances into a single export hub.
 * Ensures compatibility with @/firebase imports across the application.
 */

import { useState, useEffect } from 'react';
import { onSnapshot, doc } from 'firebase/firestore';
import { app, db, auth, storage } from './firebase/config';

// Standard Instance Exports
export { 
  app as default, 
  app, 
  db, 
  auth, 
  storage 
};

// --- REAL-TIME REACTIVE HOOKS ---

/**
 * Returns the Firestore instance.
 */
export const useFirestore = () => db;

/**
 * Returns the Firebase Auth instance.
 */
export const useAuth = () => auth;

/**
 * Returns the Messaging instance (Compatibility Stub)
 */
export const useMessaging = () => {
  return null;
};

/**
 * Returns the current authenticated user state.
 */
export const useUser = () => {
  const [user, setUser] = useState(auth.currentUser);
  const [loading, setLoading] = useState(!auth.currentUser);

  useEffect(() => {
    return auth.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  return { user, data: user, loading };
};

/**
 * Subscribes to a Firestore collection query and returns real-time data.
 */
export const useCollection = (query) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(
      query, 
      (snap) => {
        setData(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Hook Subscription Error:", err);
        setError(err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [query]);

  return { data, loading, error };
};

/**
 * Subscribes to a Firestore document and returns real-time data.
 */
export const useDoc = (ref) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ref) {
      setLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? { id: snap.id, ...snap.data() } : null);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [ref]);

  return { data, loading };
};
