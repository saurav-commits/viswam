
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronRight, Zap } from 'lucide-react';

export default function GreetPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="z-10 text-center max-w-2xl">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Zap className="w-4 h-4 text-accent fill-accent" />
          <span className="text-sm font-medium text-accent">Physics Mastery Platform</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-headline font-bold mb-6 tracking-tight text-white animate-in fade-in slide-in-from-bottom-8 duration-1000">
          Viswam <span className="text-primary">Physics</span>
        </h1>
        
        <p className="text-xl text-muted-foreground mb-12 max-w-lg mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
          Unlock your potential with elite physics training, live sessions, and AI-powered performance insights.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
          <Button asChild size="lg" className="h-14 px-8 text-lg font-semibold rounded-2xl bg-primary hover:bg-primary/90">
            <Link href="/auth">
              Get Started <ChevronRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="h-14 px-8 text-lg font-semibold rounded-2xl border-white/10 hover:bg-white/5">
            Explore Courses
          </Button>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale animate-in fade-in duration-1000 delay-500">
        <div className="font-headline font-bold text-2xl">NEET</div>
        <div className="font-headline font-bold text-2xl">JEE/IIT</div>
        <div className="font-headline font-bold text-2xl">OLYMPIAD</div>
        <div className="font-headline font-bold text-2xl">BOARDS</div>
      </div>
    </div>
  );
}
