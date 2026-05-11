
"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, addDoc, query, where, getDocs, limit, updateDoc, increment } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Radio, 
  FileText, 
  BookOpen, 
  Loader2,
  Bookmark
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem 
} from '@/components/ui/carousel';

export default function CourseDetailPage(props: { 
  params: Promise<{ courseId: string }> 
}) {
  const router = useRouter();
  const params = use(props.params);
  const courseId = params.courseId;
  const db = useFirestore();
  const { user } = useUser();

  const courseRef = useMemo(() => {
    if (!db || !courseId) return null;
    return doc(db, 'courses', courseId);
  }, [db, courseId]);

  const { data: course, loading } = useDoc(courseRef);

  // History and Popularity logic
  useEffect(() => {
    if (!db || !courseId) return;

    // 1. Update Recently Viewed in LocalStorage
    const saved = localStorage.getItem('viswam_recent_courses');
    let recent = saved ? JSON.parse(saved) : [];
    recent = [courseId, ...recent.filter((id: string) => id !== courseId)].slice(0, 10);
    localStorage.setItem('viswam_recent_courses', JSON.stringify(recent));

    // 2. Increment Popularity Score (Simple engagement metric)
    const docRef = doc(db, 'courses', courseId);
    updateDoc(docRef, {
      popularityScore: increment(1)
    }).catch(() => {
      // Silently fail if rules don't allow anonymous/unauthorized score updates
    });
  }, [db, courseId]);

  // Lead tracking logic (Intent)
  useEffect(() => {
    if (!db || !user || !course || !courseId) return;

    const leadTimer = setTimeout(async () => {
      try {
        const leadKey = `lead_tracked_${user.uid}_${courseId}`;
        const lastTracked = localStorage.getItem(leadKey);
        const today = new Date().toDateString();

        if (lastTracked === today) return;

        const leadsRef = collection(db, 'leads');
        const q = query(
          leadsRef, 
          where('userId', '==', user.uid), 
          where('courseId', '==', courseId),
          limit(1)
        );
        const existingLeads = await getDocs(q);
        
        if (existingLeads.empty) {
          const leadData = {
            userId: user.uid,
            userName: user.displayName || 'Anonymous Student',
            userEmail: user.email || 'No email',
            courseId: courseId,
            courseTitle: course.title || 'Unknown Course',
            timestamp: new Date().toISOString(),
            location: `${Intl.DateTimeFormat().resolvedOptions().timeZone} (${navigator.language})`,
            platform: navigator.userAgent.includes('Mobi') ? 'Mobile' : 'Desktop',
            status: 'unread'
          };

          await addDoc(leadsRef, leadData);
          localStorage.setItem(leadKey, today);
        }
      } catch (err) {
        console.warn("Lead tracking failed silently:", err);
      }
    }, 15000);

    return () => clearTimeout(leadTimer);
  }, [db, user, course, courseId]);

  if (loading) {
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
    { url: course.thumbnailUrl || 'https://picsum.photos/seed/c1/600/400', hint: 'physics lab' },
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

      <main className="flex-1 pb-32 max-w-7xl mx-auto w-full">
        <section className="px-6 space-y-2 mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground italic uppercase">
            {course.title}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-primary font-black uppercase text-[10px] tracking-widest bg-primary/10 px-3 py-1 rounded-full">
              {course.targetExam} Focus
            </span>
            <p className="text-muted-foreground font-bold text-sm">
              Physics Track
            </p>
          </div>
        </section>

        <section className="px-6 mb-8 overflow-x-auto no-scrollbar py-3 border-y border-border">
          <div className="flex items-center gap-3 min-w-max">
            <QuickTab icon={<Radio className="w-4 h-4 text-primary" />} label="Live sessions" />
            <QuickTab icon={<FileText className="w-4 h-4 text-primary" />} label="Tests" />
            <QuickTab icon={<BookOpen className="w-4 h-4 text-primary" />} label="Study Material" />
          </div>
        </section>

        <section className="px-6 mb-12 animate-in zoom-in-95 duration-700">
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {thumbnails.map((thumb, index) => (
                <CarouselItem key={index} className="pl-4 basis-[85%] md:basis-1/2 lg:basis-1/3">
                  <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/10 border border-border/50">
                    <Image 
                      src={thumb.url} 
                      alt="Course Highlight" 
                      fill 
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>

        <section className="px-6 space-y-6 max-w-3xl">
          <div className="space-y-2">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Overview</h2>
            <h3 className="text-3xl font-black text-foreground tracking-tight">About This Module</h3>
          </div>
          <p className="text-muted-foreground leading-relaxed text-lg font-medium">
            {course.description || "This specialized course offers a deep dive into advanced physics concepts tailored specifically for entrance exams."}
          </p>
        </section>
      </main>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[92%] max-w-lg z-50 animate-in slide-in-from-bottom-12 duration-700">
        <div className="bg-card/80 backdrop-blur-3xl border border-border rounded-[3rem] p-4 flex items-center justify-between shadow-2xl">
          <div className="pl-8">
            <p className="text-foreground font-black text-3xl leading-none italic">
              {course.price || '₹2,500'}
            </p>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-2 opacity-60">Full track access</p>
          </div>
          <Button 
            className="rounded-full bg-primary hover:bg-primary/90 text-white font-black px-12 h-16 text-sm uppercase tracking-widest shadow-2xl transition-all active:scale-95"
            onClick={() => router.push(`/dashboard/courses/${courseId}/purchase`)}
          >
            ENROLL NOW
          </Button>
        </div>
      </div>
    </div>
  );
}

function QuickTab({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-secondary border border-border whitespace-nowrap hover:bg-card transition-all group">
      <div className="p-1 rounded-lg group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-sm font-bold text-foreground">{label}</span>
    </button>
  );
}
