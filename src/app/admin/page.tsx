
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  Users, 
  Activity, 
  Globe, 
  Video, 
  Upload, 
  Settings, 
  Bell, 
  FileBox, 
  FileText,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ADMIN_PHONE = "+918638366294";

export default function SuperuserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  
  // Fetch user profile to check role
  const userProfileRef = user && db ? doc(db, 'users', user.uid) : null;
  const { data: profile, loading: profileLoading } = useDoc(userProfileRef);

  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (authLoading || profileLoading) return;

    if (!user) {
      router.replace('/auth');
      return;
    }

    const hasAdminPhone = user.phoneNumber === ADMIN_PHONE;
    const hasAdminRole = (profile as any)?.role === 'superuser';

    if (hasAdminPhone || hasAdminRole) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
    }
  }, [user, authLoading, profile, profileLoading, router]);

  if (authLoading || profileLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#0A0E17] flex flex-col items-center justify-center p-6 text-center space-y-6">
        <AlertCircle className="w-16 h-16 text-destructive" />
        <h1 className="text-2xl font-bold text-white">Access Denied</h1>
        <p className="text-muted-foreground max-w-md">
          This area is reserved for system administrators. Your account does not have the required permissions.
        </p>
        <Button onClick={() => router.replace('/dashboard')} variant="outline">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0E17] text-white relative font-body">
      <div className="relative z-10 max-w-3xl mx-auto p-6 md:p-12 space-y-12 pb-24">
        {/* Header */}
        <header className="flex items-start gap-4 mb-12">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
            <ShieldCheck className="w-7 h-7 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">Superuser Dashboard</h1>
            <p className="text-cyan-400/60 text-sm font-medium">Administrative controls.</p>
          </div>
        </header>

        {/* Web & App Statistics */}
        <section className="space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Web & App Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors cursor-default">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-sm">Userbase</span>
              </div>
              <p className="text-xs text-muted-foreground font-mono">1,248 active students</p>
            </Card>
            
            <div className="space-y-4">
              <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-sm">Activity Status</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">All systems operational</p>
              </Card>

              <Card className="bg-white/5 border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-sm">Domain Status</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">SSL Certificates Valid</p>
              </Card>
            </div>
          </div>
        </section>

        {/* Sessions */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Sessions</h2>
          <div className="space-y-2">
            {[
              { label: 'Schedule live sessions', icon: Video },
              { label: 'Upload recorded sessions', icon: Upload },
              { label: 'Manage all sessions', icon: Settings },
            ].map((action, i) => (
              <button key={i} className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
                <div className="flex items-center gap-4">
                  <action.icon className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold">{action.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </section>

        {/* Other Actions */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400/80">Other Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Custom notifications', icon: Bell },
              { label: 'Manage files', icon: FileBox },
              { label: 'Manage tests', icon: FileText },
            ].map((action, i) => (
              <button key={i} className="w-full group flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-all text-left">
                <div className="flex items-center gap-4">
                  <action.icon className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold">{action.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </section>

        {/* Notifications Section */}
        <section className="space-y-6 pt-12 border-t border-white/10 relative">
          <div className="absolute -top-3 left-0 flex items-center gap-2 bg-[#0A0E17] pr-4">
             <h2 className="text-xl font-headline font-bold">Recent Alerts</h2>
             <div className="bg-cyan-400 px-1.5 py-0.5 rounded text-[8px] font-black text-[#0A0E17] uppercase">System</div>
          </div>
          
          <div className="space-y-8 mt-8">
            {[
              { title: 'Server Load', body: 'Traffic spike detected in Mumbai region.', time: '2 hours ago' },
              { title: 'New Registration', body: 'New student enrolled from Delhi branch.', time: '5 hours ago' },
              { title: 'Maintenance', body: 'Database backup completed successfully.', time: '12 hours ago' },
            ].map((notif, idx) => (
              <div key={idx} className="space-y-2 group">
                <h4 className="text-cyan-400 font-bold text-sm tracking-tight">{notif.title}</h4>
                <p className="text-muted-foreground text-sm">{notif.body}</p>
                <p className="text-[10px] text-muted-foreground pt-1">{notif.time}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
