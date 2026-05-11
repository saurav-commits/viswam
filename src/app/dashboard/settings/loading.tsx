import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

export default function SettingsLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-12">
      <header className="flex items-center px-4 py-6 border-b border-border bg-background sticky top-0 z-50">
        <div className="p-2 -ml-2 rounded-full opacity-50">
          <ArrowLeft className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-headline font-bold flex-1 text-center pr-8">Settings</h1>
      </header>

      <main className="p-6 max-w-md mx-auto space-y-8 mt-4">
        {[1, 2, 3].map((i) => (
          <section key={i} className="space-y-4">
            <Skeleton className="h-3 w-24 rounded-full" />
            <div className="bg-card border border-border rounded-3xl overflow-hidden divide-y divide-border">
              {[1, 2].map((j) => (
                <div key={j} className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-5 h-5 rounded-md" />
                    <Skeleton className="h-4 w-32 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-4 rounded-full" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
