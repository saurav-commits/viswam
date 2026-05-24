
'use client';

/**
 * Durable Session Player Component
 * Optimized for YouTube Link Playback in Final Submission Mode.
 * Removed Native HTML5 Support to simplify architecture and eliminate Storage dependencies.
 */

interface Session {
  type: string;
  videoUrl: string;
}

export default function SessionPlayer({ session }: { session: Session }) {
  if (!session || !session.videoUrl) return null;

  const extractYouTubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = extractYouTubeId(session.videoUrl);

  if (!videoId) {
    return (
      <div className="aspect-video w-full rounded-[2rem] bg-secondary flex flex-col items-center justify-center border-4 border-dashed border-border p-10 text-center gap-4">
         <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
         </div>
         <div>
            <h4 className="font-black uppercase italic text-lg">Invalid Node Link</h4>
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Please verify the YouTube URL in Admin Studio.</p>
         </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="aspect-video w-full rounded-[2rem] overflow-hidden shadow-2xl border-4 border-secondary/20 bg-slate-900">
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autohide=1&showinfo=0&color=white`}
          title="Academy Masterclass Hub"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
      <div className="mt-4 flex items-center justify-between px-2">
         <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Durable Cloud Link Active</span>
         </div>
         <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest opacity-30">SECURE PLAYBACK HUB v1.0</span>
      </div>
    </div>
  );
}
