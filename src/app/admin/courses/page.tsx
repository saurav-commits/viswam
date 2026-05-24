
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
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
  BookOpen,
  DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy, where, getDocs, writeBatch } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary } from '@/lib/storage';
import { cn } from '@/lib/utils';
import { uploadCourse } from '@/services/courseService';

export default function CourseManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [selectedThumb, setSelectedThumb] = useState<File | null>(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    genre: 'Physics', 
    description: '', 
    teacher: '',
    price: '2500'
  });

  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: courses, loading } = useCollection(coursesQuery);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter(c => 
      (c as any).title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [courses, searchQuery]);

  const handleCreateCourse = async () => {
    if (!formData.title || !selectedThumb || !db || !user) {
      toast({ variant: "destructive", title: "Missing Intel", description: "All fields are required to anchor a track." });
      return;
    }
    
    setIsSubmitting(true);
    setUploadProgress(10);
    
    // Simulate progress while uploading
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => (prev < 90 ? prev + 10 : prev));
    }, 400);

    try {
      // 1. Upload thumbnail to Cloudinary
      const thumbnailUrl = await uploadFileToCloudinary(selectedThumb, 'courses/thumbnails');
      setUploadProgress(70);

      // 2. Call the standardized course service
      const result = await uploadCourse({
        title: formData.title,
        description: formData.description,
        thumbnail: thumbnailUrl,
        teacher: formData.teacher || user.displayName || 'Academy Faculty',
        price: formData.price.startsWith('₹') ? formData.price : `₹${formData.price}`,
        genre: formData.genre
      });

      clearInterval(progressInterval);

      if (result.success) {
        setUploadProgress(100);
        toast({ title: "Curriculum Published", description: "Track anchored successfully. Redirecting to Asset Control." });
        
        setTimeout(() => {
          setIsDialogOpen(false);
          resetForm();
          router.push('/admin/manage?tab=courses');
        }, 1000);
      } else {
        throw new Error(result.error);
      }
    } catch (e: any) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Publish Failed", description: e.message });
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ title: '', genre: 'Physics', description: '', teacher: '', price: '2500' });
    setSelectedThumb(null);
    setUploadProgress(0);
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently purge this track and all associated lectures?')) return;
    
    try {
      const batch = writeBatch(db);
      const videoSnap = await getDocs(query(collection(db, 'course_videos'), where('courseId', '==', id)));
      videoSnap.forEach(v => batch.delete(doc(db, 'course_videos', v.id)));
      batch.delete(doc(db, 'courses', id));
      await batch.commit();
      toast({ title: "Track Purged" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted shadow-sm">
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
            <Input placeholder="Search tracks..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="mr-2 w-5 h-5" /> NEW TRACK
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
            <p className="text-xl font-black uppercase italic">No curriculum nodes anchored</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course: any) => (
              <Card key={course.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden border border-border/50">
                <div className="flex justify-between items-start">
                   <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden bg-secondary shadow-inner">
                      <img src={course.thumbnail} className="w-full h-full object-cover" alt="Thumbnail" />
                   </div>
                   <div className="flex flex-col items-end gap-2">
                     <span className="text-[9px] bg-primary/10 text-primary font-black px-3 py-1 rounded-full uppercase tracking-tighter">{course.genre}</span>
                     <span className="text-[11px] font-black italic text-foreground/60">{course.price}</span>
                   </div>
                </div>
                
                <div className="min-w-0">
                  <h3 className="text-2xl font-black uppercase italic leading-none truncate">{course.title}</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 truncate">By {course.teacher}</p>
                </div>

                <div className="flex items-center gap-4 text-xs font-black text-muted-foreground">
                   <div className="flex items-center gap-1.5"><ChevronRight className="w-3.5 h-3.5" /> {course.totalVideos || 0} Lectures</div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={() => router.push(`/admin/courses/${course.id}`)}
                    className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-primary hover:text-white font-black uppercase text-[10px] tracking-widest transition-all"
                  >
                    MANAGE HUB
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

      <Dialog open={isDialogOpen} onOpenChange={(open) => !isSubmitting && setIsDialogOpen(open)}>
        <DialogContent className="max-w-2xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl border-none">
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Forge New Curriculum Node</DialogTitle>
          
          {isSubmitting && (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
               <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                  <span>Anchoring Logic...</span>
                  <span>{uploadProgress}%</span>
               </div>
               <Progress value={uploadProgress} className="h-3 bg-secondary" />
            </div>
          )}

          <div className={cn("space-y-6", isSubmitting && "opacity-20 pointer-events-none grayscale")}>
             <div 
              onClick={() => !isSubmitting && thumbInputRef.current?.click()} 
              className={cn(
                "aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary transition-all relative",
                selectedThumb && "border-green-500/40 bg-green-500/5"
              )}
            >
               <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => {
                  const f = e.target.files?.[0];
                  if(f) setSelectedThumb(f);
               }} />
               {selectedThumb ? (
                 <img src={URL.createObjectURL(selectedThumb)} className="w-full h-full object-cover" alt="Selected" />
               ) : (
                 <div className="text-center px-4">
                    <Camera className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Course Cover Art</p>
                 </div>
               )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Track Designation (Title)</Label>
                <Input placeholder="e.g. Modern Physics NEET" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Genre</Label>
                  <Input placeholder="e.g. Physics" value={formData.genre} onChange={(e) => setFormData({...formData, genre: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty (Teacher)</Label>
                  <Input placeholder="Instructor Name" value={formData.teacher} onChange={(e) => setFormData({...formData, teacher: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Price (INR)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                    <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12 pr-6" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Brief Description</Label>
                <Textarea placeholder="Core concepts..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="bg-secondary border-none rounded-2xl font-bold px-6 min-h-[100px]" />
              </div>
            </div>

            <Button onClick={handleCreateCourse} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl rounded-full transition-all">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "COMMIT CURRICULUM"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
