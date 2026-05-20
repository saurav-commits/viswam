"use client";

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { 
  Search, 
  Filter,
  ChevronRight,
  BookMarked,
  LayoutGrid
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function CoursesLibrary() {
  const db = useFirestore();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(100));
  }, [db]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const genres = useMemo(() => {
    if (!courses) return [];
    return Array.from(new Set(courses.map(c => (c as any).genre).filter(Boolean)));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter(c => {
      const matchSearch = (c as any).courseName?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchGenre = !selectedGenre || (c as any).genre === selectedGenre;
      return matchSearch && matchGenre;
    });
  }, [courses, searchQuery, selectedGenre]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Academy Discovery" />
      
      <main className="max-w-[1440px] mx-auto px-6 pt-12 space-y-16 animate-slide-up">
        <section className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3">
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none italic uppercase">Curriculum Library</h1>
              <p className="text-muted-foreground text-lg font-bold uppercase tracking-[0.3em] opacity-60">Elite Professional Tracks</p>
            </div>
            
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <div className="relative group flex-1 lg:w-[500px]">
                <div className="absolute left-6 top-1/2 -translate-y-1/2">
                  <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <Input 
                  placeholder="Search curriculum tracks..." 
                  className="w-full h-16 pl-16 bg-secondary/80 border-none rounded-[1.5rem] text-lg font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.5rem] bg-secondary">
                 <Filter className="w-6 h-6" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
             <Badge 
               onClick={() => setSelectedGenre(null)}
               className={cn("cursor-pointer px-4 py-2 rounded-full font-black uppercase text-[10px] border-none", !selectedGenre ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:bg-muted")}
             >
               ALL TRACKS
             </Badge>
             {genres.map((g: any) => (
               <Badge 
                 key={g}
                 onClick={() => setSelectedGenre(g)}
                 className={cn("cursor-pointer px-4 py-2 rounded-full font-black uppercase text-[10px] border-none", selectedGenre === g ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:bg-muted")}
               >
                 {g}
               </Badge>
             ))}
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
             {[1,2,3,4,5,6].map(i => <div key={i} className="h-80 bg-secondary rounded-[3.5rem] animate-pulse" />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <BookMarked className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase">No modules detected in range</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredCourses.map((course: any, idx) => (
              <Card 
                key={course.id} 
                onClick={() => router.push(`/dashboard/courses/${course.id}`)}
                className={cn(
                  "border-none rounded-[3.5rem] overflow-hidden group transition-all duration-700 hover:-translate-y-4 cursor-pointer relative shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] hover:shadow-2xl active:scale-[0.98]",
                  idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
                )}
              >
                <div className="p-10 flex flex-col h-full space-y-8">
                   <div className="flex justify-between items-start">
                      <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden bg-white/30 shadow-inner group-hover:rotate-12 transition-transform duration-500">
                         <img src={course.thumbnailUrl} className="w-full h-full object-cover" />
                      </div>
                      <Badge className="bg-slate-900 text-white font-black px-4 py-1.5 rounded-full uppercase tracking-tighter text-[9px]">
                        {course.genre}
                      </Badge>
                   </div>

                   <div className="space-y-3 flex-grow">
                      <h3 className="text-3xl font-black text-slate-900 leading-tight italic uppercase tracking-tighter line-clamp-2">
                        {course.courseName}
                      </h3>
                      <p className="text-slate-900/50 text-[10px] font-black uppercase tracking-widest">
                        Faculty: {course.teacherName}
                      </p>
                   </div>

                   <div className="pt-8 border-t border-slate-900/10 flex items-center justify-between">
                      <div className="flex flex-col">
                         <span className="text-[8px] font-black text-slate-900/40 uppercase tracking-widest">Enrollment Fee</span>
                         <span className="text-2xl font-black text-slate-900 italic leading-none">{course.price || '₹2,500'}</span>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center transition-all group-hover:scale-110">
                         <ChevronRight className="w-6 h-6" />
                      </div>
                   </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
