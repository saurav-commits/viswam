"use client";

import { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { 
  ArrowLeft, 
  Plus, 
  FileText, 
  Search, 
  Trash2, 
  Loader2, 
  UploadCloud, 
  CheckCircle2, 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { collection, deleteDoc, doc, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary, validatePDF } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';

export default function ResourceManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ title: '', category: '', description: '' });

  const pdfsQuery = useMemo(() => db ? query(collection(db, 'pdfs'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: materials, loading } = useCollection(pdfsQuery);

  const filteredMaterials = useMemo(() => {
    if (!materials) return [];
    return materials.filter(m => 
      m.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [materials, searchQuery]);

  const handleSave = async () => {
    if (!formData.title || !formData.category || !selectedFile || !db) {
      toast({ variant: "destructive", title: "Missing Intel", description: "Complete all fields and select a PDF node." });
      return;
    }
    
    setIsSubmitting(true);
    setUploadProgress(10);
    
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => (prev < 90 ? prev + 10 : prev));
    }, 400);

    try {
      validatePDF(selectedFile);
      const secureUrl = await uploadFileToCloudinary(selectedFile, 'materials');
      setUploadProgress(80);

      const docData = {
        docId: uuidv4(),
        title: formData.title,
        description: formData.description,
        category: formData.category,
        fileUrl: secureUrl,
        fileSize: selectedFile.size,
        createdAt: serverTimestamp(),
        uploadedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'pdfs'), docData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      toast({ title: "Note Published", description: "Document successfully anchored to Firestore hub." });
      
      setTimeout(() => {
        setIsDialogOpen(false);
        setFormData({ title: '', category: '', description: '' });
        setSelectedFile(null);
        router.push('/admin/manage?tab=resources');
      }, 800);
    } catch (e: any) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Permanently remove this note from durable hub?')) return;
    try {
      await deleteDoc(doc(db, 'pdfs', id));
      toast({ title: "Note Deleted" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Delete Failed", description: e.message });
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
            <h1 className="text-3xl font-black italic uppercase tracking-tighter">Notes Vault</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Metadata Hub</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input placeholder="Search notes..." className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-lg shadow-primary/20">
            <Plus className="mr-2 w-5 h-5" /> UPLOAD PDF
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-secondary rounded-[2.5rem] animate-pulse" />)}
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-4">
            <FileText className="w-20 h-20" />
            <p className="text-xl font-black uppercase italic">No notes found in durable hub</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMaterials.map((material: any) => (
              <Card key={material.id} className="border-none rounded-[2.5rem] bg-card p-8 space-y-4 shadow-sm group hover:shadow-xl transition-all border border-border/50">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <FileText className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase italic truncate">{material.title}</h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1">{material.category}</p>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button asChild variant="outline" className="flex-1 rounded-xl h-11 text-[10px] font-black uppercase tracking-widest border-border hover:bg-secondary">
                    <a href={material.fileUrl} target="_blank" rel="noopener noreferrer">View Node</a>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive/20" onClick={() => handleDelete(material.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={(o) => !isSubmitting && setIsDialogOpen(o)}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10 outline-none border-none shadow-2xl">
          <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter mb-4">New Academic Note</DialogTitle>
          
          {isSubmitting && (
            <div className="space-y-4 mb-6 animate-in fade-in zoom-in-95 duration-500">
               <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                  <span>Anchoring Binary Document...</span>
                  <span>{uploadProgress}%</span>
               </div>
               <Progress value={uploadProgress} className="h-3 bg-secondary" />
            </div>
          )}

          <div className={cn("space-y-6", isSubmitting && "opacity-20 pointer-events-none grayscale")}>
            <div 
              onClick={() => !isSubmitting && fileInputRef.current?.click()} 
              className={cn(
                "h-40 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer transition-all gap-3 group",
                selectedFile ? "bg-green-500/5 border-green-500/30" : "bg-secondary/40 border-border hover:border-primary/50"
              )}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
              {selectedFile ? (
                <div className="text-center">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors" />
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select PDF Document</p>
                </>
              )}
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Title</Label>
                <Input placeholder="e.g. Kinematics Vol. 1" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                <Input placeholder="e.g. Physics NEET" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
              </div>
            </div>

            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 rounded-full transition-all">
              PUBLISH TO CLOUD
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
