
"use client";

import { TopNav } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Video, Calendar, Sparkles, Trophy, ChevronRight, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

export default function StudentDashboard() {
  const { user } = useUser();
  
  const sessions = [
    { id: 1, title: 'Optics: Reflection & Refraction', tutor: 'Dr. Viswanathan', time: '10:30 AM', status: 'Live', image: PlaceHolderImages[1].imageUrl },
    { id: 2, title: 'Laws of Motion - Problem Solving', tutor: 'Prof. Sharma', time: '02:00 PM', status: 'Upcoming', image: PlaceHolderImages[2].imageUrl },
    { id: 3, title: 'Nuclear Physics Introduction', tutor: 'Dr. Viswanathan', time: '04:30 PM', status: 'Upcoming', image: PlaceHolderImages[3].imageUrl },
  ];

  const firstName = user?.displayName?.split(' ')[0] || 'Student';

  return (
    <>
      <TopNav title={`Welcome, ${firstName}`} />
      <div className="p-6 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="frosted-glass border-primary/20 hover:border-primary/40 transition-all cursor-pointer group">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Attendance</CardTitle>
              <Calendar className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">92%</div>
              <Progress value={92} className="h-2 bg-white/5" />
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                Excellent! Keep it up. <Trophy className="w-3 h-3 text-accent" />
              </p>
            </CardContent>
          </Card>

          <Card className="frosted-glass border-accent/20 hover:border-accent/40 transition-all cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tests Attempted</CardTitle>
              <Trophy className="w-5 h-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">14 / 18</div>
              <Progress value={77} className="h-2 bg-white/5" />
              <p className="text-xs text-muted-foreground mt-3">Next: Mock Test - NEET Phase 1</p>
            </CardContent>
          </Card>

          <Card className="frosted-glass border-tertiary/20 hover:border-tertiary/40 transition-all cursor-pointer bg-gradient-to-br from-tertiary/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">AI Insight</CardTitle>
              <Sparkles className="w-5 h-5 text-tertiary" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold leading-tight mb-2">Focus more on Electromagnetism</div>
              <Button asChild variant="link" className="p-0 h-auto text-tertiary text-xs">
                <Link href="/dashboard/report">View Detailed Report <ChevronRight className="w-3 h-3 ml-1" /></Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Live Sessions */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-headline font-bold">Today's Sessions</h3>
            <Button variant="ghost" className="text-primary hover:text-primary/80">View All</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sessions.map((session) => (
              <Card key={session.id} className="overflow-hidden bg-card border-white/5 hover:border-white/10 transition-all group">
                <div className="aspect-video relative overflow-hidden">
                  <Image src={session.image} alt={session.title} fill className="object-cover transition-transform group-hover:scale-105" data-ai-hint="physics lecture" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider",
                      session.status === 'Live' ? "bg-destructive text-white animate-pulse" : "bg-primary text-white"
                    )}>
                      {session.status}
                    </span>
                  </div>
                  {session.status === 'Live' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" className="rounded-full bg-primary w-12 h-12 shadow-xl shadow-primary/20">
                        <Play className="w-6 h-6 fill-white" />
                      </Button>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h4 className="font-bold text-base mb-1 group-hover:text-primary transition-colors">{session.title}</h4>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{session.tutor}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {session.time}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Course Tracks */}
        <section>
          <h3 className="text-xl font-headline font-bold mb-4">Your Courses</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-r from-primary/20 to-transparent border-primary/20 overflow-hidden relative group">
              <div className="absolute right-[-10%] bottom-[-20%] opacity-10 scale-150 rotate-12 transition-transform group-hover:rotate-0">
                <Image src={PlaceHolderImages[4].imageUrl} alt="course" width={300} height={200} data-ai-hint="medical exam" />
              </div>
              <CardContent className="p-6 relative z-10">
                <h4 className="text-2xl font-headline font-bold mb-2">NEET Physics 2024</h4>
                <p className="text-sm text-muted-foreground mb-6 max-w-xs">Complete masterclass covering entire syllabus for medical entrance.</p>
                <Button className="rounded-xl bg-primary hover:bg-primary/90 px-6">Resume Learning</Button>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-accent/20 to-transparent border-accent/20 overflow-hidden relative group">
               <div className="absolute right-[-10%] bottom-[-20%] opacity-10 scale-150 rotate-12 transition-transform group-hover:rotate-0">
                <Image src={PlaceHolderImages[5].imageUrl} alt="course" width={300} height={200} data-ai-hint="physics exam" />
              </div>
              <CardContent className="p-6 relative z-10">
                <h4 className="text-2xl font-headline font-bold mb-2">JEE Advanced Prep</h4>
                <p className="text-sm text-muted-foreground mb-6 max-w-xs">Intensive problem-solving and conceptual physics for engineering aspirants.</p>
                <Button variant="secondary" className="rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 px-6">Go to Course</Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </>
  );
}
