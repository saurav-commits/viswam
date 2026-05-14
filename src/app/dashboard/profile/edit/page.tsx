"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useStorage, useAuth } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { 
  ArrowLeft, 
  Check, 
  Loader2, 
  Mail, 
  User, 
  Phone, 
  AtSign, 
  Camera,
  Briefcase,
  Eye,
  Lock,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { uploadFile } from '@/lib/storage';
import Link from 'next/link';

export default function EditProfilePage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const storage = useStorage();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const profileRef = useUser().user?.uid ? doc(db!, 'users', useUser().user!.uid) : null;
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    phoneNumber: '',
    photoUrl: '',
    bio: '',
    experience: '',
    isPublic: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (user && profile) {
      const userData = profile as any;
      setFormData({
        displayName: userData.displayName || user.displayName || '',
        username: userData.username || '',
        email: user.email || '',
        phoneNumber: userData.phoneNumber || '',
        photoUrl: userData.photoUrl || user.photoURL || '',
        bio: userData.bio || '',
        experience: userData.experience || '',
        isPublic: userData.isPublic || false
      });
    }
  }, [user, profile]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storage || !user) return;

    try {
      setIsSubmitting(true);
      const path = `users/${user.uid}/avatars/${Date.now()}_${file.name}`;
      const downloadUrl = await uploadFile(storage, path, file, setUploadProgress);
      
      setFormData(prev => ({ ...prev, photoUrl: downloadUrl }));
      toast({ title: "Image Uploaded", description: "Your new avatar is ready." });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not save profile image." });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleSave = async () => {
    if (!user || !db) return;

    setIsSubmitting(true);
    try {
      // 1. Update Auth Profile
      await updateProfile(user, { 
        displayName: formData.displayName,
        photoURL: formData.photoUrl
      });

      // 2. Update Firestore
      const userRef = doc(db, 'users', user.uid);
      const updateData: any = {
        displayName: formData.displayName,
        username: formData.username,
        phoneNumber: formData.phoneNumber,
        photoUrl: formData.photoUrl,
        bio: formData.bio,
        updatedAt: new Date().toISOString()
      };

      // Role-specific fields
      if ((profile as any)?.role === 'teacher') {
        updateData.experience = formData.experience;
        updateData.isPublic = formData.isPublic;
      }

      await updateDoc(userRef, updateData);

      toast({
        title: "Profile Synchronized",
        description: "Your information has been updated permanently.",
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

  const handleResetPassword = async () => {
    if (!auth || !user?.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      toast({ 
        title: "Reset Link Sent", 
        description: `Instructions sent to ${user.email}. Check your inbox.` 
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Security Error", description: "Could not initiate reset." });
    }
  };

  if (userLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  const isTeacher = (profile as any)?.role === 'teacher';

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      <header className="flex items-center px-6 py-6 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <Link href="/dashboard/profile" className="p-3 -ml-3 hover:bg-secondary rounded-full transition-all active:scale-90">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div className="flex-1 text-center pr-8">
           <h1 className="text-xl font-headline font-black italic uppercase tracking-tight">Edit Identity</h1>
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Profile Configuration</p>
        </div>
      </header>

      <main className="p-6 max-w-2xl mx-auto space-y-12 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Avatar Section */}
        <div className="flex flex-col items-center space-y-6">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <Avatar className="w-32 h-32 border-4 border-background shadow-2xl relative z-10 transition-transform group-hover:scale-105">
              <AvatarImage src={formData.photoUrl} className="object-cover" />
              <AvatarFallback className="bg-primary/10">
                <User className="w-12 h-12 text-primary" />
              </AvatarFallback>
            </Avatar>
            <div className="absolute bottom-1 right-1 bg-primary text-white p-2.5 rounded-2xl shadow-xl z-20 border-4 border-background group-hover:rotate-12 transition-all">
              <Camera className="w-4 h-4" />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
          
          {uploadProgress > 0 && (
            <div className="w-full max-w-[150px] space-y-2">
               <Progress value={uploadProgress} className="h-1.5" />
               <p className="text-[8px] font-black text-center text-primary uppercase tracking-widest">Syncing Asset...</p>
            </div>
          )}
        </div>

        <section className="space-y-10">
          {/* Section: Core */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 px-1">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Account Core</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name</Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <Input 
                    value={formData.displayName}
                    onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                    className="h-14 pl-12 bg-secondary/50 border-none rounded-2xl font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                    placeholder="Enter full name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Username</Label>
                <div className="relative group">
                  <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <Input 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value.toLowerCase().replace(/\s/g, '_')})}
                    className="h-14 pl-12 bg-secondary/50 border-none rounded-2xl font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                    placeholder="unique_username"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Email Address</Label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    value={formData.email}
                    disabled
                    className="h-14 pl-12 bg-muted border-none rounded-2xl cursor-not-allowed font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mobile Contact</Label>
                <div className="relative group">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <Input 
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                    className="h-14 pl-12 bg-secondary/50 border-none rounded-2xl font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                    placeholder="+91 00000-00000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Bio */}
          <div className="space-y-6 pt-6 border-t border-border">
            <div className="flex items-center justify-between px-1">
               <div className="flex items-center gap-3">
                 <Briefcase className="w-4 h-4 text-primary" />
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">About You</h3>
               </div>
               {isTeacher && (
                 <div className="flex items-center gap-3">
                   <span className="text-[9px] font-black uppercase tracking-widest text-primary">Public Page</span>
                   <Switch 
                     checked={formData.isPublic} 
                     onCheckedChange={(v) => setFormData({...formData, isPublic: v})} 
                   />
                 </div>
               )}
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personal Bio</Label>
              <Textarea 
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                className="min-h-[120px] bg-secondary/50 border-none rounded-[1.5rem] p-6 font-medium leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/20"
                placeholder="Tell the Viswam Physics community about yourself..."
              />
            </div>

            {isTeacher && (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Professional Experience</Label>
                <Input 
                  value={formData.experience}
                  onChange={(e) => setFormData({...formData, experience: e.target.value})}
                  className="h-14 bg-secondary/50 border-none rounded-2xl font-bold px-6"
                  placeholder="e.g. 15+ years in Advanced Physics Research"
                />
              </div>
            )}
          </div>

          {/* Section: Security */}
          <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-6">
             <div className="space-y-1 text-center md:text-left">
                <h4 className="text-sm font-black uppercase tracking-tight italic">Security Protocol</h4>
                <p className="text-xs text-muted-foreground font-medium">Reset your authentication credentials securely via email.</p>
             </div>
             <Button 
               variant="outline" 
               onClick={handleResetPassword}
               className="h-12 px-8 rounded-xl border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] hover:bg-primary hover:text-white transition-all shadow-sm"
             >
               <Lock className="w-3.5 h-3.5 mr-2" /> Change Password
             </Button>
          </div>

          <div className="pt-8 flex flex-col gap-4">
            <Button 
              onClick={handleSave}
              disabled={isSubmitting}
              className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-[0_20px_50px_-15px_rgba(var(--primary),0.3)] transition-all active:scale-95 text-sm"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
              Commit Changes
            </Button>
            <button 
              onClick={() => router.back()}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors"
            >
              Discard Edits
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
