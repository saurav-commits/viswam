"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser, useCollection } from '@/firebase';
import { doc, collection, query, where, updateDoc, increment, orderBy } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Radio, 
  FileText, 
  Loader2,
  Bookmark,
  Lock,
  CheckCircle2,
  Calendar,
  Zap,
  PlayCircle,
  FileVideo,
  BookMarked
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Card } from '@/components/ui/card';

type HubView = 'overview' | 'sessions' | 'materials';

export default function CourseDetailPage(props: { 
  params: Promise<{ courseId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const courseId = params.courseId;
  const db = useFirestore();
  const { user } = useUser();

  const [activeHub, setActiveHub] = useState<HubView>('overview');

  const courseRef = useMemo(() => {
    if (!db || !courseId) return null;
    return doc(db, 'courses', courseId);
  }, [db, courseId]);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: course, loading: courseLoading } = useDoc(courseRef);
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  // Use course_videos for structured tracks
  const videosQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'course_videos'), where('courseId', '==', courseId), orderBy('orderIndex', 'asc'));
  }, [db, courseId]);

  const materialsQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'studyMaterials'), where('courseId', '==', courseId), orderBy('createdAt', 'desc'));
  }, [db, courseId]);

  const { data: videos } = useCollection(db ? videosQuery : null);
  const { data: materials } = useCollection(db ? materialsQuery : null);

  const enrollmentStatus = useMemo(() => {
    if (!profile) return null;
    const purchased = (profile as any).purchasedCourses || [];
    const courseAccess = purchased.find((c: any) => c.courseId === courseId);
    
    if (!courseAccess) return 'unpurchased';
    
    const now = new Date();
    const expiry = new Date(courseAccess.nextBillingDate);
    
    if (now > expiry || courseAccess.paymentStatus !== 'active') return 'expired';
    return 'active';
  }, [profile, courseId]);

  const hasAccess = enrollmentStatus === 'active' || (profile as any)?.role === 'superuser';

  useEffect(() => {
    if (!db || !courseId) return;
    const docRef = doc(db, 'courses', courseId);
    updateDoc(docRef, { popularityScore: increment(1) }).catch(() => {});
  }, [db, courseId]);

  if (courseLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Course Node Unavailable</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const courseData = course as any;

  return (
    <div className="min-h-screen bg-background text-foreground font-body flex flex-col">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-40 max-w-7xl mx-auto w-full">
        <Button variant="ghost" size="icon" className="rounded-full bg-secondary" onClick={() => router.back()}><ArrowLeft className="w-6 h-6" /></Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary"><Bookmark className="w-5 h-5" /></Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary"><Share2 className="w-5 h-5" /></Button>
        </div>
      </header>

      <main className="flex-1 pb-40 max-w-7xl mx-auto w-full">
        <section className="px-6 space-y-4 mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-primary font-black uppercase text-[10px] tracking-widest bg-primary/10 px-3 py-1 rounded-full">
              {courseData.genre} TRACK
            </span>
            {hasAccess && (
              <Badge className="bg-green-500 text-white font-black text-[9px] uppercase px-3 py-1 rounded-full gap-1.5 border-none">
                <CheckCircle2 className="w-3 h-3" /> UNLOCKED
              </Badge>
            )}
          </div>
          <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-foreground italic uppercase leading-none">
            {courseData.courseName}
          </h1>
        </section>

        <section className="px-6 mb-8 overflow-x-auto no-scrollbar py-3 border-y border-border">
          <div className="flex items-center gap-3 min-w-max">
            <QuickTab icon={<Zap className="w-4 h-4" />} label="Overview" active={activeHub === 'overview'} onClick={() => setActiveHub('overview')} />
            <QuickTab icon={<Radio className="w-4 h-4" />} label={`Sessions (${videos?.length || 0})`} locked={!hasAccess} active={activeHub === 'sessions'} onClick={() => setActiveHub('sessions')} />
            <QuickTab icon={<BookMarked className="w-4 h-4" />} label={`Notes (${materials?.length || 0})`} locked={!hasAccess} active={activeHub === 'materials'} onClick={() => setActiveHub('materials')} />
          </div>
        </section>

        {activeHub === 'overview' && (
          <div className="animate-in fade-in duration-500">
            <section className="px-6 mb-12">
               <div className="relative aspect-[21/9] w-full rounded-[3rem] overflow-hidden border border-border shadow-2xl">
                  <Image src={courseData.thumbnailUrl} alt="Cover" fill className="object-cover" unoptimized />
                  {!hasAccess && <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center"><Lock className="w-12 h-12 text-white/50" /></div>}
               </div>
            </section>

            <section className="px-6 grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-10">
                <div className="space-y-4">
                  <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Intelligence Summary</h2>
                  <p className="text-muted-foreground leading-relaxed text-xl font-medium">
                    {courseData.description || "Durable academic track designed for high-level conversion and mastery."}
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                 <div className="bg-secondary/50 rounded-[3rem] p-10 border border-border/50 space-y-8">
                    <div className="space-y-1 text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Pricing Node</p>
                      <h4 className="text-4xl font-black italic tracking-tighter">{courseData.price || '₹2,500'}</h4>
                    </div>
                    {!hasAccess && (
                      <Button className="w-full h-16 rounded-2xl bg-primary text-white font-black" onClick={() => router.push(`/dashboard/courses/${courseId}/purchase`)}>ENROLL NOW</Button>
                    )}
                 </div>
              </div>
            </section>
          </div>
        )}

        {activeHub === 'sessions' && (
          <div className="px-6 space-y-4 animate-in slide-in-from-bottom-4 duration-500">
             {videos?.map((video: any) => (
                <Card key={video.id} className="border-none rounded-[2rem] bg-card border border-border p-6 flex items-center justify-between group hover:bg-secondary transition-all">
                   <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black">{video.orderIndex}</div>
                      <div>
                        <h4 className="font-black text-lg uppercase italic">{video.title}</h4>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">Durable Session Node</p>
                      </div>
                   </div>
                   <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-secondary group-hover:bg-primary group-hover:text-white transition-all">
                      <PlayCircle className="w-6 h-6" />
                   </Button>
                </Card>
             ))}
          </div>
        )}

        {activeHub === 'materials' && (
          <div className="px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
             {materials?.map((material: any) => (
                <Card key={material.id} className="border-none rounded-[2rem] bg-card border border-border p-8 space-y-6">
                   <FileText className="w-8 h-8 text-primary" />
                   <h4 className="font-black text-lg uppercase italic leading-tight">{material.title}</h4>
                   <Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[10px]" asChild>
                      <a href={material.fileUrl} target="_blank" rel="noopener noreferrer">OPEN PDF</a>
                   </Button>
                </Card>
             ))}
          </div>
        )}
      </main>
    </div>
  );
}

function QuickTab({ icon, label, locked, active, onClick }: any) {
  return (
    <button disabled={locked} onClick={onClick} className={cn("flex items-center gap-3 px-6 py-3.5 rounded-2xl border transition-all", locked ? "opacity-30 cursor-not-allowed" : active ? "bg-primary border-primary text-white" : "bg-secondary border-border")}>
      {icon} <span className="text-sm font-bold">{label}</span>
    </button>
  );
}
