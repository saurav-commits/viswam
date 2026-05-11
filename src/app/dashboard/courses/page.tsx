
"use client";

import { useMemo, useState } from 'react';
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
  BookMarked
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function CoursesLibrary() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(50));
  }, [db]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    const lowerQuery = searchQuery.toLowerCase();
    return courses.filter(c => 
      c.title?.toLowerCase().includes(lowerQuery) ||
      c.targetExam?.toLowerCase().includes(lowerQuery)
    );
  }, [courses, searchQuery]);

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-32">
      <TopNav title="Courses" />
      
      <main className="max-w-xl mx-auto px-6 pt-8 space-y-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <div className="flex items-center gap-4 text-muted-foreground">
            <Search className="w-5 h-5 cursor-pointer hover:text-foreground transition-colors" />
            <Filter className="w-5 h-5 cursor-pointer hover:text-foreground transition-colors" />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute left-5 top-1/2 -translate-y-1/2">
            <Search className="w-5 h-5 text-muted-foreground" />
          </div>
          <Input 
            placeholder="Search courses..." 
            className="w-full h-16 pl-14 pr-16 bg-secondary border-none rounded-full text-lg text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white hover:bg-primary/90 transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="pt-4 space-y-6">
          {loading ? (
            <div className="flex flex-col gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-secondary rounded-[2.5rem] p-8 flex flex-col justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                  </div>
                  <div className="flex justify-between items-end">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="w-10 h-10 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="py-20 text-center space-y-4 opacity-40">
              <BookMarked className="w-12 h-12 mx-auto" />
              <p className="text-lg">No courses found</p>
            </div>
          ) : (
            filteredCourses.map((course) => (
              <button
                key={course.id}
                onClick={() => router.push(`/dashboard/courses/${course.id}`)}
                className="w-full text-left group"
              >
                <Card className="bg-secondary border-none rounded-[2rem] hover:bg-accent transition-all duration-300 p-8 flex flex-col items-center justify-between min-h-[220px] relative active:scale-[0.98]">
                  <div className="space-y-1 text-center">
                    <h3 className="text-2xl font-bold text-foreground tracking-tight">
                      {course.title}
                    </h3>
                    <p className="text-muted-foreground text-lg font-medium">
                      {course.targetExam}
                    </p>
                  </div>
                  
                  <div className="w-full flex items-end justify-between mt-8">
                    <p className="text-primary font-bold text-lg">
                      {course.price || '₹2,500'}
                    </p>
                    <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>
                </Card>
              </button>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
