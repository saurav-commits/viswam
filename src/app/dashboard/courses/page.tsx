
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
    return Array.from(new Set(courses.map(c => c.targetExam).filter(Boolean)));
  }, [courses]);

  const suggestions = useMemo(() => {
    if (!searchQuery || !courses) return [];
    return courses
      .filter(c => c.title?.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 5);
  }, [searchQuery, courses]);

  const sortedAndFilteredCourses = useMemo(() => {
    if (!courses) return [];
    
    let result = [...courses];

    // Filter by search
    if (searchQuery) {
      result = result.filter(c => 
        c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.targetExam?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory) {
      result = result.filter(c => c.targetExam === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      if (sortOrder === 'price-low') {
        const priceA = parseInt(a.price?.replace(/[^0-9]/g, '') || '0');
        const priceB = parseInt(b.price?.replace(/[^0-9]/g, '') || '0');
        return priceA - priceB;
      }
      if (sortOrder === 'price-high') {
        const priceA = parseInt(a.price?.replace(/[^0-9]/g, '') || '0');
        const priceB = parseInt(b.price?.replace(/[^0-9]/g, '') || '0');
        return priceB - priceA;
      }
      if (sortOrder === 'popularity') {
        return (b.popularityScore || 0) - (a.popularityScore || 0);
      }
      return 0; // Default newest (already ordered by query)
    });

    return result;
  }, [courses, searchQuery, selectedCategory, sortOrder]);

  const recentlyViewed = useMemo(() => {
    if (!courses || recentlyViewedIds.length === 0) return [];
    return recentlyViewedIds
      .map(id => courses.find(c => c.id === id))
      .filter(Boolean);
  }, [courses, recentlyViewedIds]);

  const recommendedCourses = useMemo(() => {
    if (!courses) return [];
    // Basic logic: If they viewed a category, suggest others from same category
    const userCategories = recentlyViewed.map(c => c.targetExam);
    if (userCategories.length > 0) {
      return courses
        .filter(c => userCategories.includes(c.targetExam) && !recentlyViewedIds.includes(c.id))
        .slice(0, 3);
    }
    // Fallback to top popularity
    return [...courses].sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0)).slice(0, 3);
  }, [courses, recentlyViewed, recentlyViewedIds]);

  const trendingCourses = useMemo(() => {
    if (!courses) return [];
    return [...courses].sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0)).slice(0, 6);
  }, [courses]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Discovery Hub" />
      
      <main className="max-w-5xl mx-auto px-6 pt-12 space-y-12">
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tight leading-none italic uppercase">Explore tracks</h1>
              <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Find your path to excellence</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative group w-full md:w-[400px]">
                <div className="absolute left-5 top-1/2 -translate-y-1/2">
                  <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <Input 
                  placeholder="Search physics modules..." 
                  className="w-full h-14 pl-14 pr-12 bg-secondary border-none rounded-2xl text-base font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                />
                
                {/* Autocomplete Suggestions */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {suggestions.map((s) => (
                      <button 
                        key={s.id}
                        onClick={() => router.push(`/dashboard/courses/${s.id}`)}
                        className="w-full p-4 flex items-center justify-between hover:bg-secondary transition-colors text-left"
                      >
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{s.title}</span>
                          <span className="text-[10px] uppercase font-black text-muted-foreground">{s.targetExam}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-secondary shadow-sm">
                    <Filter className="w-5 h-5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 bg-card border border-border rounded-[2rem] p-6 shadow-2xl">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Exam Category</h4>
                      <div className="flex flex-wrap gap-2">
                        <Badge 
                          variant={selectedCategory === null ? 'default' : 'secondary'}
                          className="cursor-pointer"
                          onClick={() => setSelectedCategory(null)}
                        >
                          All
                        </Badge>
                        {categories.map(cat => (
                          <Badge 
                            key={cat}
                            variant={selectedCategory === cat ? 'default' : 'secondary'}
                            className="cursor-pointer"
                            onClick={() => setSelectedCategory(cat)}
                          >
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Sort By</h4>
                      <div className="space-y-1">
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

        <Tabs defaultValue="foryou" className="space-y-12">
          <TabsList className="bg-secondary p-1 rounded-full w-full max-w-md">
            <TabsTrigger value="foryou" className="flex-1 rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-11 data-[state=active]:bg-primary data-[state=active]:text-white">
              <Sparkles className="w-3.5 h-3.5 mr-2" /> For You
            </TabsTrigger>
            <TabsTrigger value="trending" className="flex-1 rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-11 data-[state=active]:bg-primary data-[state=active]:text-white">
              <TrendingUp className="w-3.5 h-3.5 mr-2" /> Trending
            </TabsTrigger>
            <TabsTrigger value="all" className="flex-1 rounded-full font-black uppercase text-[10px] tracking-[0.2em] h-11 data-[state=active]:bg-primary data-[state=active]:text-white">
              <LayoutGrid className="w-3.5 h-3.5 mr-2" /> Browse All
            </TabsTrigger>
          </TabsList>

          <TabsContent value="foryou" className="space-y-12 outline-none">
            {recentlyViewed.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center gap-2 px-1">
                  <History className="w-4 h-4 text-primary" />
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Pick up where you left off</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentlyViewed.map(course => <CourseCard key={course.id} course={course} compact />)}
                </div>
              </section>
            )}

            <section className="space-y-6">
              <div className="flex items-center gap-2 px-1">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Recommended Tracks</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {loading ? <LoadingGrid count={3} /> : recommendedCourses.map(course => <CourseCard key={course.id} course={course} highlight />)}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="trending" className="outline-none">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {loading ? <LoadingGrid count={6} /> : trendingCourses.map((course, idx) => (
                 <CourseCard key={course.id} course={course} rank={idx + 1} />
               ))}
            </div>
          </TabsContent>

          <TabsContent value="all" className="outline-none">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {loading ? <LoadingGrid count={6} /> : sortedAndFilteredCourses.length === 0 ? (
                 <div className="col-span-full py-32 text-center opacity-30 flex flex-col items-center gap-4">
                    <BookMarked className="w-16 h-16" />
                    <p className="text-xl font-bold">No tracks match your filters.</p>
                 </div>
               ) : sortedAndFilteredCourses.map(course => <CourseCard key={course.id} course={course} />)}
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
        "w-full px-4 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold transition-all",
        active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"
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
        "w-full text-left group relative",
        compact ? "h-auto" : "h-full"
      )}
    >
      <Card className={cn(
        "border-none rounded-[2.5rem] p-8 flex flex-col justify-between transition-all duration-500 hover:-translate-y-2 h-full shadow-sm overflow-hidden",
        highlight ? "bg-primary text-white shadow-xl shadow-primary/20" : "bg-card border border-border"
      )}>
        {rank !== undefined && (
          <div className="absolute top-6 right-8 text-5xl font-black text-foreground/5 italic">
            #{rank}
          </div>
        )}
        
        <div className="space-y-6">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
            highlight ? "bg-white/10" : "bg-secondary"
          )}>
            <BookMarked className={cn("w-6 h-6", highlight ? "text-white" : "text-primary")} />
          </div>
          
          <div className="space-y-1.5">
            <h3 className={cn("text-2xl font-black leading-tight tracking-tight", highlight ? "text-white" : "text-foreground")}>
              {course.title}
            </h3>
            <p className={cn("text-xs font-bold uppercase tracking-widest", highlight ? "text-white/60" : "text-muted-foreground")}>
              {course.targetExam} Preparation
            </p>
          </div>
        </div>

        {!compact && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-current/10">
            <span className="text-xl font-black">{course.price || '₹2,500'}</span>
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center transition-all",
              highlight ? "bg-white text-primary" : "bg-secondary text-primary group-hover:bg-primary group-hover:text-white"
            )}>
              <ChevronRight className="w-6 h-6" />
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
        <div key={i} className="h-48 bg-secondary rounded-[2.5rem] animate-pulse" />
      ))}
    </>
  );
}
