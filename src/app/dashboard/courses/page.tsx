"use client";

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { useFirestore, useCollection, useDoc, useUser } from '@/firebase';
import { collection, query, orderBy, limit, where, doc } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { 
  Search, 
  ChevronRight,
  BookMarked,
  Zap,
  Star,
  Users,
  Globe
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { countries } from '@/lib/countries';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export default function CoursesLibrary() {
  const db = useFirestore();
  const router = useRouter();
  const { user } = useUser();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  
  const profileRef = useMemo(() => (db && user?.uid) ? doc(db, 'users', user.uid) : null, [db, user?.uid]);
  const { data: profile } = useDoc(profileRef);

  const [activeCountry, setActiveCountry] = useState<string>('Auto');

  const finalCountry = useMemo(() => {
    if (activeCountry === 'Auto') return (profile as any)?.nationality || 'Global';
    return activeCountry;
  }, [activeCountry, profile]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(
      collection(db, 'courses'), 
      where('targetCountry', 'in', [finalCountry, 'Global']),
      orderBy('createdAt', 'desc'), 
      limit(100)
    );
  }, [db, finalCountry]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const genres = useMemo(() => {
    if (!courses) return [];
    return Array.from(new Set(courses.map(c => (c as any).genre).filter(Boolean)));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter(c => {
      const matchSearch = (c as any).title?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchGenre = !selectedGenre || (c as any).genre === selectedGenre;
      return matchSearch && matchGenre;
    });
  }, [courses, searchQuery, selectedGenre]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Curriculum Forge" />
      
      <main className="max-w-[1600px] mx-auto px-6 pt-12 space-y-16 animate-slide-up">
        <section className="space-y-12">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-full text-primary font-black uppercase tracking-[0.3em] text-[10px]">
                <Globe className="w-4 h-4" />
                Regional sync: {finalCountry}
              </div>
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] italic uppercase">Academy<br />Tracks</h1>
              <p className="text-muted-foreground text-xl font-bold uppercase tracking-[0.4em] opacity-60">Elite Professional Nodes</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
              <div className="w-full sm:w-64 space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Country Switch</Label>
                 <Select value={activeCountry} onValueChange={setActiveCountry}>
                    <SelectTrigger className="h-16 bg-secondary border-none rounded-2xl font-bold px-6">
                       <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-80 rounded-2xl">
                       <SelectItem value="Auto" className="font-bold">Sync Profile</SelectItem>
                       <SelectItem value="Global" className="font-bold">Global View</SelectItem>
                       {countries.map(c => (
                         <SelectItem key={c.name} value={c.name} className="font-bold">{c.emoji} {c.name}</SelectItem>
                       ))}
                    </SelectContent>
                 </Select>
              </div>
              <div className="relative group flex-1 xl:w-[400px]">
                <div className="absolute left-8 top-1/2 -translate-y-1/2">
                  <Search className="w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <Input 
                  placeholder="Scan specific tracks..." 
                  className="w-full h-16 pl-20 bg-secondary/60 border-none rounded-2xl text-lg font-black italic focus-visible:ring-4 focus-visible:ring-primary/10 transition-all shadow-inner"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
             <Badge 
               onClick={() => setSelectedGenre(null)}
               className={cn("cursor-pointer px-8 py-3 rounded-full font-black uppercase text-[10px] tracking-widest border-none transition-all duration-500", !selectedGenre ? "bg-primary text-white shadow-xl shadow-primary/30" : "bg-secondary text-muted-foreground hover:bg-muted")}
             >
               GLOBAL CLOUD
             </Badge>
             {genres.map((g: any) => (
               <Badge 
                 key={g}
                 onClick={() => setSelectedGenre(g)}
                 className={cn("cursor-pointer px-8 py-3 rounded-full font-black uppercase text-[10px] tracking-widest border-none transition-all duration-500", selectedGenre === g ? "bg-primary text-white shadow-xl shadow-primary/30" : "bg-secondary text-muted-foreground hover:bg-muted")}
               >
                 {g}
               </Badge>
             ))}
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-12">
             {[1,2,3,4,5,6].map(i => <div key={i} className="h-[450px] bg-secondary rounded-[4rem] animate-pulse" />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="py-60 text-center opacity-30 flex flex-col items-center gap-8">
             <div className="w-32 h-32 bg-secondary rounded-full flex items-center justify-center">
                <BookMarked className="w-16 h-16" />
             </div>
             <p className="text-3xl font-black italic uppercase tracking-tighter">No modules detected for {finalCountry}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-12">
            {filteredCourses.map((course: any, idx) => (
              <Card 
                key={course.id} 
                onClick={() => router.push(`/dashboard/courses/${course.id}`)}
                className={cn(
                  "border-none rounded-[4rem] overflow-hidden group transition-all duration-700 hover:-translate-y-6 cursor-pointer relative shadow-[0_50px_100px_-20px_rgba(0,0,0,0.08)] hover:shadow-2xl active:scale-[0.97]",
                  idx % 3 === 0 ? "bg-[#8AC7FF]" : idx % 3 === 1 ? "bg-[#EE8B60]" : "bg-[#C7D2FE]"
                )}
              >
                <div className="p-12 flex flex-col h-full space-y-10">
                   <div className="flex justify-between items-start">
                      <div className="w-20 h-20 rounded-[2rem] overflow-hidden bg-white/40 shadow-inner group-hover:rotate-12 transition-transform duration-700 p-2 border-2 border-white/20">
                         <img src={course.thumbnail} className="w-full h-full object-cover rounded-[1.2rem]" />
                      </div>
                      <Badge className="bg-slate-900 text-white font-black px-6 py-2 rounded-full uppercase tracking-widest text-[9px] shadow-lg">
                        {course.genre}
                      </Badge>
                   </div>

                   <div className="space-y-4 flex-grow">
                      <div className="flex items-center gap-2 text-slate-900/40 text-[9px] font-black uppercase tracking-[0.2em]">
                         <Zap className="w-3.5 h-3.5 fill-slate-900" /> {course.targetCountry || 'Global Track'}
                      </div>
                      <h3 className="text-4xl font-black text-slate-900 leading-[1] italic uppercase tracking-tighter line-clamp-3">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-4 pt-2">
                         <div className="flex items-center gap-1.5 bg-slate-900/5 px-2 py-1 rounded-lg">
                            <Users className="w-3 h-3 text-slate-900" />
                            <span className="text-[9px] font-black text-slate-900 uppercase">Enrolled</span>
                         </div>
                         <div className="flex items-center gap-1.5 bg-slate-900/5 px-2 py-1 rounded-lg">
                            <Star className="w-3 h-3 text-slate-900 fill-slate-900" />
                            <span className="text-[9px] font-black text-slate-900 uppercase">Elite</span>
                         </div>
                      </div>
                   </div>

                   <div className="pt-10 border-t border-slate-900/10 flex items-center justify-between">
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black text-slate-900/40 uppercase tracking-widest">Enrollment Fee</span>
                         <span className="text-3xl font-black text-slate-900 italic leading-none mt-1">{course.price}</span>
                      </div>
                      <div className="w-16 h-16 rounded-[1.8rem] bg-slate-900 text-white flex items-center justify-center transition-all duration-500 group-hover:scale-110 shadow-xl">
                         <ChevronRight className="w-8 h-8" />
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
