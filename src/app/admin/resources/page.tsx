"use client";

import { useState, useMemo, useRef, useEffect } from 'react';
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
  BookOpen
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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { collection, addDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary } from '@/lib/storage';

export default function ResourceManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({ title: '', subject: '', courseId: '', batchId: '', description: '' });

  const materialsQuery = useMemo(() => db ? query(collection(db, 'studyMaterials'), orderBy('createdAt', 'desc')) : null, [db]);
  const { data: materials, loading } = useCollection(materialsQuery);
  const { data: courses } = useCollection(db ? query(collection(db, 'courses'), orderBy('title', 'asc')) : null);

  const filteredMaterials = useMemo(() => {
    if (!materials) return [];
    return materials.filter(m => 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [materials, searchQuery]);

  const handleSave = async () => {
    if (!db || !formData.title || !formData.courseId || !selectedFile) return;
    setIsSubmitting(true);
    try {
      const fileUrl = await uploadFileToCloudinary(selectedFile, 'materials');
      await addDoc(collection(db, 'studyMaterials'), {
        ...formData,
        fileUrl,
        fileSize: selectedFile.size,
        createdAt: new Date().toISOString()
      });
      toast({ title: "Material Published", description: "Notes are now live in Cloudinary + Firestore." });
      setIsDialogOpen(false);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Remove this resource?')) return;
    await deleteDoc(doc(db, 'studyMaterials', id));
    toast({ title: "Resource Deleted" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12"><ArrowLeft className="w-5 h-5" /></Button>
          <h1 className="text-3xl font-black italic uppercase">Material Forge</h1>
        </div>
        <div className="flex items-center gap-4">
          <Input placeholder="Search documents..." className="h-12 bg-secondary border-none rounded-2xl" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          <Button onClick={() => setIsDialogOpen(true)} className="h-12 rounded-full bg-primary text-white font-black px-6"><Plus className="mr-2" /> UPLOAD NOTES</Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMaterials.map((material: any) => (
            <Card key={material.id} className="border-none rounded-[2.5rem] bg-card p-8 space-y-4 shadow-sm group">
              <FileText className="w-10 h-10 text-primary" />
              <h3 className="text-xl font-black uppercase italic truncate">{material.title}</h3>
              <p className="text-[10px] font-bold text-primary uppercase">{material.subject}</p>
              <Button variant="ghost" size="icon" className="bg-destructive/10 text-destructive mt-4" onClick={() => handleDelete(material.id)}><Trash2 className="w-4 h-4" /></Button>
            </Card>
          ))}
        </div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[3rem] p-10">
          <DialogTitle className="text-2xl font-black uppercase italic">New Cloudinary Resource</DialogTitle>
          <div className="space-y-6">
            <div onClick={() => fileInputRef.current?.click()} className="h-32 border-2 border-dashed rounded-2xl flex items-center justify-center cursor-pointer">
              <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
              {selectedFile ? <CheckCircle2 className="text-green-500" /> : <UploadCloud />}
            </div>
            <Input placeholder="Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-14 bg-secondary" />
            <Select value={formData.courseId} onValueChange={(v) => setFormData({...formData, courseId: v})}>
              <SelectTrigger className="h-14 bg-secondary"><SelectValue placeholder="Select Course" /></SelectTrigger>
              <SelectContent>{courses?.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
            </Select>
            <Button onClick={handleSave} disabled={isSubmitting} className="w-full h-16 bg-primary text-white font-black uppercase">{isSubmitting ? <Loader2 className="animate-spin" /> : "PUBLISH"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
