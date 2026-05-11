
'use client';

import { doc, setDoc, addDoc, collection, Firestore, serverTimestamp } from 'firebase/firestore';

/**
 * Custom Rate Limiter for client-side operations.
 * Uses localStorage to track attempts and enforce cooldowns.
 */
export const rateLimiter = {
  check: (action: string, limit: number = 5, windowMs: number = 60000): { allowed: boolean; remaining: number } => {
    if (typeof window === 'undefined') return { allowed: true, remaining: limit };

    const now = Date.now();
    const key = `rl_${action}`;
    const stored = localStorage.getItem(key);
    
    let attempts = stored ? JSON.parse(stored) : [];
    
    // Filter out expired attempts
    attempts = attempts.filter((timestamp: number) => now - timestamp < windowMs);
    
    if (attempts.length >= limit) {
      return { allowed: false, remaining: 0 };
    }
    
    attempts.push(now);
    localStorage.setItem(key, JSON.stringify(attempts));
    
    return { allowed: true, remaining: limit - attempts.length };
  }
};

/**
 * Logs suspicious activity to the securityLogs collection.
 */
export const logSecurityEvent = async (
  db: Firestore | null,
  event: {
    type: 'unauthorized_access' | 'brute_force_attempt' | 'suspicious_activity' | 'input_validation_failure';
    userId?: string;
    details: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }
) => {
  if (!db) return;

  const logData = {
    ...event,
    timestamp: new Date().toISOString(),
    platform: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
    locationHint: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'unknown',
  };

  try {
    await addDoc(collection(db, 'securityLogs'), logData);
  } catch (err) {
    console.warn('Security logging failed:', err);
  }
};

/**
 * Sanitizes input to prevent basic XSS and injection.
 */
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '') // Remove brackets
    .trim();
};
