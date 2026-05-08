
"use client";

import { useUser, useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  UserCircle, 
  Building2, 
  Archive, 
  CircleDollarSign, 
  HelpCircle, 
  Shield, 
  Sun, 
  Moon, 
  ChevronRight 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { user, loading } = useUser();
  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-body pb-12">
      {/* Header */}
      <div className="p-6">
        <button 
          onClick={() => router.back()}
          className="p-2 -ml-2 hover:bg-black/5 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-[#1A1C1E]" />
        </button>
      </div>

      <main className="px-6 space-y-8 max-w-md mx-auto">
        {/* Profile Info */}
        <div className="space-y-4">
          <div className="w-28 h-28 rounded-full bg-[#D1E4FF] border border-[#A8C7F0]" />
          <div className="space-y-1">
            <h1 className="text-4xl font-bold tracking-tight text-[#1A1C1E]">
              {user?.displayName || '[Display Name]'}
            </h1>
            <p className="text-[#44474E] text-sm font-medium">
              {user?.uid ? `[${user.uid.slice(0, 8).toUpperCase()}]` : '[User ID]'}
            </p>
          </div>
        </div>

        {/* Your Account Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-[#44474E] px-1">Your Account</h2>
          <div className="space-y-2">
            <ProfileLink 
              href="/dashboard/profile/edit" 
              icon={<UserCircle className="w-6 h-6" />} 
              label="View & Edit Profile Details" 
            />
            <ProfileLink 
              href="#" 
              icon={<Building2 className="w-6 h-6" />} 
              label="Batches" 
            />
            <ProfileLink 
              href="#" 
              icon={<Archive className="w-6 h-6" />} 
              label="Courses & Payments" 
            />
          </div>
        </div>

        {/* App Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-[#44474E] px-1">App</h2>
          <div className="space-y-2">
            <ProfileLink 
              href="/dashboard/donate" 
              icon={<CircleDollarSign className="w-6 h-6" />} 
              label="Donate Us" 
            />
            <ProfileLink 
              href="/support" 
              icon={<HelpCircle className="w-6 h-6" />} 
              label="Support" 
            />
            <ProfileLink 
              href="#" 
              icon={<Shield className="w-6 h-6" />} 
              label="Terms of Service" 
            />
          </div>
        </div>

        {/* Theme Switcher */}
        <div className="pt-4">
          <div className="bg-[#EFF1F8] p-1 rounded-2xl flex items-center border border-[#DEE2F1]">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-white rounded-xl shadow-sm border border-[#DEE2F1] transition-all">
              <Sun className="w-4 h-4" />
              <span className="text-sm font-bold">Light Mode</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 text-[#44474E] hover:bg-black/5 rounded-xl transition-all">
              <Moon className="w-4 h-4" />
              <span className="text-sm font-bold">Dark Mode</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function ProfileLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link 
      href={href}
      className="flex items-center justify-between p-5 bg-white border border-[#DEE2F1] rounded-2xl hover:bg-[#F1F4F9] transition-all group active:scale-[0.99]"
    >
      <div className="flex items-center gap-4">
        <div className="text-[#44474E] group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="font-semibold text-[15px] text-[#1A1C1E]">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-[#74777F] group-hover:text-[#1A1C1E] group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}
