
"use client";

import { TopNav } from '@/components/Navigation';
import { useUser, useAuth } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Phone, Mail, LogOut, ShieldCheck, ChevronRight, Edit3 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const ADMIN_PHONE = "+918638366294";
const ADMIN_EMAILS = ["admin@viswamphysics.com", "iawebcommunity@gmail.com", "emr09147@gmail.com"];

export default function ProfilePage() {
  const { user, loading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/');
    }
  };

  const isAdmin = user?.phoneNumber === ADMIN_PHONE || (user?.email && ADMIN_EMAILS.includes(user.email || ''));

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <TopNav title="My Profile" />
      <div className="p-6 max-w-2xl mx-auto w-full space-y-8 pb-32 animate-in fade-in duration-700">
        
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center space-y-4 pt-4">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/20 relative overflow-hidden">
              <User className="w-12 h-12 text-primary" />
            </div>
            <Link 
              href="/dashboard/profile/edit" 
              className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white border-2 border-background shadow-lg hover:scale-110 transition-transform"
            >
              <Edit3 className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">{user?.displayName || 'Student'}</h1>
            <div className="flex items-center justify-center gap-2 mt-1">
              {isAdmin && (
                <div className="flex items-center gap-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-cyan-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  Supervisor
                </div>
              )}
              <span className="text-muted-foreground text-sm font-medium">Viswam Physics Member</span>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 gap-4">
          <Card className="frosted-glass border-white/5 rounded-3xl overflow-hidden shadow-xl shadow-black/20">
            <CardHeader className="pb-4 flex flex-row items-center justify-between">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary">Account Details</CardTitle>
              <Link href="/dashboard/profile/edit" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors">Edit</Link>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                  <User className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">Full Name</p>
                  <p className="font-bold truncate">{user?.displayName || 'Not Provided'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                  <Phone className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">Contact Number</p>
                  <p className="font-bold truncate">{user?.phoneNumber || 'Not Linked'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                  <Mail className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">Email Address</p>
                  <p className="font-bold truncate">{user?.email || 'Not Linked'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings Section */}
          <section className="space-y-3">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-2">Quick Actions</h2>
            <div className="space-y-2">
              <Link href="/dashboard/profile/edit" className="w-full flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-left group">
                 <span className="font-semibold text-sm">Update Information</span>
                 <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="w-full flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all text-left group">
                 <span className="font-semibold text-sm">Security & Privacy</span>
                 <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </section>

          {/* Logout Section */}
          <div className="pt-8">
            <Button 
              variant="destructive" 
              className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-destructive/10 hover:scale-[1.01] transition-transform" 
              onClick={handleSignOut}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Terminate Session
            </Button>
            <p className="text-[10px] text-muted-foreground text-center mt-4 uppercase font-bold tracking-tight opacity-50">
              Viswam Physics Platform v1.2.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
