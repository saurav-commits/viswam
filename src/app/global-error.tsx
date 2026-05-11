'use client';

import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';

/**
 * Root error boundary for catching catastrophic layout-level crashes.
 * Must include <html> and <body> tags as it replaces the root layout.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body className="font-body antialiased bg-slate-950 text-white min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-[3rem] p-12 text-center space-y-8 shadow-2xl">
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <ShieldAlert className="w-12 h-12 text-red-500" />
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter">Hard Crash</h1>
            <p className="text-slate-400 font-medium">The application encountered a critical core failure.</p>
          </div>

          <div className="bg-slate-950 rounded-2xl p-6 text-left border border-slate-800">
            <div className="flex items-center gap-2 mb-2 text-red-400 font-black text-[10px] uppercase tracking-widest">
              <AlertCircle className="w-3 h-3" />
              Runtime Exception
            </div>
            <p className="text-xs font-mono text-slate-500 break-all leading-relaxed">
              {error.message || 'Root level application failure.'}
            </p>
          </div>

          <button 
            onClick={() => reset()}
            className="w-full h-16 rounded-full bg-white text-slate-950 font-black uppercase tracking-widest text-xs shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Restart Core
          </button>

          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">
            Viswam Recovery System v1.0
          </p>
        </div>
      </body>
    </html>
  );
}
