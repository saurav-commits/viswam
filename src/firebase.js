
'use client';

/**
 * Unified Firebase Compatibility Bridge
 * 
 * This file resolves naming collisions between the "firebase.js" file and the "firebase/" 
 * directory, ensuring that both raw Firebase instances (db, auth, storage) and 
 * custom React hooks (useFirestore, useUser, etc.) are correctly exported for the 
 * entire application.
 */

import { app, db, auth, storage } from './firebase/config';
import { useUser as useUserHook } from './firebase/auth/use-user';
import { useCollection as useCollectionHook } from './firebase/firestore/use-collection';
import { useDoc as useDocHook } from './firebase/firestore/use-doc';
import { useFirestore as useFirestoreHook, useAuth as useAuthHook } from './firebase/provider';

// Standard Instance Exports
export { 
  app as default, 
  app, 
  db, 
  auth, 
  storage 
};

// React Hook Exports
export const useUser = useUserHook;
export const useCollection = useCollectionHook;
export const useDoc = useDocHook;
export const useFirestore = useFirestoreHook;
export const useAuth = useAuthHook;

// Compatibility Exports (Stubs for build safety if needed, mapped to real hooks)
// This ensures that any direct property access or alternative import patterns don't break the build.
export const firebaseConfig = app.options;
