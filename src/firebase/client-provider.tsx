
'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getMessaging, isSupported, Messaging } from 'firebase/messaging';
import { firebaseConfig } from './config';
import { FirebaseProvider } from './provider';

export const FirebaseClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [messaging, setMessaging] = useState<Messaging | null>(null);

  const { app, db, auth, storage } = useMemo(() => {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const auth = getAuth(app);
    const storage = getStorage(app);
    return { app, db, auth, storage };
  }, []);

  useEffect(() => {
    const initMessaging = async () => {
      const supported = await isSupported();
      if (supported) {
        setMessaging(getMessaging(app));
      }
    };
    initMessaging();
  }, [app]);

  return (
    <FirebaseProvider 
      firebaseApp={app} 
      firestore={db} 
      auth={auth} 
      storage={storage}
      messaging={messaging}
    >
      {children}
    </FirebaseProvider>
  );
};
