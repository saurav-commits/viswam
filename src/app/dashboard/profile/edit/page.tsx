
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { ArrowLeft, Check, Loader2, Mail, User, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function EditProfilePage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    nationality: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || '',
        email: user.email || '',
        nationality: 'Indian'
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user || !db) return;

    setIsSubmitting(true);
    try {
      await updateProfile(user, { displayName: formData.displayName });

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName: formData.displayName,
        nationality: formData.nationality
      });

      toast({
        title: "Success",
        description: "Profile updated successfully.",
      });
      router.push('/dashboard/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Something went wrong.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground animate-in fade-in duration-500 pb-12">
      <header className="flex items-center px-4 py-6 border-b border-border bg-background sticky top-0 z-50">
        <Link href="/dashboard/profile" className="p-2 -ml-2 hover:bg-white/5 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-headline font-bold flex-1 text-center pr-8">Edit Profile</h1>
      </header>

      <main className="p-6 max-w-md mx-auto space-y-8 mt-4">
        <section className="space-y-8">
          <h2 className="text-2xl font-bold tracking-tight">Your information</h2>
          
          <div className="space-y-6">
            <div className="relative">
              <label className="absolute -top-2.5 left-3 bg-background px-1.5 text-[11px] font-medium text-muted-foreground z-10">
                Account Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input 
                  value={formData.email}
                  disabled
                  className="h-14 pl-12 bg-muted/50 border-input rounded-xl text-base cursor-not-allowed"
                />
              </div>
            </div>

            <div className="relative">
              <label className="absolute -top-2.5 left-3 bg-background px-1.5 text-[11px] font-medium text-muted-foreground z-10">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input 
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  placeholder="Your Name"
                  className="h-14 pl-12 bg-transparent border-input rounded-xl text-base focus-visible:ring-1 focus-visible:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-medium text-muted-foreground ml-3">Nationality</label>
              <Select 
                value={formData.nationality} 
                onValueChange={(v) => setFormData({...formData, nationality: v})}
              >
                <SelectTrigger className="h-14 rounded-xl border-input bg-transparent text-base">
                  <Globe className="w-5 h-5 mr-2 text-muted-foreground" />
                  <SelectValue placeholder="Select nationality" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Indian">Indian</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleSave}
            disabled={isSubmitting}
            className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-6 h-6 mr-2" />}
            Save Changes
          </Button>
        </section>
      </main>
    </div>
  );
}
