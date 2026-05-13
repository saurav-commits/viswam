"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Plus, 
  Users, 
  Calendar, 
  Clock, 
  Trash2, 
  Edit3, 
  Search,
  Check,
  X,
  Loader2,
  GraduationCap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { useFirestore, useCollection } from '@/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function BatchManagementPage() {
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsNotifyOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    courseId: '',
    courseTitle: '',
    schedule: '',
    timing: '',
    status: 'active' as 'active' | 'upcoming' | 'completed'
  });

  const batchesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'batches'), orderBy('createdAt', 'desc'));
  }, [db]);

  const coursesQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, 'courses'), orderBy('title', 'asc'));
  }, [db]);

  const { data: batches, loading: batchesLoading } = useCollection(db ? batchesQuery : null);
  const { data: courses } = useCollection(db ? coursesQuery : null);

  const filteredBatches = useMemo(() => {
    if (!batches) return [];
    return batches.filter(b => 
      (b as any).name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b as any).courseTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [batches, searchQuery]);

  const handleOpenAdd = () => {
    setEditingBatch(null);
    setFormData({
      name: '',
      courseId: '',
      courseTitle: '',
      schedule: 'Mon, Wed, Fri',
      timing: '6:00 PM - 8:00 PM',
      status: 'active'
    });
    setIsNotifyOpen(true);
  };

  const handleOpenEdit = (batch: any) => {
    setEditingBatch(batch);
    setFormData({
      name: batch.name,
      courseId: batch.courseId,
      courseTitle: batch.courseTitle,
      schedule: batch.schedule,
      timing: batch.timing,
      status: batch.status
    });
    setIsNotifyOpen(true);
  };

  const handleSave = async () => {
    if (!db || !formData.name || !formData.courseId) return;
    setIsSubmitting(true);

    const selectedCourse = courses?.find(c => c.id === formData.courseId) as any;
    const batchData = {
      ...formData,
      courseTitle: selectedCourse?.title || 'Physics Module',
      studentCount: editingBatch ? editingBatch.studentCount : 0,
      createdAt: editingBatch ? editingBatch.createdAt : new Date().toISOString()
    };

    // Trigger writes without await for instant UI update
    if (editingBatch) {
      updateDoc(doc(db, 'batches', editingBatch.id), batchData).catch((e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `batches/${editingBatch.id}`,
          operation: 'update',
          requestResourceData: batchData
        }));
      });
      toast({ title: "Batch Updated" });
    } else {
      addDoc(collection(db, 'batches'), batchData).catch((e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'batches',
          operation: 'create',
          requestResourceData: batchData
        }));
      });
      toast({ title: "Batch Created" });
    }

    setIsNotifyOpen(false);
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!db || !confirm('Are you sure you want to delete this batch?')) return;
    deleteDoc(doc(db, 'batches', id)).catch((e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `batches/${id}`,
        operation: 'delete'
      }));
    });
    toast({ title: "Batch Deleted" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-24 transition-colors duration-300">
      <header className="max-w-[1400px] mx-auto pt-12 px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none italic uppercase">Batch Control</h1>
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Management Suite</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group w-full md:w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search batches..." 
              className="h-12 pl-11 bg-secondary border-none rounded-2xl font-bold"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handleOpenAdd} className="h-12 rounded-full bg-primary text-white font-black px-6 shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            <Plus className="w-5 h-5 mr-2" /> ADD BATCH
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 mt-12">
        {batchesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-secondary rounded-[3rem] animate-pulse" />)}
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="py-40 text-center opacity-30 flex flex-col items-center gap-6">
             <Users className="w-20 h-20" />
             <p className="text-2xl font-black italic uppercase tracking-tighter">No Batches Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBatches.map((batch: any) => (
              <Card key={batch.id} className="border-none rounded-[3rem] bg-card shadow-sm p-10 flex flex-col justify-between group hover:shadow-xl transition-all duration-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="space-y-6 relative z-10">
                  <div className="flex items-start justify-between">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <Users className="w-7 h-7 text-primary" />
                    </div>
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                      batch.status === 'active' ? "bg-green-500/10 text-green-600" : 
                      batch.status === 'upcoming' ? "bg-amber-500/10 text-amber-600" : "bg-slate-500/10 text-slate-600"
                    )}>
                      {batch.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black tracking-tight leading-none italic uppercase">{batch.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                       <GraduationCap className="w-3 h-3 text-primary" /> {batch.courseTitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Schedule</p>
                      <p className="text-[10px] font-bold text-foreground">{batch.schedule}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Timing</p>
                      <p className="text-[10px] font-bold text-foreground">{batch.timing}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-10 relative z-10">
                  <Button 
                    onClick={() => router.push(`/dashboard/batches/${batch.id}`)}
                    className="flex-1 h-12 rounded-2xl bg-secondary text-foreground hover:bg-muted font-black text-[10px] uppercase tracking-widest"
                  >
                    VIEW HUB
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleOpenEdit(batch)}
                    className="h-12 w-12 rounded-2xl bg-primary/10 text-primary hover:bg-primary/20"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDelete(batch.id)}
                    className="h-12 w-12 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsNotifyOpen}>
        <DialogContent className="bg-card border-none rounded-[3rem] max-w-md p-10 gap-8 shadow-2xl outline-none">
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-black italic uppercase">{editingBatch ? 'Edit Batch' : 'New Batch'}</DialogTitle>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Configure session group</p>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Batch Name</Label>
              <Input 
                placeholder="e.g. Physics Pro NEET-24"
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Assigned Course</Label>
              <Select value={formData.courseId} onValueChange={(v) => setFormData({...formData, courseId: v})}>
                <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                  <SelectValue placeholder="select course to upload this batch" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border rounded-2xl">
                  {courses?.map((c: any) => (
                    <SelectItem key={c.id} value={c.id} className="font-bold">{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Schedule</Label>
                <Input 
                  placeholder="Days"
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  value={formData.schedule}
                  onChange={(e) => setFormData({...formData, schedule: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Timing</Label>
                <Input 
                  placeholder="Time slot"
                  className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  value={formData.timing}
                  onChange={(e) => setFormData({...formData, timing: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Current Status</Label>
              <Select value={formData.status} onValueChange={(v: any) => setFormData({...formData, status: v})}>
                <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border rounded-2xl">
                  <SelectItem value="active" className="font-bold">Active</SelectItem>
                  <SelectItem value="upcoming" className="font-bold">Upcoming</SelectItem>
                  <SelectItem value="completed" className="font-bold">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={isSubmitting || !formData.name || !formData.courseId} 
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-102"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5 mr-2" />}
            {editingBatch ? 'UPDATE BATCH' : 'CREATE BATCH'}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
