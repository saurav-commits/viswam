'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

/**
 * @fileOverview Injected at the root to handle the application of the global 'eye-protect' CSS class.
 * This component listens for the user's preference and applies it to the document element.
 */
export function EyeProtectManager() {
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = user?.uid && db ? doc(db, 'users', user.uid) : null;
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!profile) return;

    const isEyeProtectEnabled = (profile as any)?.settings?.eyeProtect === true;
    
    if (isEyeProtectEnabled) {
      document.documentElement.classList.add('eye-protect');
    } else {
      document.documentElement.classList.remove('eye-protect');
    }
  }, [profile]);

  return null;
}