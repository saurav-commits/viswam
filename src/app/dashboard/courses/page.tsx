"use client";

import { useMemo, useState, useEffect } from 'react';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card } from '@/components/ui/card';
import { 
  Search, 
  Filter,
  X,
  ChevronRight,
  Loader2,
  BookMarked,
  Sparkles,
  TrendingUp,
  History,
  LayoutGrid,
  Check
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from '@/components/ui/badge';

export default function CoursesLibrary() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'newest' | 'price-low' | 'price-high' | 'popularity'>('newest');
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load recently viewed from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('viswam_recent_courses');
    if (saved) {
      setRecentlyViewedIds(JSON.parse(saved).slice(0, 5));
    }
  }, []);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(100));
  }, [db]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const categories = useMemo(() => {
    if (!courses) return [];
    return Array.from(new Set(courses.map(c => (c as any).targetExam).filter(Boolean)));
  }, [courses]);

  const suggestions = useMemo(() => {
    if (!searchQuery || !courses) return [];
    return courses
      .filter(c => (c as any).title?.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 5);
  }, [searchQuery, courses]);

  const sortedAndFilteredCourses = useMemo(() => {
    if (!courses) return [];
    
    let result = [...courses];

    // Filter by search
    if (searchQuery) {
      result = result.filter(c => 
        (c as any).title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c as any).targetExam?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory) {
      result = result.filter(c => (c as any).targetExam === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      if (sortOrder === 'price-low') {
        const priceA = parseInt((a as any).price?.replace(/[^0-9]/g, '') || '0');
        const priceB = parseInt((b as any).price?.replace(/[^0-9]/g, '') || '0');
        return priceA - priceB;
      }
      if (sortOrder === 'price-high') {
        const priceA = parseInt((a as any).price?.replace(/[^0-9]/g, '') || '0');
        const priceB = parseInt((b as any).price?.replace(/[^0-9]/g, '') || '0');
        return priceB - priceA;
      }
      if (sortOrder === 'popularity') {
        return ((b as any).popularityScore || 0) - ((a as any).popularityScore || 0);
      }
      return 0; // Default newest (already ordered by query)
    });

    return result;
  }, [courses, searchQuery, selectedCategory, sortOrder]);

  const recentlyViewed = useMemo(() => {
    if (!courses || recentlyViewedIds.length === 0) return [];
    return recentlyViewedIds
      .map(id => courses.find(c => (c as any).id === id))
      .filter(Boolean);
  }, [courses, recentlyViewedIds]);

  const recommendedCourses = useMemo(() => {
    if (!courses) return [];
    // Basic logic: If they viewed a category, suggest others from same category
    const userCategories = recentlyViewed.map(c => (c as any).targetExam);
    if (userCategories.length > 0) {
      return courses
        .filter(c => userCategories.includes((c as any).targetExam) && !recentlyViewedIds.includes((c as any).id))
        .slice(0, 3);
    }
    // Fallback to top popularity
    return [...courses].sort((a, b) => ((b as any).popularityScore || 0) - ((a as any).popularityScore || 0)).slice(0, 3);
  }, [courses, recentlyViewed, recentlyViewedIds]);

  const trendingCourses = useMemo(() => {
    if (!courses) return [];
    return [...courses].sort((a, b) => ((b as any).popularityScore || 0) - ((a as any).popularityScore || 0)).slice(0, 8);
  }, [courses]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Discovery Hub" />
      
      <main className="max-w-[1440px] mx-auto px-6 pt-12 space-y-16 animate-slide-up">
        <section className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3">
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none italic uppercase">Explore tracks</h1>
              <p className="text-muted-foreground text-lg font-bold uppercase tracking-[0.3em] opacity-60">Path to Excellence</p>
            </div>
            
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <div className="relative group flex-1 lg:w-[500px]">
                <div className="absolute left-6 top-1/2 -translate-y-1/2">
                  <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <Input 
                  placeholder="Search academic modules..." 
                  className="w-full h-16 pl-16 pr-12 bg-secondary/80 border-none rounded-[1.5rem] text-lg font-bold focus-visible:ring-2 focus-visible:ring-primary/20 tap-highlight-none"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-card border border-border rounded-[2rem] shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {suggestions.map((s) => (
                      <button 
                        key={(s as any).id}
                        onClick={() => router.push(`/dashboard/courses/${(s as any).id}`)}
                        className="w-full p-5 flex items-center justify-between hover:bg-secondary transition-colors text-left group"
                      >
                        <div className="flex flex-col">
                          <span className="font-black text-lg italic uppercase tracking-tighter">{(s as any).title}</span>
                          <span className="text-[10px] uppercase font-black text-primary tracking-widest mt-1">{(s as any).targetExam}</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.5rem] bg-secondary shadow-sm hover:bg-muted active:scale-95 transition-all">
                    <Filter className="w-6 h-6" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 bg-card border-none rounded-[2.5rem] p-8 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] outline-none" align="end">
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Exam Category</h4>
                      <div className="flex flex-wrap gap-2.5">
                        <Badge 
                          variant={selectedCategory === null ? 'default' : 'secondary'}
                          className="cursor-pointer px-4 py-1.5 rounded-full font-black text-[10px] uppercase"
                          onClick={() => setSelectedCategory(null)}
                        >
                          All
                        </Badge>
                        {categories.map(cat => (
                          <Badge 
                            key={cat as string}
                            variant={selectedCategory === cat ? 'default' : 'secondary'}
                            className="cursor-pointer px-4 py-1.5 rounded-full font-black text-[10px] uppercase"
                            onClick={() => setSelectedCategory(cat as string)}
                          >
                            {cat as string}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Sort By</h4>
                      <div className="space-y-2">
                        <SortItem label="Popularity" active={sortOrder === 'popularity'} onClick={() => setSortOrder('popularity')} />
                        <SortItem label="Newest" active={sortOrder === 'newest'} onClick={() => setSortOrder('newest')} />
                        <SortItem label="Price: Low to High" active={sortOrder === 'price-low'} onClick={() => setSortOrder('price-low')} />
                        <SortItem label="Price: High to Low" active={sortOrder === 'price-high'} onClick={() => setSortOrder('price-high')} />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </section>

        <Tabs defaultValue="all" className="space-y-12">
          <TabsList className="bg-secondary/50 p-1.5 rounded-full w-full max-w-2xl mx-auto lg:mx-0 shadow-inner overflow-x-auto no-scrollbar flex mb-8">
            <TabsTrigger value="foryou" className="flex-1 min-w-max rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all shadow-sm">
              <Sparkles className="w-4 h-4 mr-2" /> For You
            </TabsTrigger>
            <TabsTrigger value="trending" className="flex-1 min-w-max rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all shadow-sm">
              <TrendingUp className="w-4 h-4 mr-2" /> Trending
            </TabsTrigger>
            <TabsTrigger value="all" className="flex-1 min-w-max rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-12 data-[state=active]:bg-primary data-[state=active]:text-white transition-all shadow-sm">
              <LayoutGrid className="w-4 h-4 mr-2" /> Browse Hub
            </TabsTrigger>
          </TabsList>

          <TabsContent value="foryou" className="space-y-16 mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            {recentlyViewed.length > 0 && (
              <section className="space-y-8">
                <div className="flex items-center gap-3 px-1">
                  <History className="w-5 h-5 text-primary" />
                  <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Continue Learning</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {recentlyViewed.map(course => <CourseCard key={(course as any).id} course={course} compact />)}
                </div>
              </section>
            )}

            <section className="space-y-8">
              <div className="flex items-center gap-3 px-1">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Tailored Insights</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {loading ? <LoadingGrid count={4} /> : recommendedCourses.map(course => <CourseCard key={(course as any).id} course={course} highlight />)}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="trending" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
               {loading ? <LoadingGrid count={8} /> : trendingCourses.map((course, idx) => (
                 <CourseCard key={(course as any).id} course={course} rank={idx + 1} />
               ))}
            </div>
          </TabsContent>

          <TabsContent value="all" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
               {loading ? <LoadingGrid count={12} /> : sortedAndFilteredCourses.length === 0 ? (
                 <div className="col-span-full py-40 text-center opacity-30 flex flex-col items-center gap-6">
                    <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
                      <BookMarked className="w-12 h-12" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-2xl font-black italic uppercase tracking-tighter">No modules match</p>
                      <p className="text-sm font-bold uppercase tracking-widest">Try adjusting your filters</p>
                    </div>
                 </div>
               ) : sortedAndFilteredCourses.map(course => <CourseCard key={(course as any).id} course={course} />)}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function SortItem({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full px-5 py-3.5 rounded-2xl flex items-center justify-between text-xs font-black uppercase tracking-widest transition-all",
        active ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-secondary/80"
      )}
    >
      {label}
      {active && <Check className="w-4 h-4" />}
    </button>
  );
}

function CourseCard({ course, compact, highlight, rank }: { course: any, compact?: boolean, highlight?: boolean, rank?: number }) {
  const router = useRouter();
  
  return (
    <button 
      onClick={() => router.push(`/dashboard/courses/${course.id}`)}
      className={cn(
        "w-full text-left group relative tap-highlight-none",
        compact ? "h-auto" : "h-full"
      )}
    >
      <Card className={cn(
        "border-none rounded-[3rem] p-10 flex flex-col justify-between transition-all duration-700 hover:-translate-y-3 h-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] overflow-hidden active:scale-95",
        highlight ? "bg-primary text-white shadow-2xl shadow-primary/30" : "bg-card border border-border/50 hover:shadow-2xl"
      )}>
        {rank !== undefined && (
          <div className="absolute top-10 right-10 text-7xl font-black text-foreground/5 italic leading-none">
            #{rank}
          </div>
        )}
        
        <div className="space-y-8">
          <div className={cn(
            "w-16 h-16 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner transition-transform group-hover:scale-110 duration-500",
            highlight ? "bg-white/10" : "bg-secondary"
          )}>
            <BookMarked className={cn("w-8 h-8", highlight ? "text-white" : "text-primary")} />
          </div>
          
          <div className="space-y-3">
            <h3 className={cn("text-2xl md:text-3xl font-black leading-tight tracking-tighter italic uppercase", highlight ? "text-white" : "text-foreground")}>
              {course.title}
            </h3>
            <div className={cn(
              "text-[9px] font-black uppercase tracking-[0.3em] inline-block px-3 py-1 rounded-full",
              highlight ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
            )}>
              {course.targetExam} PREP
            </div>
          </div>
        </div>

        {!compact && (
          <div className="flex items-center justify-between mt-10 pt-8 border-t border-current/10">
            <span className="text-xl md:text-2xl font-black italic">{course.price || '₹2,500'}</span>
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
              highlight ? "bg-white text-primary" : "bg-secondary text-primary group-hover:bg-primary group-hover:text-white group-hover:rotate-45"
            )}>
              <ChevronRight className="w-7 h-7" />
            </div>
          </div>
        )}
      </Card>
    </button>
  );
}

function LoadingGrid({ count }: { count: number }) {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="h-72 bg-secondary rounded-[3rem] animate-pulse" />
      ))}
    </>
  );
}
