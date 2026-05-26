import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "@/firebase";

/**
 * UNRESTRICTED SESSION INGESTION
 * Optimized for YouTube links and Google Meet Live Classes.
 * Supports custom thumbnail nodes from Gallery/Storage.
 */
export const uploadSession = async ({
  title,
  description,
  youtubeUrl,
  meetingLink,
  thumbnail,
  courseId,
  instructorName,
  category,
  status = 'recorded',
  targetCountry = 'Global'
}) => {
  try {
    let finalVideoUrl = youtubeUrl || meetingLink || "";
    let finalType = "youtube";
    let finalThumbnail = thumbnail || "https://picsum.photos/seed/physics/600/400";

    if (status === 'live' || meetingLink) {
      finalType = "meeting";
      finalVideoUrl = meetingLink || "";
      // Use provided thumbnail or a high-fidelity default for live classes
      finalThumbnail = thumbnail || "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?q=80&w=800&auto=format&fit=crop";
      category = "Live Stream";
    } 
    else if (youtubeUrl) {
      const videoId = extractYouTubeId(youtubeUrl);
      if (!videoId) throw new Error("Invalid YouTube URL node.");
      // If no custom thumb provided, auto-generate from YT ID
      if (!thumbnail) {
        finalThumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      }
      finalType = "youtube";
    } else {
      throw new Error("No source provided (Meeting or YouTube).");
    }

    const docRef = await addDoc(
      collection(db, "sessions"),
      {
        title,
        description: description || "Authorized Academy Masterclass.",
        type: finalType,
        videoUrl: finalVideoUrl,
        thumbnail: finalThumbnail,
        courseId: courseId || "general",
        instructorName: instructorName || "Academy Faculty",
        category: category || (status === 'live' ? "Live Stream" : "Masterclass"),
        targetCountry: targetCountry,
        createdAt: serverTimestamp(),
        status: status,
        viewCount: 0
      }
    );

    return {
      success: true,
      id: docRef.id
    };

  } catch (error) {
    console.error("Session Ingestion Failure:", error);
    return {
      success: false,
      error: error.message
    };
  }
};

const extractYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};