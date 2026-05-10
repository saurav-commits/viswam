
"use client";

import { useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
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

  const courseRef = useMemo(() => {
    if (!db || !courseId) return null;
    return doc(db, 'courses', courseId);
  }, [db, courseId]);

  const { data: course, loading } = useDoc(courseRef);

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

  // Mock thumbnails for the carousel to match the visual requirement
  const thumbnails = [
    { url: course.thumbnailUrl || 'https://picsum.photos/seed/c1/600/400', hint: 'physics lab' },
    { url: 'https://picsum.photos/seed/c2/600/400', hint: 'study material' },
    { url: 'https://picsum.photos/seed/c3/600/400', hint: 'classroom' },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-body flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 sticky top-0 bg-white/80 backdrop-blur-md z-40 max-w-7xl mx-auto w-full">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-slate-50 hover:bg-slate-100"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full bg-slate-50 hover:bg-slate-100">
          <Share2 className="w-6 h-6" />
        </Button>
      </header>

      <main className="flex-1 pb-32 max-w-7xl mx-auto w-full">
        {/* Title Section */}
        <section className="px-6 space-y-2 mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900">
            [{course.title}]
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            [{course.targetExam} Preparation Track]
          </p>
        </section>

        {/* Quick Tabs Bar */}
        <section className="px-6 mb-8">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-3 border-y border-slate-100">
            <QuickTab icon={<Radio className="w-4 h-4 text-blue-600" />} label="Live sessions" />
            <QuickTab icon={<FileText className="w-4 h-4 text-blue-600" />} label="Tests" />
            <QuickTab icon={<BookOpen className="w-4 h-4 text-blue-600" />} label="Study Material" />
          </div>
        </section>

        {/* Image Carousel */}
        <section className="px-6 mb-12">
          <Carousel opts={{ align: "start" }} className="w-full">
            <CarouselContent className="-ml-4">
              {thumbnails.map((thumb, index) => (
                <CarouselItem key={index} className="pl-4 basis-[85%] md:basis-1/2 lg:basis-1/3">
                  <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-xl shadow-slate-200">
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

        {/* About Section */}
        <section className="px-6 space-y-4 max-w-3xl">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">About This Course</h2>
          <p className="text-slate-600 leading-relaxed text-lg font-medium">
            [{course.description || "This specialized course offers a deep dive into advanced physics concepts tailored specifically for entrance exams. With interactive live sessions and comprehensive mock tests, we ensure you stay ahead of the curve."}]
          </p>
        </section>
      </main>

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[92%] max-w-lg z-50">
        <div className="bg-slate-900/10 backdrop-blur-3xl border border-white/30 rounded-[2.5rem] p-4 flex items-center justify-between shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] ring-1 ring-black/5">
          <div className="pl-6">
            <p className="text-slate-900 font-black text-2xl leading-none">
              [{course.price || '₹2,500'}]
            </p>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1.5 opacity-60">per month</p>
          </div>
          <Button 
            className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black px-10 h-16 text-sm uppercase tracking-widest shadow-2xl shadow-blue-500/20 transition-all active:scale-95"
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
    <button className="flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-slate-50 border border-slate-100 whitespace-nowrap hover:bg-white hover:border-blue-200 transition-all group">
      <div className="p-1 rounded-lg group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-700">{label}</span>
    </button>
  );
}
