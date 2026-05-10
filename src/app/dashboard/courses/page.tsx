
"use client";

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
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

export default function CoursesLibrary() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter(c => 
      c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.targetExam?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [courses, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0A0D14] text-white font-body pb-32">
      <TopNav title="Courses" />
      
      <main className="max-w-xl mx-auto px-6 pt-8 space-y-8">
        {/* Page Header Icons */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <div className="flex items-center gap-4 text-slate-400">
            <Search className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
            <Filter className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
          </div>
        </div>

        {/* Custom Search Bar */}
        <div className="relative group">
          <div className="absolute left-5 top-1/2 -translate-y-1/2">
            <Search className="w-5 h-5 text-slate-400" />
          </div>
          <Input 
            placeholder="Search files..." 
            className="w-full h-16 pl-14 pr-16 bg-[#161B26] border-none rounded-full text-lg text-white placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-blue-500/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-500 transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Course List */}
        <div className="pt-4 space-y-6">
          {loading ? (
            <div className="flex flex-col gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-[#161B26] rounded-[2rem] animate-pulse" />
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
                <Card className="bg-[#161B26] border-none rounded-[2rem] hover:bg-[#1C2331] transition-all duration-300 p-8 flex flex-col items-center justify-between min-h-[220px] relative active:scale-[0.98]">
                  <div className="space-y-1 text-center">
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                      [{course.title}]
                    </h3>
                    <p className="text-slate-500 text-lg font-medium">
                      [{course.targetExam}]
                    </p>
                  </div>
                  
                  <div className="w-full flex items-end justify-between mt-8">
                    <p className="text-blue-500 font-bold text-lg">
                      [₹{course.price || '2,500'}]
                    </p>
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                      <ChevronRight className="w-6 h-6 text-white" />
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
