
"use client";

import { useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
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

export default function VideoWatchPage() {
  const router = useRouter();
  const params = useParams();
  const db = useFirestore();
  const sessionId = params.sessionId as string;

  const sessionRef = useMemo(() => {
    if (!db || !sessionId) return null;
    return doc(db, 'sessions', sessionId);
  }, [db, sessionId]);

  const { data: session, loading } = useDoc(sessionRef);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center p-6 text-center">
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
    <div className="min-h-screen bg-[#F0F2F5] text-slate-900 font-body pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between p-4 sticky top-0 bg-[#F0F2F5] z-50">
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-white/80 shadow-sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="rounded-full bg-white/80 shadow-sm">
            <Share2 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-white/80 shadow-sm">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 space-y-4">
        {/* Video Player Section */}
        <div className="rounded-2xl overflow-hidden border-4 border-[#5E5ED3] aspect-video bg-white shadow-xl relative group">
          {isYoutube ? (
            <iframe 
              className="w-full h-full"
              src={videoSrc}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video 
              className="w-full h-full object-cover" 
              controls 
              autoPlay 
              src={videoSrc} 
            />
          )}
        </div>

        {/* Title & Stats Section */}
        <Card className="rounded-[2rem] bg-[#E8EDF7] border-none p-6 shadow-sm">
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900 mb-2">
            {session.title}
          </h1>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
            <span>1.2M views</span>
            <span className="opacity-50">•</span>
            <span>3 months ago</span>
          </div>
        </Card>

        {/* Interaction Bar */}
        <div className="flex justify-between items-center px-2">
          <InteractionButton icon={<ThumbsUp className="w-5 h-5" />} label="Like" />
          <InteractionButton icon={<ThumbsDown className="w-5 h-5" />} label="Dislike" />
          <InteractionButton icon={<Flag className="w-5 h-5" />} label="Report" />
          <InteractionButton icon={<MessageSquare className="w-5 h-5" />} label="Feedback" />
        </div>

        {/* Instructor & Action Section */}
        <div className="bg-white rounded-[2rem] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-100 flex items-center justify-center bg-slate-50">
                <Avatar className="w-full h-full rounded-none">
                  <AvatarImage src="https://picsum.photos/seed/faculty/100" />
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 uppercase">{session.tutor || 'PVV SATYANARAYANA'}</h4>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Physics Faculty</p>
              </div>
            </div>
            <Button className="bg-[#121212] hover:bg-slate-800 text-white rounded-full px-6 h-10 font-black text-xs uppercase tracking-widest shadow-lg">
              ASK DOUBT
            </Button>
          </div>

          <div className="bg-[#E8EDF7] rounded-3xl p-6">
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              {session.description || `${session.title} is a core branch of physics that studies the relationships between heat, work, temperature, and energy, governing how energy is transferred and transformed in physical systems.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InteractionButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col items-center gap-1 group">
      <div className="w-14 h-14 bg-[#E8EDF7] rounded-2xl flex items-center justify-center text-slate-700 group-hover:bg-[#5E5ED3] group-hover:text-white transition-all shadow-sm">
        {icon}
      </div>
      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{label}</span>
    </button>
  );
}
