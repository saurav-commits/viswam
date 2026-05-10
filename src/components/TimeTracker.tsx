'use client';

import { useEffect, useRef } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc, increment } from 'firebase/firestore';

/**
 * @fileOverview An invisible component that tracks the user's active time in the app.
 * It syncs to Firestore periodically and handles daily resets.
 */

export function TimeTracker() {
  const { user } = useUser();
  const db = useFirestore();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const bufferRef = useRef(0); // Accumulated seconds since last sync

  useEffect(() => {
    if (!user || !db) return;

    // Detect day change and initialize stats
    const initializeStats = async () => {
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        const data = snap.data();
        const today = new Date().toISOString().split('T')[0];

        // If it's a new day or first time, update lastActiveDate and increment active days
        if (data?.lastActiveDate !== today) {
          await setDoc(userRef, {
            lastActiveDate: today,
            dailyTimeSeconds: 0, // Reset daily timer
            activeDaysCount: increment(1), // Track unique days for average calculation
          }, { merge: true });
        }
      } catch (err) {
        // Silently handle offline/permission errors for background tracking
        console.warn("TimeTracker: Initial stats check failed (likely offline).", err);
      }
    };

    initializeStats();

    // Function to sync accumulated buffer to Firestore
    const syncTime = () => {
      if (bufferRef.current <= 0) return;
      
      const secondsToAdd = bufferRef.current;
      bufferRef.current = 0; // Clear buffer before async call

      const userRef = doc(db, 'users', user.uid);
      setDoc(userRef, {
        dailyTimeSeconds: increment(secondsToAdd),
        totalTimeSeconds: increment(secondsToAdd),
      }, { merge: true }).catch(err => {
        // Offline sync is handled by Firestore SDK cache, so we don't throw here
        console.warn("TimeTracker sync failed (will retry on next sync):", err);
      });
    };

    // Start 1-second interval
    timerRef.current = setInterval(() => {
      bufferRef.current += 1;
      
      // Periodic sync every 30 seconds
      if (bufferRef.current >= 30) {
        syncTime();
      }
    }, 1000);

    // Sync on page visibility change or close
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        syncTime();
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', syncTime);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', syncTime);
      syncTime(); // Final sync on unmount
    };
  }, [user, db]);

  return null;
}
