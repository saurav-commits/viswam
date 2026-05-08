
"use client";

import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Video, FileText, Sparkles, ChevronRight, Play, BookOpen, Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

export default function StudentDashboard() {
  const { user } = useUser();
  const firstName = user?.displayName?.split(' ')[0] || 'Student';

  const sessions = [
    { id: 1, title: 'Optics Masterclass', desc: 'Reflection & Refraction', status: 'Live now', color: 'bg-[#8AC7FF]' },
    { id: 2, title: 'Laws of Motion', desc: 'Problem Solving #4', status: 'Upcoming', color: 'bg-[#EE8B60]' },
  ];

  const tests = [
    { id: 1, name: 'Optics Quiz 1', questions: 10, color: 'bg-[#8AC7FF]' },
    { id: 2, name: 'Kinematics', questions: 15, color: 'bg-[#EE8B60]' },
  ];

  return (
    <>
      <TopNav title="Viswam Physics" />
      <div className="p-4 space-y-8 overflow-y-auto max-w-2xl mx-auto w-full pb-24">
        
        {/* Performance Header */}
        <section className="space-y-4">
          <h2 className="text-primary font-bold text-sm uppercase tracking-widest">Performance Dashboard</h2>
          
          <Card className="bg-[#1A1F2C] border-none rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">AI Report</h3>
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-white/5 p-4 rounded-xl">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Rahul, your focus on Electromagnetism is showing results! Keep practicing Wave Optics for the upcoming mock.
                </p>
              </div>
              <Button asChild variant="link" className="p-0 h-auto text-primary text-xs font-bold">
                <Link href="/dashboard/report">View Detail Report <ChevronRight className="w-3 h-3 ml-1" /></Link>
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-[#1A1F2C] border-none rounded-2xl p-4">
              <h4 className="text-white font-bold text-sm mb-1">Live Attendance</h4>
              <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-2">92% Consistency</p>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: '92%' }} />
              </div>
            </Card>
            <Card className="bg-[#1A1F2C] border-none rounded-2xl p-4">
              <h4 className="text-white font-bold text-sm mb-1">Tests Attended</h4>
              <p className="text-muted-foreground text-[10px] uppercase tracking-wider mb-2">14 / 18 Tests</p>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-accent" style={{ width: '77%' }} />
              </div>
            </Card>
          </div>
        </section>

        {/* Sessions Section */}
        <section className="space-y-4">
          <h2 className="text-primary font-bold text-sm uppercase tracking-widest">Sessions</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {sessions.map((session) => (
              <Card key={session.id} className={cn("min-w-[240px] border-none rounded-3xl overflow-hidden", session.color)}>
                <CardContent className="p-0">
                  <div className="p-4 space-y-3">
                    <div className="bg-white rounded-2xl aspect-square relative overflow-hidden flex items-center justify-center">
                       <Image 
                        src={PlaceHolderImages.find(img => img.id === 'landing-graphic')?.imageUrl || ''} 
                        alt="graphic" 
                        width={100} 
                        height={100}
                        className="opacity-80"
                      />
                      {session.status === 'Live now' && (
                         <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/90 backdrop-blur px-2 py-0.5 rounded-full">
                           <div className="w-1.5 h-1.5 bg-destructive rounded-full animate-pulse" />
                           <span className="text-[10px] font-bold text-destructive uppercase">Live now</span>
                         </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900">{session.title}</h4>
                      <p className="text-slate-700 text-xs">{session.desc}</p>
                    </div>
                    <Button className="w-full bg-white/30 hover:bg-white/40 text-slate-900 border-none rounded-xl h-10 text-xs font-bold">
                      {session.status === 'Live now' ? 'Join live session' : 'Watch now'}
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
          <h2 className="text-primary font-bold text-sm uppercase tracking-widest">Tests</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {tests.map((test) => (
              <Card key={test.id} className={cn("min-w-[200px] border-none rounded-3xl overflow-hidden", test.color)}>
                <CardContent className="p-5 space-y-4">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <FileText className="text-slate-900 w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg">{test.name}</h4>
                    <p className="text-slate-700 text-xs font-medium">{test.questions} Questions</p>
                  </div>
                  <Button className="w-full bg-white/30 hover:bg-white/40 text-slate-900 border-none rounded-xl h-10 text-xs font-bold">
                    Attempt Now
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Course Upsell */}
        <section className="space-y-4 pb-8">
          <div className="space-y-1">
            <h2 className="text-primary font-bold text-lg tracking-tight">You're almost there!</h2>
            <p className="text-muted-foreground text-xs font-medium">Buy your course now & start your preparation</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-[#8AC7FF] border-none rounded-3xl p-5 space-y-4 relative overflow-hidden group">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <BookOpen className="text-slate-900 w-4 h-4" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-xl tracking-tighter italic">NEET</h4>
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-900">TESTS</span>
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-900">LIVE</span>
                </div>
              </div>
              <Button className="w-full bg-white/30 hover:bg-white/40 text-slate-900 border-none rounded-xl h-10 text-xs font-bold">
                Buy now
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>

            <Card className="bg-[#EE8B60] border-none rounded-3xl p-5 space-y-4 relative overflow-hidden group">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <BookOpen className="text-slate-900 w-4 h-4" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-xl tracking-tighter italic">JEE/IIT</h4>
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-900">TESTS</span>
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-900">LIVE</span>
                </div>
              </div>
              <Button className="w-full bg-white/30 hover:bg-white/40 text-slate-900 border-none rounded-xl h-10 text-xs font-bold">
                Buy now
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>
          </div>
        </section>
      </div>
    </>
  );
}
