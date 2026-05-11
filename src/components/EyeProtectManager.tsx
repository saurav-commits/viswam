'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * @fileOverview Injected at the root to handle the application of global styling modes.
 * This component listens for user preferences and applies them to the document element.
 */
export function EyeProtectManager() {
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = user?.uid && db ? doc(db, 'users', user.uid) : null;
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!profile) return;

    const s = (profile as any)?.settings || {};
    
    // Eye Protect Mode
    if (s.eyeProtect === true) {
      document.documentElement.classList.add('eye-protect');
    } else {
      document.documentElement.classList.remove('eye-protect');
    }

    // High Contrast Mode
    if (s.highContrast === true) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [profile]);

  return null;
}