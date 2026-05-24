
'use client';

/**
 * Unified Firebase Compatibility Bridge
 * 
 * This file resolves naming collisions between the "firebase.js" file and the "firebase/" 
 * directory, ensuring that both raw Firebase instances (db, auth, storage) and 
 * custom React hooks (useFirestore, useUser, etc.) are correctly exported for the 
 * entire application.
 */

import { 
  app, 
  db, 
  auth, 
  storage, 
  useUser, 
  useFirestore, 
  useCollection, 
  useDoc, 
  useAuth,
  useFirebase,
  useFirebaseApp,
  useStorage,
  useMessaging
} from './firebase/index';

export { 
  app as default, 
  app, 
  db, 
  auth, 
  storage, 
  useUser, 
  useFirestore, 
  useCollection, 
  useDoc, 
  useAuth,
  useFirebase,
  useFirebaseApp,
  useStorage,
  useMessaging
};
