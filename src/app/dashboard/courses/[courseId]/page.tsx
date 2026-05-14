
"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser, useCollection } from '@/firebase';
import { doc, collection, addDoc, query, where, getDocs, limit, updateDoc, increment, orderBy } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Radio, 
  FileText, 
  BookOpen, 
  Loader2,
  Bookmark,
  Lock,
  CheckCircle2,
  Calendar,
  Zap,
  PlayCircle,
  FileVideo,
  ExternalLink,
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

  // Material & Session queries
  const materialsQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'studyMaterials'), where('courseId', '==', courseId), orderBy('createdAt', 'desc'));
  }, [db, courseId]);

  const sessionsQuery = useMemo(() => {
    if (!db || !courseId) return null;
    return query(collection(db, 'sessions'), where('courseId', '==', courseId), orderBy('startTime', 'desc'));
  }, [db, courseId]);

  const { data: materials } = useCollection(db ? materialsQuery : null);
  const { data: sessions } = useCollection(db ? sessionsQuery : null);

  // Enrollment Logic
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

  // History and Popularity logic
  useEffect(() => {
    if (!db || !courseId) return;

    // 1. Update Recently Viewed in LocalStorage
    const saved = localStorage.getItem('viswam_recent_courses');
    let recent = saved ? JSON.parse(saved) : [];
    recent = [courseId, ...recent.filter((id: string) => id !== courseId)].slice(0, 10);
    localStorage.setItem('viswam_recent_courses', JSON.stringify(recent));

    // 2. Increment Popularity Score
    const docRef = doc(db, 'courses', courseId);
    updateDoc(docRef, {
      popularityScore: increment(1)
    }).catch(() => {});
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
        <h2 className="text-xl font-bold mb-4">Course Not Found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const thumbnails = [
    { url: course?.thumbnailUrl || 'https://picsum.photos/seed/c1/600/400', hint: 'learning lab' },
    { url: 'https://picsum.photos/seed/c2/600/400', hint: 'study material' },
    { url: 'https://picsum.photos/seed/c3/600/400', hint: 'classroom' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-body flex flex-col">
      <header className="flex items-center justify-between p-6 sticky top-0 bg-background/80 backdrop-blur-md z-40 max-w-7xl mx-auto w-full">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-secondary hover:bg-muted"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary hover:bg-muted">
            <Bookmark className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary hover:bg-muted">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 pb-40 max-w-7xl mx-auto w-full">
        <section className="px-6 space-y-4 mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-primary font-black uppercase text-[10px] tracking-widest bg-primary/10 px-3 py-1 rounded-full">
              {course.targetExam} PREP
            </span>
            {hasAccess && (
              <Badge className="bg-green-500 text-white font-black text-[9px] uppercase px-3 py-1 rounded-full gap-1.5 border-none">
                <CheckCircle2 className="w-3 h-3" /> Unlocked
              </Badge>
            )}
            {enrollmentStatus === 'expired' && (
              <Badge variant="destructive" className="font-black text-[9px] uppercase px-3 py-1 rounded-full gap-1.5">
                Expired Access
              </Badge>
            )}
          </div>
          <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-foreground italic uppercase leading-none">
            {course.title}
          </h1>
        </section>

        <section className="px-6 mb-8 overflow-x-auto no-scrollbar py-3 border-y border-border">
          <div className="flex items-center gap-3 min-w-max">
            <QuickTab 
              icon={<Zap className="w-4 h-4" />} 
              label="Overview" 
              active={activeHub === 'overview'}
              onClick={() => setActiveHub('overview')} 
            />
            <QuickTab 
              icon={<Radio className="w-4 h-4" />} 
              label="Live Hub" 
              locked={!hasAccess} 
              active={activeHub === 'sessions'}
              onClick={() => setActiveHub('sessions')} 
            />
            <QuickTab 
              icon={<BookMarked className="w-4 h-4" />} 
              label="Material Hub" 
              locked={!hasAccess} 
              active={activeHub === 'materials'}
              onClick={() => setActiveHub('materials')} 
            />
          </div>
        </section>

        {activeHub === 'overview' && (
          <div className="animate-in fade-in duration-500">
            <section className="px-6 mb-12 animate-in zoom-in-95 duration-700">
              <Carousel opts={{ align: "start" }} className="w-full">
                <CarouselContent className="-ml-4">
                  {thumbnails.map((thumb, index) => (
                    <CarouselItem key={index} className="pl-4 basis-[85%] md:basis-1/2 lg:basis-1/3">
                      <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/10 border border-border/50 group">
                        <Image 
                          src={thumb.url} 
                          alt="Course Highlight" 
                          fill 
                          sizes="400px"
                          className="object-cover transition-transform duration-1000 group-hover:scale-110"
                          unoptimized
                        />
                        {!hasAccess && (
                          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Lock className="w-10 h-10 text-white opacity-80" />
                          </div>
                        )}
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </section>

            <section className="px-6 grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-10">
                <div className="space-y-4">
                  <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Intelligence Overview</h2>
                  <p className="text-muted-foreground leading-relaxed text-xl font-medium">
                    {course.description || "This specialized course offers a deep dive into advanced academic concepts tailored specifically for entrance exams."}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FeatureCard 
                     icon={<Zap className="w-5 h-5 text-amber-500" />} 
                     title="Adaptive Learning" 
                     desc="Content adjusts based on your mock test performance scores." 
                   />
                   <FeatureCard 
                     icon={<Calendar className="w-5 h-5 text-blue-500" />} 
                     title="Live Schedules" 
                     desc="Daily proprietary sessions with elite faculty synchronized to your batch." 
                   />
                </div>
              </div>

              <div className="space-y-8">
                 <div className="bg-secondary/50 rounded-[3rem] p-10 border border-border/50 space-y-8">
                    <div className="space-y-1 text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Subscription Model</p>
                      <h4 className="text-4xl font-black italic tracking-tighter">{course.price || '₹2,500'}</h4>
                      <p className="text-[9px] font-bold text-primary uppercase">Unlock Full Excellence Path</p>
                    </div>
                    
                    <div className="space-y-4">
                       <CheckItem label="Proprietary Lectures" />
                       <CheckItem label="High-Rank PDF Vault" />
                       <CheckItem label="Mock Assessment Hub" />
                       <CheckItem label="Direct Doubt Resolution" />
                    </div>

                    {!hasAccess ? (
                      <Button 
                        className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-white font-black px-12 h-16 text-sm uppercase tracking-widest shadow-2xl transition-all active:scale-95"
                        onClick={() => router.push(`/dashboard/courses/${courseId}/purchase`)}
                      >
                        {enrollmentStatus === 'expired' ? 'RENEW SUBSCRIPTION' : 'ENROLL NOW'}
                      </Button>
                    ) : (
                      <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-center">
                         <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">Access Authorized</p>
                      </div>
                    )}
                 </div>
              </div>
            </section>
          </div>
        )}

        {activeHub === 'sessions' && (
          <div className="px-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-3">
                <Radio className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-black uppercase tracking-tight italic">Course Lectures</h3>
             </div>
             
             {sessions?.length === 0 ? (
               <EmptyHubState icon={<FileVideo className="w-12 h-12" />} title="No Sessions Published" desc="Academic schedule for this module is currently being finalized." />
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {sessions?.map((session: any) => (
                    <Card key={session.id} className="border-none rounded-[2rem] bg-card border border-border p-6 space-y-4 group hover:shadow-xl transition-all">
                       <div className="aspect-video relative rounded-xl overflow-hidden bg-secondary">
                          <Image src={session.thumbnailUrl || 'https://picsum.photos/seed/vid/400/250'} alt={session.title} fill className="object-cover" unoptimized />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <PlayCircle className="w-12 h-12 text-white" />
                          </div>
                       </div>
                       <div>
                          <h4 className="font-black text-lg line-clamp-1">{session.title}</h4>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Instructor: {session.tutor}</p>
                       </div>
                       <Button asChild className="w-full rounded-xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest h-12">
                          <Link href={`/dashboard/sessions/${session.id}`}>Start Transmission</Link>
                       </Button>
                    </Card>
                 ))}
               </div>
             )}
          </div>
        )}

        {activeHub === 'materials' && (
          <div className="px-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-3">
                <BookMarked className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-black uppercase tracking-tight italic">Material Hub</h3>
             </div>

             {materials?.length === 0 ? (
               <EmptyHubState icon={<FileText className="w-12 h-12" />} title="Vault Empty" desc="Notes and formula sheets for this module will be uploaded shortly." />
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {materials?.map((material: any) => (
                    <Card key={material.id} className="border-none rounded-[2rem] bg-card border border-border p-8 flex flex-col justify-between group hover:shadow-xl transition-all h-full">
                       <div className="space-y-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                             <FileText className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                             <h4 className="font-black text-lg line-clamp-2 uppercase italic leading-tight">{material.title}</h4>
                             <span className="text-[9px] font-black text-primary uppercase tracking-widest bg-primary/5 px-2 py-0.5 rounded mt-2 inline-block">
                                {material.subject} Focus
                             </span>
                          </div>
                       </div>
                       <Button 
                         asChild
                         className="w-full rounded-xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest h-12 mt-8"
                       >
                          <Link href={`/dashboard/materials/${material.id}`}>
                             Access Secure Node
                          </Link>
                       </Button>
                    </Card>
                 ))}
               </div>
             )}
          </div>
        )}
      </main>
    </div>
  );
}

function QuickTab({ icon, label, locked, active, onClick }: { icon: React.ReactNode, label: string, locked?: boolean, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      disabled={locked}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-6 py-3.5 rounded-2xl border transition-all group",
        locked 
          ? "bg-secondary/30 border-dashed border-muted-foreground/20 opacity-50 cursor-not-allowed" 
          : active 
            ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
            : "bg-secondary border-border hover:bg-card text-foreground"
      )}
    >
      <div className={cn(
        "p-1 rounded-lg group-hover:scale-110 transition-transform shrink-0",
        active ? "text-white" : "text-primary"
      )}>
        {locked ? <Lock className="w-4 h-4 text-muted-foreground" /> : icon}
      </div>
      <span className="text-sm font-bold whitespace-nowrap">{label}</span>
    </button>
  );
}

function EmptyHubState({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="py-24 text-center opacity-30 flex flex-col items-center gap-4">
       {icon}
       <div className="space-y-1">
          <h4 className="text-xl font-black uppercase italic">{title}</h4>
          <p className="text-xs font-medium max-w-[250px] mx-auto">{desc}</p>
       </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-[2rem] bg-card border border-border/50 shadow-sm space-y-4 group hover:shadow-xl transition-all">
       <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
       </div>
       <div className="space-y-1">
          <h4 className="font-black uppercase tracking-tight text-foreground">{title}</h4>
          <p className="text-xs text-muted-foreground leading-relaxed font-medium">{desc}</p>
       </div>
    </div>
  );
}

function CheckItem({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
       <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-3 h-3 text-primary" />
       </div>
       <span className="text-xs font-bold text-foreground uppercase tracking-tight">{label}</span>
    </div>
  );
}
