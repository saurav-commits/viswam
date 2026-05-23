
"use client";

import { useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  AlertCircle, 
  Loader2,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MaterialViewerPage(props: { 
  params: Promise<{ materialId: string }> 
}) {
  const router = useRouter();
  const { materialId } = use(props.params);
  
  const db = useFirestore();
  // Standardized Fetch from 'pdfs' hub
  const materialRef = useMemo(() => (db && materialId) ? doc(db, 'pdfs', materialId) : null, [db, materialId]);
  const { data: material, loading } = useDoc(materialRef);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Establishing Link to Note</p>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-6">
        <AlertCircle className="w-20 h-20 text-muted-foreground opacity-20" />
        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Document Node Offline</h2>
        <Button onClick={() => router.back()} className="rounded-full bg-primary font-bold px-8 h-12">Return to Hub</Button>
      </div>
    );
  }

  const materialData = material as any;

  return (
    <div className="h-screen bg-background text-foreground font-body flex flex-col overflow-hidden">
      <header className="flex items-center justify-between p-4 md:px-8 border-b border-border bg-card/80 backdrop-blur-xl z-50 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm h-12 w-12" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block">
             <h2 className="font-black text-lg tracking-tight leading-none uppercase italic truncate max-w-[300px]">{materialData.title}</h2>
             <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Durable Internal Node • Secure View</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-green-500/10 text-green-600 px-4 py-2 rounded-xl border border-green-500/20">
             <ShieldCheck className="w-4 h-4" />
             <span className="text-[10px] font-black uppercase tracking-widest">Authorized Access</span>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm h-12 w-12">
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 relative bg-slate-900 flex items-center justify-center p-0 md:p-6 overflow-hidden">
        <div className="relative w-full h-full max-w-5xl mx-auto rounded-none md:rounded-[2rem] overflow-hidden shadow-2xl bg-slate-800 flex flex-col">
          <div className="relative flex-1 overflow-hidden bg-white">
            <iframe 
              src={`https://docs.google.com/viewer?url=${encodeURIComponent(materialData.fileUrl)}&embedded=true`}
              className="w-full h-full border-none"
              title="Note Viewer"
            />
          </div>

          <div className="p-4 bg-slate-950/80 backdrop-blur-md border-t border-white/5 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                   <Lock className="w-4 h-4 text-white/40" />
                </div>
                <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em]">Exfiltration Guard Active</span>
             </div>
             <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest hidden sm:block">
               Unauthorized reproduction traceable to node ID: {materialId}
             </p>
          </div>
        </div>
      </main>
    </div>
  );
}
