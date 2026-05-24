
'use client';

/**
 * Unified Firebase Compatibility Bridge
 * Consolidates React hooks and Firebase instances into a single export hub.
 */

import { useState, useEffect } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { app, db, auth, storage } from './firebase/config';

// Standard Instance Exports
export { 
  app as default, 
  app, 
  db, 
  auth, 
  storage 
};

// --- REACT HOOKS (Durable Real-time Implementation) ---

export const useFirestore = () => db;

export const useAuth = () => auth;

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
