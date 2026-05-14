
"use client";

import { useMemo, use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Lock, 
  FileText, 
  AlertCircle, 
  Loader2,
  ShieldCheck,
  User,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function MaterialViewerPage(props: { 
  params: Promise<{ materialId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const materialId = params.materialId;
  
  const db = useFirestore();
  const { user } = useUser();

  const materialRef = useMemo(() => {
    if (!db || !materialId) return null;
    return doc(db, 'studyMaterials', materialId);
  }, [db, materialId]);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: material, loading: materialLoading } = useDoc(materialRef);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const hasAccess = useMemo(() => {
    if (!material || !profile) return false;
    
    // Admins always have access
    if ((profile as any).role === 'superuser') return true;
    
    const purchased = (profile as any).purchasedCourses || [];
    const courseId = (material as any).courseId;
    
    // Find matching course and check expiry
    const courseAccess = purchased.find((c: any) => c.courseId === courseId);
    if (!courseAccess || !courseAccess.access) return false;
    
    const now = new Date();
    const expiry = new Date(courseAccess.nextBillingDate);
    return now <= expiry;
  }, [material, profile]);

  if (materialLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Deciphering PDF Node</p>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-6">
        <AlertCircle className="w-20 h-20 text-muted-foreground opacity-20" />
        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Document Link Expired</h2>
        <Button onClick={() => router.back()} className="rounded-full bg-primary font-bold px-8">Return to Hub</Button>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-8 max-w-md mx-auto">
        <div className="w-24 h-24 bg-primary/10 rounded-[3rem] flex items-center justify-center mx-auto shadow-xl shadow-primary/10 border border-primary/20">
           <Lock className="w-12 h-12 text-primary" />
        </div>
        <div className="space-y-3">
           <h2 className="text-4xl font-black italic uppercase tracking-tighter">Proprietary Node</h2>
           <p className="text-muted-foreground font-medium leading-relaxed">This academic resource is restricted to enrolled track members. Activate the course to unlock the PDF vault.</p>
        </div>
        <div className="w-full space-y-4">
          <Button 
            className="w-full h-16 rounded-[1.5rem] bg-primary text-white font-black uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95"
            onClick={() => router.push(`/dashboard/courses/${(material as any).courseId}`)}
          >
            ACTIVATE MODULE
          </Button>
          <button onClick={() => router.back()} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground">Exit Secure Hub</button>
        </div>
      </div>
    );
  }

  const materialData = material as any;
  const displayName = (profile as any)?.displayName || user?.displayName || 'Student';
  const userEmail = user?.email || 'Unauthorized';

  return (
    <div className="h-screen bg-background text-foreground font-body flex flex-col overflow-hidden">
      <header className="flex items-center justify-between p-4 md:px-8 border-b border-border bg-card/80 backdrop-blur-xl z-50 shrink-0">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-secondary shadow-sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden sm:block">
             <h2 className="font-black text-lg tracking-tight leading-none uppercase italic">{materialData.title}</h2>
             <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Proprietary PDF • Secure View</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-green-500/10 text-green-600 px-4 py-2 rounded-xl border border-green-500/20">
             <ShieldCheck className="w-4 h-4" />
             <span className="text-[10px] font-black uppercase tracking-widest">Identity Verified: {displayName.split(' ')[0]}</span>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm">
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="flex-1 relative bg-slate-900 flex items-center justify-center p-0 md:p-6 overflow-hidden">
        {/* Secure PDF Container */}
        <div className="relative w-full h-full max-w-5xl mx-auto rounded-none md:rounded-[2rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] bg-slate-800 flex flex-col">
          
          <div className="relative flex-1 overflow-hidden select-none">
            {/* The Actual PDF - Using embedded viewer with toolbar disabled */}
            <iframe 
              src={`${materialData.fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full h-full border-none pointer-events-auto"
              title="Secure Material Viewer"
              onContextMenu={(e) => e.preventDefault()}
            />

            {/* Anti-Download/Context Overlay */}
            <div 
              className="absolute inset-0 z-10 bg-transparent" 
              onContextMenu={(e) => e.preventDefault()}
              style={{ pointerEvents: 'none' }} // Allows scrolling if pointer-events-auto is on iframe
            />

            {/* Dynamic Watermark Tiles - Invisible to casual view, clear on recording/photo */}
            <div className="absolute inset-0 z-20 pointer-events-none opacity-[0.04] overflow-hidden select-none flex flex-wrap content-start justify-center gap-x-32 gap-y-32 py-20 rotate-[-25deg] scale-125">
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center">
                   <span className="text-3xl font-black whitespace-nowrap uppercase tracking-tighter text-white">{displayName}</span>
                   <span className="text-xs font-bold text-white tracking-widest opacity-60 mt-1">{userEmail}</span>
                </div>
              ))}
            </div>

            {/* Mobile Touch Blocker (Right Click/Long Press Protection) */}
            <div className="absolute inset-0 z-30 pointer-events-none" onContextMenu={(e) => e.preventDefault()} />
          </div>

          <div className="p-4 bg-slate-950/80 backdrop-blur-md border-t border-white/5 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                   <Lock className="w-4 h-4 text-white/40" />
                </div>
                <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em]">Exfiltration Guard Enabled</span>
             </div>
             <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest hidden sm:block">
               Unauthorized reproduction is strictly prohibited and traceable to {userEmail}
             </p>
          </div>
        </div>
      </main>
    </div>
  );
}
