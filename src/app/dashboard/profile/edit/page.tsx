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
  Mail, 
  User, 
  Globe, 
  Phone, 
  AtSign, 
  Camera,
  FileText,
  Briefcase,
  Eye,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import Link from 'next/link';

export default function EditProfilePage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const profileRef = doc(db!, 'users', user?.uid || 'temp');
  const { data: profile, loading: profileLoading } = useDoc(user?.uid ? profileRef : null);

  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    nationality: 'Indian',
    phoneNumber: '',
    photoUrl: '',
    bio: '',
    experience: '',
    isPublic: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && profile) {
      const userData = profile as any;
      setFormData({
        displayName: userData.displayName || user.displayName || '',
        username: userData.username || '',
        email: user.email || '',
        nationality: userData.nationality || 'Indian',
        phoneNumber: userData.phoneNumber || '',
        photoUrl: userData.photoUrl || user.photoURL || '',
        bio: userData.bio || '',
        experience: userData.experience || '',
        isPublic: userData.isPublic || false
      });
    }
  }, [user, profile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!user || !db) return;

    setIsSubmitting(true);
    try {
      // Update Auth Profile
      await updateProfile(user, { 
        displayName: formData.displayName,
        photoURL: formData.photoUrl
      });

      // Update Firestore
      const userRef = doc(db, 'users', user.uid);
      const updateData: any = {
        displayName: formData.displayName,
        username: formData.username,
        nationality: formData.nationality,
        phoneNumber: formData.phoneNumber,
        photoUrl: formData.photoUrl,
        updatedAt: new Date().toISOString()
      };

      // Only teachers can save bio/experience/public toggle
      if ((profile as any)?.role === 'teacher') {
        updateData.bio = formData.bio;
        updateData.experience = formData.experience;
        updateData.isPublic = formData.isPublic;
      }

      await updateDoc(userRef, updateData);

      toast({
        title: "Profile Saved",
        description: "Your changes have been updated successfully.",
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

  if (userLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const isTeacher = (profile as any)?.role === 'teacher';

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <header className="flex items-center px-4 py-6 border-b border-border bg-background sticky top-0 z-50">
        <Link href="/dashboard/profile" className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-headline font-bold flex-1 text-center pr-8">Edit Profile</h1>
      </header>

      <main className="p-6 max-w-xl mx-auto space-y-8 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Avatar className="w-28 h-28 border-2 border-border">
              <AvatarImage src={formData.photoUrl} className="object-cover" />
              <AvatarFallback className="bg-secondary">
                <User className="w-10 h-10 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-primary">Change Avatar</p>
        </div>

        <section className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    value={formData.displayName}
                    onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                    className="h-14 pl-12 bg-secondary/30 border-none rounded-2xl"
                    placeholder="Rahul Sharma"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Username</Label>
                <div className="relative">
                  <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value.toLowerCase().replace(/\s/g, '_')})}
                    className="h-14 pl-12 bg-secondary/30 border-none rounded-2xl"
                    placeholder="rahul_physics"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Account Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  value={formData.email}
                  disabled
                  className="h-14 pl-12 bg-muted/50 border-none rounded-2xl cursor-not-allowed text-muted-foreground"
                />
              </div>
            </div>
          </div>

          {isTeacher && (
            <div className="space-y-6 pt-6 border-t border-border">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-primary">Professional Profile (Teacher)</h3>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Public</span>
                  <Switch 
                    checked={formData.isPublic} 
                    onCheckedChange={(v) => setFormData({...formData, isPublic: v})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Short Bio</Label>
                <Textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  className="min-h-[100px] bg-secondary/30 border-none rounded-2xl p-4"
                  placeholder="Tell students about your teaching philosophy..."
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Teaching Experience</Label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-5 text-muted-foreground w-4 h-4" />
                  <Input 
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    className="h-14 pl-12 bg-secondary/30 border-none rounded-2xl"
                    placeholder="e.g. 10+ Years at Elite Physics"
                  />
                </div>
              </div>

              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex gap-3">
                <Eye className="w-5 h-5 text-primary shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your professional profile is currently <span className="font-bold text-primary">{formData.isPublic ? 'Visible' : 'Hidden'}</span> to the public. You can share your link at <span className="font-mono text-primary">/p/{formData.username || 'username'}</span>
                </p>
              </div>
            </div>
          )}

          {!isTeacher && (
            <div className="p-6 bg-secondary/50 rounded-[2rem] border border-border flex items-start gap-4">
              <Lock className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-black uppercase tracking-tight italic">Student Privacy Enabled</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Student profiles are strictly private. Your information is only visible to yourself and platform administrators.
                </p>
              </div>
            </div>
          )}

          <Button 
            onClick={handleSave}
            disabled={isSubmitting}
            className="w-full h-16 rounded-full bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
            Save Profile
          </Button>
        </section>
      </main>
    </div>
  );
}
