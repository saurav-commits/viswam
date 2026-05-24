
import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase";

/**
 * FINAL SUBMISSION MODE: YouTube Only
 * Strictly implements the session anchoring system for YouTube nodes.
 * Removed Firebase Storage dependencies to ensure zero billing requirement.
 */
export const uploadSession = async ({
  title,
  description,
  youtubeUrl,
  courseId,
  instructorName,
  category
}) => {
  try {
    if (!youtubeUrl) throw new Error("YouTube URL is mandatory for academic anchoring.");

    // 1. Extract YouTube ID for automated thumbnail generation
    const videoId = extractYouTubeId(youtubeUrl);
    if (!videoId) throw new Error("Invalid YouTube URL node detected.");

    const thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

    // 2. Anchor Metadata to Durable Firestore Hub
    const docRef = await addDoc(
      collection(db, "sessions"),
      {
        title,
        description: description || "Authorized Academy Masterclass.",
        type: "youtube",
        videoUrl: youtubeUrl,
        thumbnail,
        courseId: courseId || "general",
        instructorName: instructorName || "Academy Faculty",
        category: category || "Masterclass",
        createdAt: serverTimestamp(),
        status: 'recorded',
        viewCount: 0
      }
    );

    console.log("Academic Node Anchored:", docRef.id);
    return {
      success: true,
      id: docRef.id
    };

  } catch (error) {
    console.error("Session Forge Error:", error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Robust extraction of YouTube ID for all URL variants.
 */
const extractYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};
