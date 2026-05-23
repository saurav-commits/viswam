'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useTheme } from 'next-themes';

/**
 * @fileOverview Injected at the root to handle the application of global styling modes.
 * This component listens for user preferences and applies them to the document element.
 * It also synchronizes the theme between Firestore and next-themes.
 */
export function EyeProtectManager() {
  const { user } = useUser();
  const db = useFirestore();
  const { theme, setTheme } = useTheme();

  const profileRef = user?.uid && db ? doc(db, 'users', user.uid) : null;
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (!profile) return;

    const s = (profile as any)?.settings || {};
    
    // 1. Theme Synchronization
    if (s.theme && s.theme !== theme) {
      setTheme(s.theme);
    }

    // 2. Eye Protect Mode
    if (s.eyeProtect === true) {
      document.documentElement.classList.add('eye-protect');
    } else {
      document.documentElement.classList.remove('eye-protect');
    }

    // 3. High Contrast Mode
    if (s.highContrast === true) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [profile, setTheme, theme]);

  return null;
}