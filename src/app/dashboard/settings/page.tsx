"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { signOut, sendPasswordResetEmail } from 'firebase/auth';
import { 
  ArrowLeft, 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Lock, 
  ChevronRight, 
  LogOut, 
  Palette,
  Loader2,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';
import { useTheme } from 'next-themes';

export default function SettingsPage() {
  const { user, loading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const profileRef = useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(profileRef);

  const [settings, setSettings] = useState({
    notifications: true,
    privacy: 'private',
    theme: 'system',
    highContrast: false,
    eyeProtect: false
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (profile) {
      const userData = profile as any;
      if (userData.settings) {
        setSettings((prev) => ({
          ...prev,
          ...userData.settings
        }));
      }
    }
  }, [profile]);

  const updateSettings = async (newSettings: any) => {
    if (!user || !db) return;
    setSettings(newSettings);
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        settings: newSettings
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed", description: "Could not save preferences." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    updateSettings({ ...settings, theme: newTheme });
  };

  const handlePasswordReset = async () => {
    if (!auth || !user?.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      toast({
        title: "Reset Email Sent",
        description: "Check your inbox for password reset instructions.",
      });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    }
  };

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/auth');
    }
  };

  if (authLoading || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const isTeacher = (profile as any)?.role === 'teacher';

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-12 animate-in fade-in duration-500">
      <header className="flex items-center px-4 py-6 border-b border-border bg-background sticky top-0 z-50">
        <button 
          onClick={() => router.back()}
          className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-headline font-bold flex-1 text-center pr-8">Settings</h1>
      </header>

      <main className="p-6 max-w-md mx-auto space-y-8 mt-4">
        {isSaving && (
          <div className="flex items-center justify-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest animate-pulse">
            <Loader2 className="w-3 h-3 animate-spin" />
            Syncing Preferences...
          </div>
        )}

        <section className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-1">Appearance</h2>
          
          <Card className="bg-card border-border rounded-3xl p-5 space-y-6 shadow-sm">
            <div className="flex items-center gap-4">
              <Sun className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                 <span className="text-sm font-semibold block">Theme Protocol</span>
                 <span className="text-[10px] text-muted-foreground font-medium">Choose your academic visual mode</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-secondary/50 p-1 rounded-2xl">
               <button 
                onClick={() => handleThemeChange('light')}
                className={cn(
                  "flex flex-col items-center gap-2 py-3 rounded-xl transition-all",
                  theme === 'light' ? "bg-background shadow-md text-primary" : "text-muted-foreground hover:text-foreground"
                )}
               >
                 <Sun className="w-4 h-4" />
                 <span className="text-[9px] font-black uppercase">Light</span>
               </button>
               <button 
                onClick={() => handleThemeChange('dark')}
                className={cn(
                  "flex flex-col items-center gap-2 py-3 rounded-xl transition-all",
                  theme === 'dark' ? "bg-background shadow-md text-primary" : "text-muted-foreground hover:text-foreground"
                )}
               >
                 <Moon className="w-4 h-4" />
                 <span className="text-[9px] font-black uppercase">Dark</span>
               </button>
               <button 
                onClick={() => handleThemeChange('system')}
                className={cn(
                  "flex flex-col items-center gap-2 py-3 rounded-xl transition-all",
                  theme === 'system' ? "bg-background shadow-md text-primary" : "text-muted-foreground hover:text-foreground"
                )}
               >
                 <Monitor className="w-4 h-4" />
                 <span className="text-[9px] font-black uppercase">System</span>
               </button>
            </div>
          </Card>

          <Card className="bg-card border-border rounded-3xl p-5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <Palette className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-semibold">High Contrast Mode</span>
            </div>
            <Switch 
              checked={settings.highContrast} 
              onCheckedChange={(v) => updateSettings({...settings, highContrast: v})}
            />
          </Card>

          <Card className="bg-card border-border rounded-3xl p-5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <Eye className="w-5 h-5 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Eye Protect Mode</span>
                <span className="text-[10px] text-muted-foreground font-medium">Warm tones for focus</span>
              </div>
            </div>
            <Switch 
              checked={settings.eyeProtect} 
              onCheckedChange={(v) => updateSettings({...settings, eyeProtect: v})}
            />
          </Card>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-1">Security</h2>
          <Card className="bg-card border-border rounded-3xl overflow-hidden divide-y divide-border shadow-sm">
            <button 
              onClick={handlePasswordReset}
              className="w-full flex items-center justify-between p-5 hover:bg-secondary/50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <Lock className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="text-sm font-semibold">Change Password</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
            <div className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Shield className={cn("w-5 h-5", isTeacher ? "text-muted-foreground" : "text-primary")} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">Privacy Mode</span>
                  {!isTeacher && <span className="text-[10px] text-primary font-black uppercase">Forced Private</span>}
                </div>
              </div>
              
              {isTeacher ? (
                <div className="flex bg-secondary p-1 rounded-xl">
                  <button 
                    onClick={() => updateSettings({...settings, privacy: 'public'})}
                    className={cn("px-3 py-1 text-[10px] font-bold rounded-lg transition-all", settings.privacy === 'public' ? "bg-primary text-white" : "text-muted-foreground")}
                  >
                    Public
                  </button>
                  <button 
                    onClick={() => updateSettings({...settings, privacy: 'private'})}
                    className={cn("px-3 py-1 text-[10px] font-bold rounded-lg transition-all", settings.privacy === 'private' ? "bg-primary text-white" : "text-muted-foreground")}
                  >
                    Private
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase bg-secondary px-3 py-1 rounded-full">
                  <Lock className="w-3 h-3" /> Private
                </div>
              )}
            </div>
          </Card>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground px-1">Notifications</h2>
          <Card className="bg-card border-border rounded-3xl p-5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Push Notifications</span>
                <span className="text-[10px] text-muted-foreground font-medium">Test reminders and updates</span>
              </div>
            </div>
            <Switch 
              checked={settings.notifications} 
              onCheckedChange={(v) => updateSettings({...settings, notifications: v})}
            />
          </Card>
        </section>

        <div className="pt-8 space-y-4">
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="w-full h-14 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/10 font-bold"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
          <p className="text-[10px] text-center text-muted-foreground font-medium uppercase tracking-widest">
            Viswam Physics v1.1.2 • Build 1042
          </p>
        </div>
      </main>
    </div>
  );
}