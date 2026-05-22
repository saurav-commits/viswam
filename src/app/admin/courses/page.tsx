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
  Video,
  BookOpen,
  DollarSign,
  AlertCircle,
  XCircle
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
import { FirestoreService, validateImage } from '@/lib/storage';
import { cn } from '@/lib/utils';

export default function CourseManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);
  
  const [selectedThumb, setSelectedThumb] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);

  const [formData, setFormData] = useState({ 
    courseName: '', 
    genre: 'Science', 
    description: '', 
    teacherName: '',
    price: '2500'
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

  const handleThumbSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validateImage(file);
      setSelectedThumb(file);
      setAssetError(null);
    } catch (err: any) {
      setAssetError(err.message);
      toast({ variant: "destructive", title: "Asset Error", description: err.message });
      e.target.value = ''; // Reset input
    }
  };

  const handleCreateCourse = async () => {
    if (!formData.courseName || !selectedThumb || !db) {
      toast({ variant: "destructive", title: "Incomplete Data", description: "Course name and thumbnail are mandatory." });
      return;
    }
    
    setIsSubmitting(true);
    setAssetError(null);
    
    try {
      await FirestoreService.createCourse(selectedThumb, selectedVideo, {
        ...formData,
        teacherName: formData.teacherName || user?.displayName || 'Senior Faculty',
        price: `₹${formData.price}`
      });
      
      toast({ title: "Course Forged", description: "Curriculum node anchored to Firestore." });
      setIsDialogOpen(false);
      setFormData({ courseName: '', genre: 'Science', description: '', teacherName: '', price: '2500' });
      setSelectedThumb(null);
      setSelectedVideo(null);
    } catch (e: any) {
      console.error(e);
      setAssetError(e.message);
      toast({ variant: "destructive", title: "Creation Failed", description: e.message || "An unexpected error occurred during asset anchoring." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this track?')) return;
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
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted transition-colors">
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
            <Input placeholder="Search tracks..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold focus-visible:ring-2 focus-visible:ring-primary/20" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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
            <p className="text-xl font-black uppercase italic">No curriculum nodes detected</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course: any) => (
              <Card key={course.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden">
                <div className="flex justify-between items-start">
                   <div className="w-16 h-16 rounded-[1.5rem] overflow-hidden bg-secondary shadow-inner">
                      <img src={course.thumbnailUrl} className="w-full h-full object-cover" />
                   </div>
                   <div className="flex flex-col items-end gap-2">
                     <span className="text-[9px] bg-primary/10 text-primary font-black px-3 py-1 rounded-full uppercase tracking-tighter">{course.genre}</span>
                     <span className="text-[11px] font-black italic text-foreground/60">{course.price}</span>
                   </div>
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
                    MANAGE PLAYLIST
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
        <DialogContent className="max-w-2xl rounded-[3rem] p-10 outline-none gap-8 shadow-2xl overflow-y-auto max-h-[90vh] no-scrollbar">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Forge New Curriculum Node</DialogTitle>
              {isSubmitting && <Loader2 className="w-6 h-6 animate-spin text-primary" />}
            </div>
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Metadata + Binary Assets will be anchored to Cloudinary</DialogDescription>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div 
                onClick={() => !isSubmitting && thumbInputRef.current?.click()} 
                className={cn(
                  "aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary transition-all relative",
                  isSubmitting && "opacity-50 cursor-not-allowed",
                  selectedThumb && "border-green-500/40 bg-green-500/5"
                )}
              >
                 <input type="file" ref={thumbInputRef} className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleThumbSelect} />
                 {selectedThumb ? (
                   <img src={URL.createObjectURL(selectedThumb)} className="w-full h-full object-cover" />
                 ) : (
                   <div className="text-center">
                      <Camera className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4">Select Course Cover Art</p>
                   </div>
                 )}
                 {selectedThumb && !isSubmitting && (
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-[10px] font-black text-white uppercase tracking-widest">Change Cover</p>
                   </div>
                 )}
              </div>

              <div 
                onClick={() => !isSubmitting && videoInputRef.current?.click()} 
                className={cn(
                  "aspect-video rounded-[2rem] border-2 border-dashed flex items-center justify-center cursor-pointer transition-all group",
                  selectedVideo ? "bg-green-500/5 border-green-500/40" : "bg-secondary border-border hover:border-primary",
                  isSubmitting && "opacity-50 cursor-not-allowed"
                )}
              >
                 <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={(e) => setSelectedVideo(e.target.files?.[0] || null)} />
                 {selectedVideo ? (
                   <div className="text-center space-y-2">
                      <Check className="mx-auto text-green-500" />
                      <p className="text-[9px] font-black uppercase text-green-600 truncate max-w-[150px]">{selectedVideo.name}</p>
                   </div>
                 ) : (
                   <div className="text-center">
                      <Video className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4">Upload Preview Module</p>
                   </div>
                 )}
              </div>
            </div>

            {assetError && (
              <div className="p-4 bg-destructive/10 rounded-2xl border border-destructive/20 flex items-center gap-3">
                 <XCircle className="w-4 h-4 text-destructive" />
                 <p className="text-[10px] font-bold uppercase text-destructive tracking-widest">{assetError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Track Designation</Label>
                <Input disabled={isSubmitting} placeholder="e.g. Modern Physics NEET-24" value={formData.courseName} onChange={(e) => setFormData({...formData, courseName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject Genre</Label>
                  <Input disabled={isSubmitting} placeholder="e.g. Science" value={formData.genre} onChange={(e) => setFormData({...formData, genre: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Node</Label>
                  <Input disabled={isSubmitting} placeholder="Instructor Name" value={formData.teacherName} onChange={(e) => setFormData({...formData, teacherName: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Enrollment Price (INR)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                    <Input disabled={isSubmitting} type="number" placeholder="2500" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12 pr-6" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Curriculum Brief</Label>
                <Textarea disabled={isSubmitting} placeholder="Core concepts and learning outcomes..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="bg-secondary border-none rounded-2xl font-bold px-6 min-h-[100px]" />
              </div>
            </div>

            {isSubmitting && (
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 flex items-center gap-3 animate-pulse">
                <AlertCircle className="w-4 h-4 text-primary" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Transmission Active: Binary assets are moving to Cloudinary hub</p>
              </div>
            )}

            <Button onClick={handleCreateCourse} disabled={isSubmitting || !formData.courseName || !selectedThumb} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all hover:scale-102">
              {isSubmitting ? (
                <div className="flex items-center gap-3">
                   <Loader2 className="animate-spin w-5 h-5" />
                   <span>ANCHORING ASSETS...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <Check className="w-5 h-5" />
                   <span>COMMIT CURRICULUM</span>
                </div>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
