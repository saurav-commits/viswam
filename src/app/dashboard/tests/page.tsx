
"use client";

import { useMemo, useState } from 'react';
import { TopNav } from '@/components/Navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  Search, 
  Filter,
  X,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TestsLibrary() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [takingTestId, setTakingTestId] = useState<string | null>(null);

  const testsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'tests'), orderBy('date', 'desc'));
  }, [db]);

  const { data: tests, loading } = useCollection(db ? testsQuery : null);

  const filteredTests = useMemo(() => {
    if (!tests) return [];
    return tests.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.topics?.some((topic: string) => topic.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [tests, searchQuery]);

  const handleSimulateTest = async (test: any) => {
    if (!db || !user?.uid) return;
    setTakingTestId(test.id);
    
    await new Promise(r => setTimeout(r, 1500));

    const resultData = {
      userId: user.uid,
      testId: test.id,
      testName: test.title,
      score: Math.floor(Math.random() * (test.totalScore || 100)),
      totalScore: test.totalScore || 100,
      topics: test.topics || [],
      date: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'testResults'), resultData);
      toast({
        title: "Test Completed!",
        description: `Record saved for ${test.title}.`,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setTakingTestId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-white font-body pb-32">
      <TopNav title="Tests" />
      
      <main className="max-w-xl mx-auto px-6 pt-8 space-y-8">
        {/* Page Header Icons (Mobile feel) */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold tracking-tight">Tests</h1>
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

        {/* Tabs */}
        <Tabs defaultValue="mcqs" className="w-full">
          <TabsList className="w-full bg-transparent h-12 p-0 border-b border-white/5 rounded-none flex justify-start gap-8">
            <TabsTrigger 
              value="mcqs" 
              className="px-0 h-full rounded-none bg-transparent text-slate-500 font-bold data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-blue-500 transition-all text-base"
            >
              MCQs
            </TabsTrigger>
            <TabsTrigger 
              value="quizzes" 
              className="px-0 h-full rounded-none bg-transparent text-slate-500 font-bold data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-blue-500 transition-all text-base"
            >
              Interactive Quizzes
            </TabsTrigger>
          </TabsList>

          <div className="pt-8 space-y-4">
            {loading ? (
              <div className="flex flex-col gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-32 bg-[#161B26] rounded-[2rem] animate-pulse" />
                ))}
              </div>
            ) : filteredTests.length === 0 ? (
              <div className="py-20 text-center space-y-4 opacity-40">
                <FileText className="w-12 h-12 mx-auto" />
                <p className="text-lg">No tests found</p>
              </div>
            ) : (
              filteredTests.map((test) => (
                <button
                  key={test.id}
                  onClick={() => handleSimulateTest(test)}
                  disabled={takingTestId === test.id}
                  className="w-full text-left group"
                >
                  <Card className="bg-[#161B26] border-none rounded-[2rem] hover:bg-[#1C2331] transition-all duration-300 p-6 relative overflow-hidden active:scale-[0.98]">
                    <div className="flex items-start justify-between">
                      <div className="space-y-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold text-white tracking-tight">
                            {takingTestId === test.id ? 'Starting Test...' : `[${test.title}]`}
                          </h3>
                          <p className="text-slate-500 text-sm font-medium">10 Questions</p>
                        </div>
                      </div>
                      <div className="pt-1">
                        {takingTestId === test.id ? (
                          <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                        ) : (
                          <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-blue-500 transition-colors" />
                        )}
                      </div>
                    </div>
                  </Card>
                </button>
              ))
            )}
          </div>
        </Tabs>
      </main>
    </div>
  );
}
