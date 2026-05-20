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
  Edit3,
  Video,
  ExternalLink,
  Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { collection, query, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadToCloudinaryAndFirestore } from '@/lib/storage';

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
    title: '', 
    genre: 'NEET', 
    description: '', 
    teacher: '' 
  });

  const coursesQuery = useMemo(() => db ? query(collection(db, 'courses'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: courses, loading } = useCollection(coursesQuery);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    return courses.filter((c: any) => 
      c.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.genre?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [courses, searchQuery]);

  const handleSave = async () => {
    if (!formData.title || !selectedFile || !db || !user) {
      window.alert("Please fill all required fields and select a thumbnail.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await uploadToCloudinaryAndFirestore(selectedFile, {
        title: formData.title,
        description: formData.description,
        category: formData.genre,
        collectionName: 'courses',
        type: 'image',
        teacherName: formData.teacher
      });
      
      toast({ title: "Course Forged", description: "Permanent record saved to Firestore gallery." });
      setIsDialogOpen(false);
      setFormData({ title: '', genre: 'NEET', description: '', teacher: '' });
      setSelectedFile(null);
    } catch (e: any) {
      window.alert("Publishing Failed: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this course track?')) return;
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
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Academic Forge</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Course Architecture Hub</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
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
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
            <GraduationCap className="w-20 h-20" />
            <p className="text-xl font-black uppercase italic">No academic tracks found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course: any) => (
              <Card key={course.id} className="border-none rounded-[3rem] bg-card p-10 space-y-6 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="aspect-video relative rounded-2xl overflow-hidden bg-secondary shadow-inner">
                   <img src={course.thumbnailUrl} className="w-full h-full object-cover" />
                   <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-lg text-[8px] font-black text-white uppercase tracking-widest">
                     {course.genre}
                   </div>
                </div>

                <div>
                  <h3 className="text-2xl font-black uppercase italic leading-tight truncate">{course.courseName}</h3>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                     <Video className="w-3 h-3 text-primary" /> {course.totalVideos || 0} Sessions Anchored
                  </p>
                </div>

                <div className="flex gap-2 pt-2 relative z-10">
                  <Button 
                    onClick={() => router.push(`/admin/courses/${course.id}/videos`)}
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
            <DialogDescription className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Configure your specialized learning module</DialogDescription>
          </div>
          
          <div className="space-y-6">
            <div onClick={() => fileInputRef.current?.click()} className="aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex items-center justify-center cursor-pointer overflow-hidden group hover:border-primary transition-all">
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
               {selectedFile ? (
                 <img src={URL.createObjectURL(selectedFile)} className="w-full h-full object-cover" />
               ) : (
                 <div className="text-center">
                    <Camera className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Set Track Cover Art</p>
                 </div>
               )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Track Name</Label>
                <Input placeholder="e.g. Modern Physics NEET" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Genre / Category</Label>
                  <Input placeholder="e.g. Science" value={formData.genre} onChange={(e) => setFormData({...formData, genre: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Name</Label>
                  <Input placeholder="Lead Instructor" value={formData.teacher} onChange={(e) => setFormData({...formData, teacher: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Overview Description</Label>
                <Input placeholder="Brief module summary..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all hover:scale-102">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 w-5 h-5" /> : <Check className="mr-2 w-5 h-5" />}
              FORGE TRACK
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
