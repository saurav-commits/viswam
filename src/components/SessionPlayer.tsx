
'use client';

/**
 * Durable Session Player Component
 * Supports robust ID extraction for YouTube and native HTML5 for MP4.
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

  return (
    <div className="w-full">
      {/* YOUTUBE PLAYER NODE */}
      {session.type === "youtube" && (
        <div className="aspect-video w-full rounded-[2rem] overflow-hidden shadow-2xl border-4 border-secondary/20 bg-slate-900">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${extractYouTubeId(session.videoUrl)}?rel=0&modestbranding=1`}
            title="YouTube Masterclass Node"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}
      {/* NATIVE MP4 PLAYER NODE */}
      {session.type === "mp4" && (
        <div className="aspect-video w-full rounded-[2rem] overflow-hidden shadow-2xl border-4 border-secondary/20 bg-black">
          <video
            width="100%"
            height="100%"
            controls
            className="w-full h-full object-contain"
            controlsList="nodownload"
            poster="https://i.ibb.co/JRknMTph/image.png"
          >
            <source
              src={session.videoUrl}
              type="video/mp4"
            />
            Your browser does not support video playback.
          </video>
        </div>
      )}
    </div>
  );
}
