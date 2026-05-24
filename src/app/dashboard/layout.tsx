import { SidebarNav, MobileNav } from '@/components/Navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background text-foreground overflow-hidden">
      {/* Persistent Sidebar for PC/Tablet */}
      <SidebarNav />
      
      <main className="flex-1 flex flex-col relative w-full overflow-y-auto overflow-x-hidden pb-24 md:pb-0">
        {children}
      </main>

      {/* Persistent Bottom Nav for Mobile */}
      <MobileNav />
    </div>
  );
}