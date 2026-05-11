'use client';

import { collection, addDoc, Firestore } from 'firebase/firestore';

/**
 * Logs application errors to Firestore for admin review.
 */
export const logAppError = async (
  db: Firestore | null,
  error: any,
  context: string,
  severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
) => {
  if (!db) return;

  const errorData = {
    type: 'app_error',
    severity,
    details: `${context}: ${error?.message || String(error)}`,
    stack: error?.stack || 'no_stack',
    timestamp: new Date().toISOString(),
    platform: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
    path: typeof window !== 'undefined' ? window.location.pathname : 'unknown',
    locationHint: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'unknown',
  };

  try {
    await addDoc(collection(db, 'securityLogs'), errorData);
  } catch (err) {
    // Fail silently in development/production to avoid recursive error loops
    console.warn('Failed to log error to database:', err);
  }
};
