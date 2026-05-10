
"use client";

import { useMemo, use } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  Share2, 
  MoreVertical, 
  ThumbsUp, 
  ThumbsDown, 
  Flag, 
  MessageSquare,
  Loader2,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function VideoWatchPage(props: { 
  params: Promise<{ sessionId: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const router = useRouter();
  const params = use(props.params);
  const sessionId = params.sessionId;
  
  const db = useFirestore();

  const sessionRef = useMemo(() => {
    if (!db || !sessionId) return null;
    return doc(db, 'sessions', sessionId);
  }, [db, sessionId]);

  const { data: session, loading } = useDoc(sessionRef);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Session Not Found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const isYoutube = session.videoUrl.includes('youtube.com') || session.videoUrl.includes('youtu.be');
  const videoSrc = isYoutube 
    ? `https://www.youtube.com/embed/${session.videoUrl.split('v=')[1]?.split('&')[0] || session.videoUrl.split('/').pop()}?autoplay=1`
    : session.videoUrl;

  return (
    <div className="min-h-screen bg-background text-foreground font-body pb-12">
      <div className="flex items-center justify-between p-4 md:p-6 lg:px-12 sticky top-0 bg-background/80 backdrop-blur-md z-50 max-w-7xl mx-auto w-full">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-secondary shadow-sm hover:bg-muted"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex gap-3">
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm hover:bg-muted">
            <Share2 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-secondary shadow-sm hover:bg-muted">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-[2rem] overflow-hidden border-4 border-primary aspect-video bg-black shadow-2xl relative group">
            {isYoutube ? (
              <iframe 
                className="w-full h-full"
                src={videoSrc}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video 
                className="w-full h-full object-contain" 
                controls 
                autoPlay 
                src={videoSrc} 
              />
            )}
          </div>

          <Card className="rounded-[2.5rem] bg-card border-none p-8 shadow-xl">
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-foreground leading-tight">
                {session.title}
              </h1>
              <div className="flex items-center gap-3 text-muted-foreground text-sm font-bold uppercase tracking-wider">
                <span>1.2M views</span>
                <span className="opacity-30">•</span>
                <span>Uploaded {new Date(session.startTime).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-border flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="w-14 h-14 rounded-2xl border border-border">
                  <AvatarImage src="https://picsum.photos/seed/faculty/100" />
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-bold text-lg text-foreground uppercase leading-none">{session.tutor || 'PVV SATYANARAYANA'}</h4>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Physics Faculty</p>
                </div>
              </div>
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 h-12 font-black text-sm uppercase tracking-widest shadow-lg transition-all active:scale-95">
                ASK DOUBT
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="grid grid-cols-4 gap-4 px-2">
            <InteractionButton icon={<ThumbsUp className="w-6 h-6" />} label="Like" />
            <InteractionButton icon={<ThumbsDown className="w-6 h-6" />} label="Dislike" />
            <InteractionButton icon={<Flag className="w-6 h-6" />} label="Report" />
            <InteractionButton icon={<MessageSquare className="w-6 h-6" />} label="Feedback" />
          </div>

          <Card className="rounded-[2.5rem] bg-secondary border-none p-8 space-y-6">
            <h3 className="font-bold text-foreground uppercase tracking-widest text-xs">About this Session</h3>
            <p className="text-muted-foreground text-base leading-relaxed font-medium">
              {session.description || `${session.title} is a specialized study track designed to bridge the gap between theoretical understanding and practical application in physics.`}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InteractionButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center gap-2 group">
      <div className="w-16 h-16 bg-card border border-border rounded-[1.5rem] flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-md group-active:scale-90">
        {icon}
      </div>
      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{label}</span>
    </button>
  );
}
