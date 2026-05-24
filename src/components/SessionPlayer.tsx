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

  return (
    <div className="w-full">
      {/* YOUTUBE PLAYER */}
      {session.type === "youtube" && (
        <iframe
          width="100%"
          height="400"
          src={`https://www.youtube.com/embed/${
            session.videoUrl.includes('v=') 
              ? session.videoUrl.split("v=")[1]?.split("&")[0] 
              : session.videoUrl.split("/").pop()
          }`}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="rounded-2xl shadow-lg border-4 border-secondary/20"
        />
      )}
      {/* MP4 PLAYER */}
      {session.type === "mp4" && (
        <video
          width="100%"
          height="400"
          controls
          className="rounded-2xl shadow-lg border-4 border-secondary/20 bg-black object-contain"
        >
          <source
            src={session.videoUrl}
            type="video/mp4"
          />
          Your browser does not support video playback.
        </video>
      )}
    </div>
  );
}
