
"use client";

import { useMemo, use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc, useUser } from '@/firebase';
import { doc, collection, addDoc, query, where, getDocs, limit } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  Radio, 
  FileText, 
  BookOpen, 
  Loader2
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

  // Lead tracking logic
  useEffect(() => {
    if (!db || !user || !course || !courseId) return;

    // Track if user stays for more than 15 seconds
    const leadTimer = setTimeout(async () => {
      try {
        const leadKey = `lead_tracked_${user.uid}_${courseId}`;
        const lastTracked = localStorage.getItem(leadKey);
        const today = new Date().toDateString();

        // Prevent duplicate tracking in the same day
        if (lastTracked === today) return;

        // Verify with database to be absolutely sure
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
        <Button variant="ghost" size="icon" className="rounded-full bg-secondary hover:bg-muted">
          <Share2 className="w-6 h-6" />
        </Button>
      </header>

      <main className="flex-1 pb-32 max-w-7xl mx-auto w-full">
        <section className="px-6 space-y-2 mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-foreground">
            {course.title}
          </h1>
          <p className="text-muted-foreground font-medium text-lg">
            {course.targetExam} Preparation Track
          </p>
        </section>

        <section className="px-6 mb-8">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-3 border-y border-border">
            <QuickTab icon={<Radio className="w-4 h-4 text-primary" />} label="Live sessions" />
            <QuickTab icon={<FileText className="w-4 h-4 text-primary" />} label="Tests" />
            <QuickTab icon={<BookOpen className="w-4 h-4 text-primary" />} label="Study Material" />
          </div>
        </section>

        <section className="px-6 mb-12">
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {thumbnails.map((thumb, index) => (
                <CarouselItem key={index} className="pl-4 basis-[85%] md:basis-1/2 lg:basis-1/3">
                  <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-xl shadow-black/20">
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

        <section className="px-6 space-y-4 max-w-3xl">
          <h2 className="text-2xl font-black text-foreground tracking-tight">About This Course</h2>
          <p className="text-muted-foreground leading-relaxed text-lg font-medium">
            {course.description || "This specialized course offers a deep dive into advanced physics concepts tailored specifically for entrance exams."}
          </p>
        </section>
      </main>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[92%] max-w-lg z-50">
        <div className="bg-card/80 backdrop-blur-3xl border border-border rounded-[2.5rem] p-4 flex items-center justify-between shadow-2xl">
          <div className="pl-6">
            <p className="text-foreground font-black text-2xl leading-none">
              {course.price || '₹2,500'}
            </p>
            <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mt-1.5 opacity-60">per month</p>
          </div>
          <Button 
            className="rounded-full bg-primary hover:bg-primary/90 text-white font-black px-10 h-16 text-sm uppercase tracking-widest shadow-2xl transition-all active:scale-95"
            onClick={() => router.push(`/dashboard/courses/${courseId}/purchase`)}
          >
            BUY NOW
          </Button>
        </div>
      </div>
    </div>
  );
}

function QuickTab({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-secondary border border-border whitespace-nowrap hover:bg-card transition-all group">
      <div className="p-1 rounded-lg group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-sm font-bold text-foreground">{label}</span>
    </button>
  );
}
