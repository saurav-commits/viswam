
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { ArrowLeft, Check, Loader2, Mail, User, Globe, Phone, AtSign, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from '@/hooks/use-toast';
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
    photoUrl: ''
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
        photoUrl: userData.photoUrl || user.photoURL || ''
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
      await updateDoc(userRef, {
        displayName: formData.displayName,
        username: formData.username,
        nationality: formData.nationality,
        phoneNumber: formData.phoneNumber,
        photoUrl: formData.photoUrl,
        updatedAt: new Date().toISOString()
      });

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

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <header className="flex items-center px-4 py-6 border-b border-border bg-background sticky top-0 z-50">
        <Link href="/dashboard/profile" className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-headline font-bold flex-1 text-center pr-8">Edit Profile</h1>
      </header>

      <main className="p-6 max-w-md mx-auto space-y-8 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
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

        <section className="space-y-6">
          <div className="space-y-4">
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

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="h-14 pl-12 bg-secondary/30 border-none rounded-2xl"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Nationality</Label>
              <Select 
                value={formData.nationality} 
                onValueChange={(v) => setFormData({...formData, nationality: v})}
              >
                <SelectTrigger className="h-14 bg-secondary/30 border-none rounded-2xl">
                  <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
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
