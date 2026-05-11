'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCw, Home, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { logAppError } from '@/lib/error-logger';
import { useFirestore } from '@/firebase';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const db = useFirestore();

  useEffect(() => {
    // Log crash to database
    logAppError(db, error, 'segment_crash', 'high');
    console.error('Segment Crash:', error);
  }, [error, db]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-foreground font-body">
      <Card className="max-w-md w-full bg-card border-none rounded-[3rem] p-12 text-center space-y-8 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-destructive/20" />
        
        <div className="w-20 h-20 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto rotate-3">
          <ShieldAlert className="w-10 h-10 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black italic uppercase tracking-tighter">System Hiccup</h1>
          <p className="text-muted-foreground font-medium">Something went wrong while loading this view.</p>
        </div>

        <div className="bg-secondary/50 rounded-2xl p-6 text-left border border-border">
          <div className="flex items-center gap-2 mb-2 text-destructive font-black text-[10px] uppercase tracking-widest">
            <AlertCircle className="w-3 h-3" />
            Diagnostic Info
          </div>
          <p className="text-[11px] font-mono text-muted-foreground break-all line-clamp-3">
            {error.message || 'An unexpected application error occurred.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <Button 
            onClick={() => reset()}
            className="h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry Action
          </Button>
          <Button 
            variant="ghost"
            onClick={() => window.location.href = '/dashboard'}
            className="h-14 rounded-full font-black uppercase tracking-widest text-[10px] text-muted-foreground"
          >
            <Home className="w-4 h-4 mr-2" />
            Back to Safety
          </Button>
        </div>

        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em] opacity-50">
          Error Ref: {error.digest || 'ROOT_SEGMENT_ERR'}
        </p>
      </Card>
    </div>
  );
}
