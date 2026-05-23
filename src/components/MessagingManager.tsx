
'use client';

import { useEffect, useRef } from 'react';
import { useUser, useFirestore, useMessaging } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { getToken, onMessage } from 'firebase/messaging';
import { useToast } from '@/hooks/use-toast';
import { BellRing, ShieldCheck } from 'lucide-react';

const VAPID_KEY = "BLNikK1-gTLSCe0TfPnqBcFpoHW86MoKy_oTXsL0kvR7GvoWBGrKZIXT6x3uVlL9G0UnjxAScMXYdz_drKQAKaI";

/**
 * @fileOverview Handles FCM permission requests, token generation, 
 * and foreground message synchronization.
 */
export function MessagingManager() {
  const { user } = useUser();
  const db = useFirestore();
  const messaging = useMessaging();
  const { toast } = useToast();
  const isFetchingToken = useRef(false);

  useEffect(() => {
    if (!user || !db || !messaging || isFetchingToken.current) return;

    const requestPermissionAndGetToken = async () => {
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
            
            console.log('FCM Token Anchored:', token);
          }
        } else if (permission === 'denied') {
          console.warn('Notification permission denied by user.');
        }
      } catch (error) {
        console.error('Error establishing FCM link:', error);
      } finally {
        isFetchingToken.current = false;
      }
    };

    requestPermissionAndGetToken();

    // Handle foreground messages
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Foreground Intel Received:', payload);
      
      toast({
        title: payload.notification?.title || 'Academic Ping',
        description: payload.notification?.body || 'New announcement published.',
        variant: "default"
      });
    });

    return () => unsubscribe();
  }, [user, db, messaging, toast]);

  return null;
}
