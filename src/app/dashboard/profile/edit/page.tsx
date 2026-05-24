
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { 
  ArrowLeft, 
  Check, 
  Loader2, 
  User, 
  Camera,
  Briefcase,
  ShieldCheck,
  AlertCircle,
  Phone,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
import { uploadFileToCloudinary, validateImage } from '@/lib/storage';
import { ProfileSplashScreen } from '@/components/ProfileSplashScreen';

export default function EditProfilePage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // FIXED: Separate typing state to prevent disappearing text
  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    phoneNumber: '',
    photoUrl: '',
    bio: '',
    nationality: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const profileRef = user?.uid && db ? doc(db, 'users', user.uid) : null;
  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  // Initialize form data only ONCE when profile is fetched
  useEffect(() => {
    if (profile && !hasInitialized) {
      const userData = profile as any;
      setFormData({
        displayName: userData.fullName || userData.displayName || user?.displayName || '',
        username: userData.username || '',
        phoneNumber: userData.phone || userData.phoneNumber || '',
        photoUrl: userData.photoUrl || user?.photoURL || '',
        bio: userData.bio || '',
        nationality: userData.nationality || ''
      });
      setHasInitialized(true);
    }
  }, [profile, user, hasInitialized]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      validateImage(file);
      setIsUploading(true);
      const downloadUrl = await uploadFileToCloudinary(file, 'avatars');
      setFormData(prev => ({ ...prev, photoUrl: downloadUrl }));
      toast({ title: "Avatar Updated", description: "Profile node refreshed." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: error.message });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user || !db || !profileRef) return;
    setIsSubmitting(true);
    try {
      await updateDoc(profileRef, {
        fullName: formData.displayName,
        displayName: formData.displayName,
        username: formData.username.toLowerCase().replace(/\s/g, '_'),
        phone: formData.phoneNumber,
        photoUrl: formData.photoUrl,
        bio: formData.bio,
        nationality: formData.nationality,
        updatedAt: new Date().toISOString()
      });

      if (formData.displayName) {
        await updateProfile(user, { 
          displayName: formData.displayName,
          photoURL: formData.photoUrl
        });
      }

      toast({ title: "Identity Secured", description: "Changes synchronized to Academy Hub." });
      router.push('/dashboard/profile');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sync Error", description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (userLoading || profileLoading || !hasInitialized) {
    return <ProfileSplashScreen />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 animate-in fade-in duration-500">
      <header className="flex items-center px-6 py-6 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <button onClick={() => router.back()} className="p-3 -ml-3 hover:bg-secondary rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 text-center pr-8">
           <h1 className="text-xl font-headline font-black italic uppercase tracking-tight">Edit Identity</h1>
           <p className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mt-1">Durable Profile Core</p>
        </div>
      </header>

      <main className="p-6 max-w-2xl mx-auto space-y-12">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative group">
            <Avatar className="w-32 h-32 border-4 border-background shadow-2xl">
              <AvatarImage src={formData.photoUrl} className="object-cover" />
              <AvatarFallback className="bg-primary/10">
                <User className="w-12 h-12 text-primary" />
              </AvatarFallback>
            </Avatar>
            <button 
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className="absolute bottom-1 right-1 bg-primary text-white p-2.5 rounded-2xl shadow-xl hover:rotate-12 transition-all active:scale-90 disabled:opacity-50"
              disabled={isUploading}
            >
              <Camera className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
          </div>
          {isUploading && <p className="text-[9px] font-bold text-primary animate-pulse uppercase">Syncing Cloud Node...</p>}
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Full Name</Label>
              <Input 
                value={formData.displayName}
                onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                className="h-14 bg-secondary/50 border-none rounded-2xl font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Username</Label>
              <Input 
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="h-14 bg-secondary/50 border-none rounded-2xl font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="h-14 bg-secondary/50 border-none rounded-2xl font-bold pl-12"
                  placeholder="+91 00000-00000"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Nationality</Label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  value={formData.nationality}
                  onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                  className="h-14 bg-secondary/50 border-none rounded-2xl font-bold pl-12"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Bio</Label>
            <Textarea 
              value={formData.bio}
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              className="min-h-[140px] bg-secondary/50 border-none rounded-[1.5rem] p-6 font-medium"
            />
          </div>

          <Button 
            onClick={handleSave}
            disabled={isSubmitting || isUploading}
            className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Check className="w-5 h-5 mr-2" />}
            SAVE IDENTITY
          </Button>
        </div>
      </main>
    </div>
  );
}
