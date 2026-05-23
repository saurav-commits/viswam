
'use client';

import { useEffect, useRef } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { BellRing, Megaphone, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

/**
 * @fileOverview Hidden component that listens for new unread notifications 
 * and triggers high-fidelity toast alerts.
 */
export function NotificationListener() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const lastTimestampRef = useRef<string>(new Date().toISOString());

  useEffect(() => {
    if (!user || !db) return;

    // Listen for new notifications targetted to this user or 'all'
    const q = query(
      collection(db, 'notifications'),
      where('userId', 'in', [user.uid, 'all', `role_student`]), // basic targeting
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          
          // Only toast if it's new (preventing historical toasts on login)
          if (data.timestamp > lastTimestampRef.current && data.status === 'unread') {
            const Icon = data.type === 'announcement' ? Megaphone : 
                         data.type === 'success' ? CheckCircle2 :
                         data.type === 'warning' ? AlertTriangle : Info;

            toast({
              title: data.title,
              description: data.message,
              // Custom styling based on type
              variant: data.type === 'warning' ? "destructive" : "default"
            });
            
            lastTimestampRef.current = data.timestamp;
          }
        }
      });
    });

    return () => unsubscribe();
  }, [user, db, toast]);

  return null;
}
