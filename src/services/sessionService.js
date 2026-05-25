import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "@/firebase";

/**
 * UNRESTRICTED SESSION INGESTION
 * Optimized for YouTube links and Google Meet Live Classes.
 * Includes targetCountry for regional filtering.
 */
export const uploadSession = async ({
  title,
  description,
  youtubeUrl,
  meetingLink,
  file,
  courseId,
  instructorName,
  category,
  status = 'recorded',
  targetCountry = 'Global'
}) => {
  try {
    let finalVideoUrl = youtubeUrl || meetingLink || "";
    let finalType = "youtube";
    let finalThumbnail = "https://picsum.photos/seed/physics/600/400";

    if (status === 'live' || meetingLink) {
      finalType = "meeting";
      finalVideoUrl = meetingLink || "";
      finalThumbnail = "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?q=80&w=800&auto=format&fit=crop";
      category = "Live Stream";
    } 
    else if (file) {
      throw new Error("Direct binary uploads are currently disabled. Please use YouTube links.");
    } 
    else if (youtubeUrl) {
      const videoId = extractYouTubeId(youtubeUrl);
      if (!videoId) throw new Error("Invalid YouTube URL node.");
      finalThumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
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