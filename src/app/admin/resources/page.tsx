
"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Plus, 
  FileText, 
  Search, 
  Trash2, 
  Loader2, 
  UploadCloud, 
  CheckCircle2, 
  BookOpen, 
  HardDrive,
  FileSearch,
  X,
  GraduationCap,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useFirestore, useCollection, useStorage, useUser } from '@/firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { uploadFile } from '@/lib/storage';

const ADMIN_EMAILS = ["iawebcommunity@gmail.com", "admin@viswamphysics.com", "emr09147@gmail.com"];

export default function ResourceManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const storage = useStorage();
  const { user, loading: authLoading } = useUser();
  const { toast } = useToast();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // File state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    courseId: '',
    batchId: '',
    description: ''
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth');
      return;
    }
    const hasAccess = user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
    setIsAuthorized(hasAccess);
    if (!hasAccess) router.replace('/dashboard');
  }, [user, authLoading, router]);

  // Queries
  const materialsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'studyMaterials'), orderBy('createdAt', 'desc'));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('title', 'asc'));
  }, [db]);

  const batchesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'batches'), orderBy('name', 'asc'));
  }, [db]);

  const { data: materials, loading: materialsLoading } = useCollection(db ? materialsQuery : null);
  const { data: courses } = useCollection(db ? coursesQuery : null);
  const { data: batches } = useCollection(db ? batchesQuery : null);

  const filteredMaterials = useMemo(() => {
    if (!materials) return [];
    return materials.filter(m => 
      (m as any).title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m as any).subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [materials, searchQuery]);

  const handleOpenAdd = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setFormData({
      title: '',
      subject: '',
      courseId: '',
      batchId: '',
      description: ''
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!db || !storage || !formData.title || !formData.courseId || !selectedFile) {
      toast({ variant: "destructive", title: "Missing Data", description: "Ensure title, course, and PDF are selected." });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload PDF to Firebase Storage
      const storagePath = `materials/${Date.now()}_${selectedFile.name}`;
      const fileUrl = await uploadFile(storage, storagePath, selectedFile, setUploadProgress);

      const materialData = {
        ...formData,
        fileUrl,
        fileSize: selectedFile.size,
        createdAt: new Date().toISOString()
      };

      // 2. Commit metadata to Firestore
      addDoc(collection(db, 'studyMaterials'), materialData).catch((e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'studyMaterials',
          operation: 'create',
          requestResourceData: materialData
        }));
      });

      toast({ title: "Material Published", description: "Notes are now permanently hosted and synchronized." });
      setIsDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not host PDF assets on cloud storage." });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove these notes from the database?')) return;
    deleteDoc(doc(db, 'studyMaterials', id)).catch((e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `studyMaterials/${id}`,
        operation: 'delete'
      }));
    });
    toast({ title: "Resource Deleted" });
  };

  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Material Forge</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Proprietary PDF Hub</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group w-full md:w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search documents..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handleOpenAdd} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="w-5 h-5 mr-2" /> UPLOAD NOTES
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {materialsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-secondary rounded-[2.5rem] animate-pulse" />)}
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <FileSearch className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Materials Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMaterials.map((material: any) => (
              <Card key={material.id} className="border-none rounded-[2.5rem] bg-card border border-border/50 p-8 flex flex-col justify-between group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="space-y-4 relative z-10">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-secondary text-muted-foreground">
                      {Math.round(material.fileSize / 1024)} KB
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black tracking-tight leading-tight uppercase italic line-clamp-1">{material.title}</h3>
                    <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1.5 flex items-center gap-2">
                       <BookOpen className="w-3 h-3" /> {material.subject || 'General Study'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-[9px] font-black uppercase text-muted-foreground tracking-tighter">Verified Node</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(material.id)}
                      className="h-10 w-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-xl p-10 gap-8 shadow-2xl outline-none">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black italic uppercase">New Proprietary Resource</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Host academic documents securely</p>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Document File (PDF)</Label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "h-32 bg-secondary rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer group transition-all",
                  selectedFile ? "border-green-500/50 bg-green-500/5" : "border-border hover:border-primary/50"
                )}
              >
                <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                {selectedFile ? (
                  <div className="text-center p-4">
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto" />
                    <p className="text-[9px] font-bold text-green-600 mt-2 uppercase truncate max-w-[200px]">{selectedFile.name}</p>
                  </div>
                ) : (
                  <>
                    <UploadCloud className="w-8 h-8 text-muted-foreground mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase text-muted-foreground">Select PDF Note</span>
                  </>
                )}
              </div>
              {isSubmitting && uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-black uppercase text-primary">
                    <span>Committing to Cloud</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-1.5" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Document Title</Label>
                <Input 
                  placeholder="e.g. Wave Optics Formula Sheet"
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Subject Focus</Label>
                <Input 
                  placeholder="e.g. Physics / Mechanics"
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Course Allocation</Label>
                <Select value={formData.courseId} onValueChange={(v) => setFormData({...formData, courseId: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-2xl">
                    {courses?.map((c: any) => (
                      <SelectItem key={c.id} value={c.id} className="font-bold">{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Batch (Optional)</Label>
                <Select value={formData.batchId} onValueChange={(v) => setFormData({...formData, batchId: v})}>
                  <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                    <SelectValue placeholder="All Batches" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border rounded-2xl">
                    <SelectItem value="all" className="font-bold">All Batches</SelectItem>
                    {batches?.map((b: any) => (
                      <SelectItem key={b.id} value={b.id} className="font-bold">{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={isSubmitting || !formData.title || !formData.courseId || !selectedFile} 
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-102"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "PUBLISH PERMANENTLY"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
