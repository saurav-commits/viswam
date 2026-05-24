'use client';

/**
 * @fileOverview Durable Session Player Component
 * 
 * Supports high-fidelity playback for both YouTube embedded nodes 
 * and internal MP4 masterclasses hosted on Firebase Storage.
 */

interface Session {
  type: 'youtube' | 'mp4';
  videoUrl: string;
}

export default function SessionPlayer({ session }: { session: Session }) {
  if (!session || !session.videoUrl) return null;

  const getYouTubeId = (url: string) => {
    if (url.includes('v=')) return url.split("v=")[1]?.split("&")[0];
    if (url.includes('youtu.be/')) return url.split("/").pop();
    return null;
  };

  return (
    <div className="w-full">
      {/* YOUTUBE PLAYER */}
      {session.type === "youtube" && (
        <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-secondary/20">
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${getYouTubeId(session.videoUrl)}`}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}
      {/* MP4 PLAYER */}
      {session.type === "mp4" && (
        <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-secondary/20 bg-black">
          <video
            width="100%"
            height="100%"
            controls
            className="w-full h-full object-contain"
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
