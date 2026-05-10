
"use client";

import { useMemo, useEffect, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  Play, 
  Activity, 
  MonitorPlay, 
  Rocket, 
  BookMarked,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, limit, orderBy, doc, where } from 'firebase/firestore';
import { DailyQuiz } from '@/components/DailyQuiz';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function StudentDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';

  const [liveTodayTime, setLiveTodayTime] = useState<number>(0);

  const isAdmin = useMemo(() => {
    return user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  }, [user?.email]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    
    if (isAdmin && !isPreview) {
      router.replace('/admin');
    }
  }, [user, authLoading, router, isAdmin, isPreview]);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);

  // Synchronize local timer with Firestore and start ticking
  useEffect(() => {
    if (profile && (profile as any).dailyTimeSeconds !== undefined) {
      setLiveTodayTime((profile as any).dailyTimeSeconds);
    }
  }, [profile]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTodayTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const firstName = useMemo(() => {
    if (isAdmin) return "Admin";
    return (profile as any)?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Student';
  }, [isAdmin, profile, user?.displayName]);

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
  };

  const totalTime = (profile as any)?.totalTimeSeconds || 0;
  const activeDays = (profile as any)?.activeDaysCount || 1;
  const averageTime = totalTime / activeDays;

  const sessionsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'sessions'), orderBy('startTime', 'desc'), limit(10));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const testsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'tests'), orderBy('date', 'desc'), limit(3));
  }, [db]);

  const testResultsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'testResults'), where('userId', '==', user.uid));
  }, [db, user?.uid]);

  const attendanceQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'dailyCheckins'), where('userId', '==', user.uid));
  }, [db, user?.uid]);

  const { data: dbSessions, loading: sessionsLoading } = useCollection(db ? sessionsQuery : null);
  const { data: dbCourses, loading: coursesLoading } = useCollection(db ? coursesQuery : null);
  const { data: dbTests, loading: testsLoading } = useCollection(db ? testsQuery : null);
  const { data: userResults } = useCollection(db ? testResultsQuery : null);
  const { data: userAttendance } = useCollection(db ? attendanceQuery : null);

  // Calculate Dynamic Mock Rank
  const mockRank = useMemo(() => {
    if (!userResults || !userAttendance) return '#--';
    
    // Factors for ranking:
    // 1. Average Test Percentage (Weight: 60)
    // 2. Attendance Count (Weight: 20)
    // 3. Time Spent (Weight: 20)
    
    const avgScore = userResults.length > 0 
      ? userResults.reduce((acc, curr: any) => acc + (curr.score / (curr.totalScore || 100)), 0) / userResults.length 
      : 0;
    
    const attendanceFactor = Math.min(userAttendance.length / 30, 1); // Goal: 30 days active
    const timeFactor = Math.min(totalTime / (3600 * 50), 1); // Goal: 50 hours total
    
    const performanceScore = (avgScore * 60) + (attendanceFactor * 20) + (timeFactor * 20);
    
    // Assume a pool of 12,450 students. High score = low rank number.
    // Base rank 5000, subtract performance. Max performance 100 points.
    // If score is 0, rank is high (e.g., 10000). If score is 100, rank is low (e.g., 1).
    if (performanceScore === 0) return '#10k+';
    
    const calculatedRank = Math.max(1, Math.floor(10000 - (performanceScore * 99.5)));
    return `#${calculatedRank.toLocaleString()}`;
  }, [userResults, userAttendance, totalTime]);

  if (authLoading || (isAdmin && !isPreview)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <TopNav title={isPreview ? "Dashboard Preview" : "Dashboard"} />
      <DailyQuiz />
      <div className="p-4 md:p-8 space-y-12 overflow-y-auto max-w-7xl mx-auto w-full pb-24 animate-in fade-in duration-700">
        
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-4">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold text-white tracking-tight">
              Hello, {firstName}! 👋
            </h1>
            <p className="text-muted-foreground text-base md:text-lg font-medium max-w-md">
              {isPreview ? "Viewing dashboard exactly as a student sees it." : "You've completed 85% of this week's goals. Keep it up!"}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 lg:w-auto w-full">
            <Button asChild size="lg" className="h-16 px-8 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all group flex-1 lg:flex-none">
              <Link href="/dashboard/sessions">
                <Rocket className="w-5 h-5 mr-3 group-hover:animate-bounce" />
                Continue Learning
              </Link>
            </Button>
            
            {isAdmin && (
              <Button asChild size="lg" variant="outline" className="h-16 px-8 rounded-2xl border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 font-bold text-lg shadow-xl shadow-cyan-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all group flex-1 lg:flex-none">
                <Link href="/admin">
                  <ShieldCheck className="w-5 h-5 mr-3" />
                  Exit Preview
                </Link>
              </Button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-12">
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Personalized AI Insights</h2>
              </div>
              
              <Card className="bg-[#1A1F2C] border-none rounded-[2rem] overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[60px] rounded-full -mr-24 -mt-24" />
                <CardContent className="p-8 space-y-6 relative z-10">
                  <div className="bg-white/5 p-6 md:p-8 rounded-[1.5rem] border border-white/5 backdrop-blur-sm">
                    <p className="text-base md:text-lg text-foreground/90 leading-relaxed font-medium">
                      "Based on your recent tests, you're excelling in <span className="text-primary">Ray Optics</span>. We suggest focusing on <span className="text-accent">Fluids</span> to maintain your rank."
                    </p>
                  </div>
                  <Button asChild variant="link" className="p-0 h-auto text-primary text-sm font-bold hover:no-underline group">
                    <Link href="/dashboard/report" className="flex items-center">
                      Full Performance Breakdown <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-[#1A1F2C] border-none rounded-3xl p-6 flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                     <MonitorPlay className="w-6 h-6 text-primary" />
                   </div>
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Today's Activity</p>
                     <h4 className="text-white font-bold text-xl">{formatTime(liveTodayTime)}</h4>
                     <p className="text-[9px] text-muted-foreground mt-0.5 font-medium">Avg: {formatTime(averageTime)}/day</p>
                   </div>
                </Card>
                <Card className="bg-[#1A1F2C] border-none rounded-3xl p-6 flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
                     <Activity className="w-6 h-6 text-accent" />
                   </div>
                   <div>
                     <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Mock Rank</p>
                     <h4 className="text-white font-bold text-2xl">{mockRank}</h4>
                     <p className="text-[9px] text-muted-foreground mt-0.5 font-medium">Based on performance</p>
                   </div>
                </Card>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Recent Sessions</h2>
                </div>
                <Link href="/dashboard/sessions" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white transition-colors">Library</Link>
              </div>
              
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                {sessionsLoading ? (
                  [1, 2, 3].map((i) => (
                    <div key={i} className="min-w-[320px] h-[360px] bg-white/5 rounded-[2.5rem] animate-pulse" />
                  ))
                ) : (
                  dbSessions?.map((session: any, idx) => (
                    <Card key={session.id} className={cn("min-w-[320px] md:min-w-[380px] border-none rounded-[2.5rem] overflow-hidden group transition-all duration-500", idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]")}>
                      <CardContent className="p-0">
                        <div className="p-6 space-y-5">
                          <Link href={`/dashboard/sessions/${session.id}`} className="block">
                            <div className="bg-white/80 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center shadow-lg cursor-pointer">
                              {session.thumbnailUrl ? (
                                <Image src={session.thumbnailUrl} alt={session.title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" unoptimized />
                              ) : (
                                <Play className="w-12 h-12 text-slate-900 fill-slate-900" />
                              )}
                            </div>
                          </Link>
                          <div className="space-y-1 px-2">
                            <h4 className="font-bold text-slate-900 text-xl leading-tight truncate">{session.title}</h4>
                            <p className="text-slate-800 text-sm font-semibold opacity-70">By {session.tutor}</p>
                          </div>
                          <Button asChild className="w-full bg-slate-900 text-white hover:bg-slate-800 rounded-2xl h-14 font-bold shadow-sm">
                            <Link href={`/dashboard/sessions/${session.id}`}>
                              {session.status === 'live' ? 'Join Now' : 'Start Watching'}
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-12">
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-bold text-xs uppercase tracking-widest">My Courses</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {coursesLoading ? (
                  [1, 2].map(i => <div key={i} className="h-48 bg-white/5 rounded-[2.5rem] animate-pulse" />)
                ) : (
                  dbCourses?.slice(0, 2).map((course: any) => (
                    <Card key={course.id} className="border-none rounded-[2.5rem] p-8 space-y-10 relative overflow-hidden group min-h-[220px] transition-all shadow-xl shadow-slate-200" style={{ backgroundColor: course.color || '#8AC7FF' }}>
                      <div className="relative z-10 space-y-2">
                        <div className="bg-slate-900/10 backdrop-blur-md px-4 py-1.5 rounded-full inline-block">
                           <h4 className="font-black text-slate-900 text-2xl tracking-tighter italic uppercase">{course.targetExam}</h4>
                        </div>
                        <p className="text-slate-900 text-lg font-bold truncate leading-tight">{course.title}</p>
                      </div>
                      <Button asChild className="w-full bg-slate-900 text-white rounded-2xl h-14 font-bold relative z-10 hover:bg-slate-800">
                        <Link href={`/dashboard/courses/${course.id}`}>View Course</Link>
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <h2 className="text-primary font-bold text-xs uppercase tracking-widest">Recent Tests</h2>
                </div>
                <Link href="/dashboard/tests" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white">Library</Link>
              </div>
              <div className="space-y-4">
                {testsLoading ? (
                  [1, 2].map(i => <div key={i} className="h-24 bg-white/5 rounded-3xl animate-pulse" />)
                ) : (
                  dbTests?.map((test: any, idx) => (
                    <Card key={test.id} className={cn("border-none rounded-[2.2rem] overflow-hidden transition-all", idx % 2 === 0 ? "bg-[#EE8B60]" : "bg-[#8AC7FF]")}>
                      <CardContent className="p-6 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                            <FileText className="text-slate-900 w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-900 text-base leading-tight truncate">{test.title}</h4>
                            <p className="text-slate-800 text-[10px] font-bold uppercase tracking-wider opacity-60">Score: {test.totalScore}</p>
                          </div>
                        </div>
                        <Button asChild size="icon" className="bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 rounded-full shrink-0">
                          <Link href="/dashboard/tests">
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
