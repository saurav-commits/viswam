'use client';

import { useEffect, useRef } from 'react';
import { useUser, useFirestore, useMessaging } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { getToken, onMessage } from 'firebase/messaging';
import { useToast } from '@/hooks/use-toast';

const VAPID_KEY = "BLNikK1-gTLSCe0TfPnqBcFpoHW86MoKy_oTXsL0kvR7GvoWBGrKZIXT6x3uVlL9G0UnjxAScMXYdz_drKQAKaI";

/**
 * @fileOverview Handles FCM permission requests and message synchronization.
 * Includes SSR guards to prevent crashes during Next.js build/prerender.
 */
export function MessagingManager() {
  const { user } = useUser();
  const db = useFirestore();
  const messaging = useMessaging();
  const { toast } = useToast();
  const isFetchingToken = useRef(false);

  useEffect(() => {
    // SSR Guard: Firebase Messaging is browser-only
    if (typeof window === 'undefined' || !messaging || !user || !db) return;

    const requestPermissionAndGetToken = async () => {
      if (isFetchingToken.current) return;
      isFetchingToken.current = true;
      
      try {
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
          const token = await getToken(messaging, { vapidKey: VAPID_KEY });
          
          if (token) {
            // Anchor FCM token to Durable Firestore Hub
            await setDoc(doc(db, 'users', user.uid), {
              fcmToken: token,
              lastTokenUpdate: new Date().toISOString()
            }, { merge: true });
          }
        }
      } catch (error) {
        console.warn('Messaging link deferred:', error);
      } finally {
        isFetchingToken.current = false;
      }
    };

    requestPermissionAndGetToken();

    // Handle foreground messages
    const unsubscribe = onMessage(messaging, (payload) => {
      toast({
        title: payload.notification?.title || 'Academy Alert',
        description: payload.notification?.body || 'New intelligence node published.',
      });
    });

    return () => unsubscribe();
  }, [user, db, messaging, toast]);

  return null;
}
