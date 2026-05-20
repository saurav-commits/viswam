"use client";

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  GraduationCap, 
  Trash2, 
  Search,
  Check,
  Loader2,
  Camera,
  ChevronRight,
  MoreVertical,
  BookOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { FirestoreService } from '@/lib/storage';
import { cn } from '@/lib/utils';

export default function CourseManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ 
    courseName: '', 
    genre: 'Science', 
    description: '', 
    teacherName: '' 
  });

  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: courses, loading } = useCollection(coursesQuery);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter(c => 
      (c as any).courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c as any).genre?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [courses, searchQuery]);

  const handleCreateCourse = async () => {
    if (!formData.courseName || !selectedFile || !db) {
      window.alert("Please fill in course name and select a thumbnail.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await FirestoreService.createCourse(selectedFile, {
        ...formData,
        teacherName: formData.teacherName || user?.displayName || 'Senior Faculty'
      });
      toast({ title: "Course Created", description: "Metadata anchored to Firestore." });
      setIsDialogOpen(false);
      setFormData({ courseName: '', genre: 'Science', description: '', teacherName: '' });
      setSelectedFile(null);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Creation Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this course and all its metadata?')) return;
    try {
      await deleteDoc(doc(db, 'courses', id));
      toast({ title: "Course Removed" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Curriculum Studio</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Course Architecture Hub</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search modules..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="mr-2 w-5 h-5" /> NEW COURSE
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-72 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
            <BookOpen className="w-20 h-20" />
            <p className="text-xl font-black uppercase italic">No learning tracks established</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course: any) => (
              <Card key={course.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden">
                <div className="flex justify-between items-start">
                   <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden bg-secondary shadow-inner">
                      <img src={course.thumbnailUrl} className="w-full h-full object-cover" />
                   </div>
                   <span className="text-[10px] bg-primary/10 text-primary font-black px-3 py-1 rounded-full uppercase">{course.genre}</span>
                </div>
                
                <div>
                  <h3 className="text-2xl font-black uppercase italic leading-none truncate">{course.courseName}</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2">By {course.teacherName}</p>
                </div>

                <div className="flex items-center gap-4 text-xs font-black text-muted-foreground">
                   <div className="flex items-center gap-1.5"><ChevronRight className="w-3.5 h-3.5" /> {course.totalVideos || 0} Lectures</div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={() => router.push(`/admin/courses/${course.id}`)}
                    className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest transition-all"
                  >
                    MANAGE VIDEOS
                  </Button>
                  <Button variant="ghost" size="icon" className="h-12 w-12 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive/20" onClick={() => handleDelete(course.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">New Academic Track</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Metadata will be anchored to Cloudinary + Firestore</DialogDescription>
          </div>
          
          <div className="space-y-6">
            <div 
              onClick={() => fileInputRef.current?.click()} 
              className="aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary transition-all"
            >
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
               {selectedFile ? (
                 <img src={URL.createObjectURL(selectedFile)} className="w-full h-full object-cover" />
               ) : (
                 <div className="text-center">
                    <Camera className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Track Cover Art</p>
                 </div>
               )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Course Name</Label>
                <Input placeholder="e.g. Physics Pro NEET-24" value={formData.courseName} onChange={(e) => setFormData({...formData, courseName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject Genre</Label>
                  <Input placeholder="e.g. Science" value={formData.genre} onChange={(e) => setFormData({...formData, genre: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instructor Name</Label>
                  <Input placeholder="Lead Faculty" value={formData.teacherName} onChange={(e) => setFormData({...formData, teacherName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Track Description</Label>
                <Textarea placeholder="Describe the curriculum..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="bg-secondary border-none rounded-2xl font-bold px-6 min-h-[100px]" />
              </div>
            </div>

            <Button onClick={handleCreateCourse} disabled={isSubmitting || !formData.courseName || !selectedFile} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all hover:scale-102">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 w-5 h-5" /> : <Check className="mr-2 w-5 h-5" />}
              FORGE TRACK NODE
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
