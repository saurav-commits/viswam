
'use client';

import React, { useEffect, useState } from 'react';
import { isSupported, getMessaging, Messaging } from 'firebase/messaging';
import { app, db, auth, storage } from './config';
import { FirebaseProvider } from './provider';

export const FirebaseClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [messaging, setMessaging] = useState<Messaging | null>(null);

  useEffect(() => {
    const initMessaging = async () => {
      try {
        const supported = await isSupported();
        if (supported) {
          setMessaging(getMessaging(app));
        }
      } catch (e) {
        console.warn("Cloud Messaging not supported in this environment.");
      }
    };
    initMessaging();
  }, []);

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
