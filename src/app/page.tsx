import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/app/lib/placeholder-images';

export default function GreetPage() {
  const landingGraphic = PlaceHolderImages.find(img => img.id === 'landing-graphic') || PlaceHolderImages[0];

  return (
    <div className="min-h-screen bg-[#12151C] flex flex-col items-center justify-between p-8 md:p-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_20%,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-2xl mt-20 space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-white leading-tight">
          Welcome,<br />
          let's get you started!
        </h1>
        <p className="text-muted-foreground text-lg">
          Login or Signup to start using the app
        </p>
      </div>

      <div className="relative w-full max-w-lg aspect-square mb-[-10%] md:mb-[-5%] animate-in zoom-in-95 duration-1000 delay-300">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-[100px] -z-10" />
        <Image 
          src={landingGraphic.imageUrl} 
          alt="Physics Graphic" 
          fill 
          className="object-contain" 
          data-ai-hint={landingGraphic.imageHint}
        />
      </div>

      <div className="w-full max-w-2xl pb-12 flex flex-col gap-4 items-center">
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Use the methods below to login</p>
        <Button asChild size="lg" className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20">
          <Link href="/auth">
            Get Started
          </Link>
        </Button>
      </div>
    </div>
  );
}
