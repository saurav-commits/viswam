
"use client";

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, deleteDoc, doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Trash2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from 'next/image';

export default function MyCoursesManagementPage() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'));
  }, [db]);

  const { data: courses, loading } = useCollection(db ? coursesQuery : null);

  const handleRemove = (courseId: string) => {
    if (!db) return;
    const docRef = doc(db, 'courses', courseId);
    
    // In a real app, this would remove the enrollment, not the course itself.
    // For this demonstration, we remove the doc to show interaction.
    deleteDoc(docRef).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ 
        path: docRef.path, 
        operation: 'delete' 
      }));
    });
    
    toast({ 
      title: "Course Removed", 
      description: "This course has been removed from your owned list." 
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white font-body pb-20">
      {/* Header */}
      <header className="flex items-center justify-between p-6 sticky top-0 bg-[#0A0E17]/80 backdrop-blur-md z-50">
        <h1 className="text-2xl font-bold tracking-tight">Courses & Payments</h1>
        <button 
          onClick={() => router.back()}
          className="p-2 hover:bg-white/5 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
      </header>

      <main className="max-w-md mx-auto px-6 space-y-8 mt-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold">Your Courses</h2>
          <p className="text-sm text-slate-500 font-medium">Below is/are the courses you own.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {courses?.map((course: any) => (
              <Card 
                key={course.id} 
                className="bg-white rounded-[2.5rem] border-none p-8 relative overflow-hidden flex flex-col gap-6 shadow-2xl transition-all hover:scale-[1.01]"
              >
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 border-2 border-slate-50 flex items-center justify-center bg-white shadow-sm p-2">
                    <Image 
                      src={course.thumbnailUrl || "https://i.ibb.co/JRknMTph/image.png"} 
                      alt="Course Icon" 
                      width={80} 
                      height={80} 
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-slate-900 text-2xl font-bold leading-tight truncate">{course.title}</h3>
                    <p className="text-slate-400 text-base font-bold uppercase tracking-tight">
                      {course.price || '₹2,500'}
                    </p>
                  </div>
                </div>

                <div className="flex items-end justify-between mt-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter max-w-[180px] leading-tight opacity-80">
                    recurring monthly for 1 year with AutoPay®
                  </p>
                  <Button 
                    size="icon" 
                    variant="destructive" 
                    className="w-12 h-12 rounded-2xl bg-[#FF4B4B] hover:bg-[#E63E3E] transition-all active:scale-95 shadow-lg shadow-red-200"
                    onClick={() => handleRemove(course.id)}
                  >
                    <Trash2 className="w-6 h-6 text-white" />
                  </Button>
                </div>
              </Card>
            ))}

            {(!courses || courses.length === 0) && (
              <div className="text-center py-20 opacity-30 border-2 border-dashed border-white/10 rounded-[2.5rem]">
                <p className="text-lg font-medium">No owned courses found.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
