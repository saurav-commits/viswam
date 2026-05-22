"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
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
  ShieldCheck,
  Smartphone,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary, validateImage } from '@/lib/storage';
import Link from 'next/link';

export default function EditProfilePage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    phoneNumber: '',
    photoUrl: '',
    bio: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Durable Firestore sync
  const profileRef = user?.uid && db ? doc(db, 'users', user.uid) : null;
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    if (profile) {
      const userData = profile as any;
      setFormData({
        displayName: userData.displayName || user?.displayName || '',
        username: userData.username || '',
        phoneNumber: userData.phoneNumber || '',
        photoUrl: userData.photoUrl || user?.photoURL || '',
        bio: userData.bio || ''
      });
    }
  }, [profile, user]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadError(null);

    try {
      // 1. Client-side Validation
      validateImage(file);

      // 2. Start Upload
      setIsUploading(true);
      const downloadUrl = await uploadFileToCloudinary(file, 'avatars');
      
      setFormData(prev => ({ ...prev, photoUrl: downloadUrl }));
      
      // 3. Persist immediately to Profile
      if (profileRef) {
        await updateDoc(profileRef, { photoUrl: downloadUrl });
        await updateProfile(user, { photoURL: downloadUrl });
      }

      toast({ title: "Avatar Updated", description: "Your new profile image is active." });
    } catch (error: any) {
      setUploadError(error.message);
      toast({ variant: "destructive", title: "Upload Failed", description: error.message });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user || !db || !profileRef) return;

    setIsSubmitting(true);
    try {
      // 1. Update Firestore node (Single source of truth)
      await updateDoc(profileRef, {
        displayName: formData.displayName,
        username: formData.username.toLowerCase().replace(/\s/g, '_'),
        phoneNumber: formData.phoneNumber,
        photoUrl: formData.photoUrl,
        bio: formData.bio,
        updatedAt: new Date().toISOString()
      });

      // 2. Sync with Firebase Auth
      await updateProfile(user, { 
        displayName: formData.displayName,
        photoURL: formData.photoUrl
      });

      toast({
        title: "Identity Secured",
        description: "Profile changes have been synchronized successfully.",
      });
      router.push('/dashboard/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sync Error",
        description: error.message || "Failed to update profile.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userLoading || profileLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">Syncing User Node</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      <header className="flex items-center px-6 py-6 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <button onClick={() => router.back()} className="p-3 -ml-3 hover:bg-secondary rounded-full transition-all active:scale-90">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 text-center pr-8">
           <h1 className="text-xl font-headline font-black italic uppercase tracking-tight leading-none">Edit Identity</h1>
           <p className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mt-1.5">Durable Core Settings</p>
        </div>
      </header>

      <main className="p-6 max-w-2xl mx-auto space-y-12 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <Avatar className="w-32 h-32 border-4 border-background shadow-2xl relative z-10 transition-transform group-hover:scale-105">
              <AvatarImage src={formData.photoUrl} className="object-cover" />
              <AvatarFallback className="bg-primary/10">
                {isUploading ? <Loader2 className="w-8 h-8 text-primary animate-spin" /> : <User className="w-12 h-12 text-primary" />}
              </AvatarFallback>
            </Avatar>
            <button 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className="absolute bottom-1 right-1 bg-primary text-white p-2.5 rounded-2xl shadow-xl z-20 border-4 border-background hover:rotate-12 transition-all active:scale-90 disabled:opacity-50"
              disabled={isUploading}
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/jpeg,image/png,image/webp" 
              onChange={handleFileChange} 
            />
          </div>
          <div className="text-center space-y-2">
            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Select Image for Cloudinary Hub</p>
            {isUploading && (
              <p className="text-[9px] font-bold text-primary animate-pulse uppercase">Transmitting Binary to Cloud...</p>
            )}
            {uploadError && (
              <p className="text-[9px] font-bold text-destructive uppercase flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {uploadError}
              </p>
            )}
          </div>
        </div>

        <section className="space-y-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3 px-1">
               <ShieldCheck className="w-4 h-4 text-primary" />
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Verification Core</h3>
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
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Username Handle</Label>
                <div className="relative group">
                  <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-colors" />
                  <Input 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    className="h-14 pl-12 bg-secondary/50 border-none rounded-2xl font-bold focus-visible:ring-2 focus-visible:ring-primary/20"
                    placeholder="unique_username"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Secure Email</Label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    value={user.email || ""}
                    disabled
                    className="h-14 pl-12 bg-muted border-none rounded-2xl cursor-not-allowed font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Contact Sync</Label>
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

          <div className="space-y-6 pt-6 border-t border-border">
            <div className="flex items-center gap-3 px-1">
               <Briefcase className="w-4 h-4 text-primary" />
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">About You</h3>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Personal Bio</Label>
              <Textarea 
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                className="min-h-[140px] bg-secondary/50 border-none rounded-[1.5rem] p-6 font-medium leading-relaxed focus-visible:ring-2 focus-visible:ring-primary/20"
                placeholder="Tell the community about your academic goals..."
              />
            </div>
          </div>

          <div className="pt-8 flex flex-col gap-4">
            <Button 
              onClick={handleSave}
              disabled={isSubmitting || isUploading}
              className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 text-sm"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
              SAVE IDENTITY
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
