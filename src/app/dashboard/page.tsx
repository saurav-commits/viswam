
"use client";

import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, FileText, Sparkles, ChevronRight, Play, BookOpen, Clock, Activity } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

export default function StudentDashboard() {
  const { user, loading } = useUser();
  const firstName = user?.displayName?.split(' ')[0] || 'Student';

  const sessions = [
    { id: 1, title: 'Optics Masterclass', desc: 'Reflection & Refraction', status: 'Live now', color: 'bg-[#8AC7FF]', image: PlaceHolderImages.find(img => img.id === 'session-1')?.imageUrl },
    { id: 2, title: 'Laws of Motion', desc: 'Problem Solving #4', status: 'Upcoming', color: 'bg-[#EE8B60]', image: PlaceHolderImages.find(img => img.id === 'session-2')?.imageUrl },
    { id: 3, title: 'Thermodynamics', desc: 'Heat Transfer Basics', status: 'Recorded', color: 'bg-[#C7D2FE]', image: PlaceHolderImages.find(img => img.id === 'session-3')?.imageUrl },
  ];

  const tests = [
    { id: 1, name: 'Optics Quiz 1', questions: 10, color: 'bg-[#8AC7FF]' },
    { id: 2, name: 'Kinematics', questions: 15, color: 'bg-[#EE8B60]' },
  ];

  return (
    <>
      <TopNav title="Viswam Physics" />
      <div className="p-4 space-y-8 overflow-y-auto max-w-2xl mx-auto w-full pb-24 animate-in fade-in duration-700">
        
        {/* Welcome Section */}
        <section className="space-y-2 pt-4">
          <h1 className="text-3xl font-headline font-bold text-white tracking-tight">
            Welcome, {firstName}!
          </h1>
          <p className="text-muted-foreground text-sm font-medium">Ready for another session of Physics?</p>
        </section>

        {/* Performance Header */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Performance Dashboard</h2>
          </div>
          
          <Card className="bg-[#1A1F2C] border-none rounded-[2rem] overflow-hidden shadow-2xl shadow-black/20">
            <CardContent className="p-7 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  AI Insights
                </h3>
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className="text-sm text-muted-foreground leading-relaxed italic">
                  "{firstName}, your focus on Electromagnetism is showing results! Keep practicing Wave Optics for the upcoming mock."
                </p>
              </div>
              <Button asChild variant="link" className="p-0 h-auto text-primary text-xs font-bold hover:no-underline hover:text-primary/80 transition-colors">
                <Link href="/dashboard/report">View Detailed Performance Report <ChevronRight className="w-3 h-3 ml-1" /></Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-[#1A1F2C] border-none rounded-3xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                 <Clock className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Attendance</h4>
                <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-2">92% Consistency</p>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: '92%' }} />
              </div>
            </Card>
            <Card className="bg-[#1A1F2C] border-none rounded-3xl p-5 space-y-3">
              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                 <FileText className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Mock Tests</h4>
                <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-2">14 / 18 Solved</p>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-accent" style={{ width: '77%' }} />
              </div>
            </Card>
          </div>
        </section>

        {/* Video Sessions Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-primary" />
              <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Active Sessions</h2>
            </div>
            <Link href="/dashboard/sessions" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white transition-colors">See All</Link>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {sessions.map((session) => (
              <Card key={session.id} className={cn("min-w-[280px] border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500", session.color)}>
                <CardContent className="p-0">
                  <div className="p-5 space-y-4">
                    <div className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all">
                       {session.image ? (
                         <Image 
                          src={session.image} 
                          alt={session.title} 
                          fill 
                          className="object-cover opacity-90 group-hover:scale-110 transition-transform duration-700"
                          data-ai-hint="science lecture"
                        />
                       ) : (
                         <Play className="w-12 h-12 text-slate-900 fill-slate-900" />
                       )}
                      
                      {session.status === 'Live now' && (
                         <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/95 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                           <div className="w-1.5 h-1.5 bg-destructive rounded-full animate-pulse" />
                           <span className="text-[10px] font-black text-destructive uppercase tracking-tighter">Live now</span>
                         </div>
                      )}

                      <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                          <Play className="w-5 h-5 text-slate-900 fill-slate-900 ml-1" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1 px-2">
                      <h4 className="font-bold text-slate-900 text-lg leading-tight">{session.title}</h4>
                      <p className="text-slate-700 text-xs font-medium">{session.desc}</p>
                    </div>

                    <Button className="w-full bg-white/40 hover:bg-white/60 text-slate-900 border-none rounded-2xl h-12 text-sm font-bold shadow-sm transition-all">
                      {session.status === 'Live now' ? 'Join Classroom' : 'Watch Recording'}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Tests Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Upcoming Tests</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {tests.map((test) => (
              <Card key={test.id} className={cn("min-w-[220px] border-none rounded-[2rem] overflow-hidden transition-transform active:scale-95", test.color)}>
                <CardContent className="p-6 space-y-5">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shadow-inner">
                    <FileText className="text-slate-900 w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xl leading-tight">{test.name}</h4>
                    <p className="text-slate-700 text-xs font-bold uppercase tracking-wider mt-1 opacity-70">{test.questions} MCQs</p>
                  </div>
                  <Button className="w-full bg-white/40 hover:bg-white/60 text-slate-900 border-none rounded-2xl h-12 text-xs font-bold">
                    Start Test
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Course Upsell */}
        <section className="space-y-6 pb-12">
          <div className="space-y-1">
            <h2 className="text-primary font-bold text-xl tracking-tight">Expand Your Knowledge</h2>
            <p className="text-muted-foreground text-xs font-medium">Unlock full access to specialized preparation courses</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-[#8AC7FF] border-none rounded-[2.5rem] p-7 space-y-6 relative overflow-hidden group">
              <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                <BookOpen className="text-slate-900 w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-3xl tracking-tighter italic">NEET</h4>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold text-slate-900">120+ TESTS</span>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold text-slate-900">DAILY LIVE</span>
                </div>
              </div>
              <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-14 text-sm font-bold shadow-lg shadow-blue-400/20">
                Enroll Now
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>

            <Card className="bg-[#EE8B60] border-none rounded-[2.5rem] p-7 space-y-6 relative overflow-hidden group">
              <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                <BookOpen className="text-slate-900 w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-3xl tracking-tighter italic">JEE/IIT</h4>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold text-slate-900">150+ TESTS</span>
                  <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold text-slate-900">MOCK EXAMS</span>
                </div>
              </div>
              <Button className="w-full bg-slate-900 text-white hover:bg-slate-800 border-none rounded-2xl h-14 text-sm font-bold shadow-lg shadow-coral-400/20">
                Enroll Now
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>
          </div>
        </section>
      </div>
    </>
  );
}
