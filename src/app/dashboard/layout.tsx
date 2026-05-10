import { SidebarNav, MobileNav } from '@/components/Navigation';
import { TimeTracker } from '@/components/TimeTracker';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <TimeTracker />
      <SidebarNav />
      <main className="flex-1 flex flex-col pb-20 md:pb-0">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
