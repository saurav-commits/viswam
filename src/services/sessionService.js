
import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "@/firebase";
import { uploadFileToCloudinary } from "@/lib/storage";

/**
 * UNRESTRICTED SESSION INGESTION
 * Supports both YouTube anchoring and Binary MP4 uploads via Cloudinary.
 */
export const uploadSession = async ({
  title,
  description,
  youtubeUrl,
  file,
  courseId,
  instructorName,
  category
}) => {
  try {
    let finalVideoUrl = youtubeUrl;
    let finalType = "youtube";
    let finalThumbnail = "";

    // 1. Handle Binary File Upload (MP4)
    if (file) {
      console.log("Transmitting binary node to Cloudinary...");
      finalVideoUrl = await uploadFileToCloudinary(file, "sessions");
      finalType = "mp4";
      finalThumbnail = "https://picsum.photos/seed/physics/600/400"; // Default for uploaded files
    } 
    // 2. Handle YouTube Link
    else if (youtubeUrl) {
      const videoId = extractYouTubeId(youtubeUrl);
      if (!videoId) throw new Error("Invalid YouTube URL node.");
      finalThumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      finalType = "youtube";
    } else {
      throw new Error("Either a File or a YouTube URL is required.");
    }

    // 3. Anchor Metadata to Firestore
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
        category: category || "Masterclass",
        createdAt: serverTimestamp(),
        status: 'recorded',
        viewCount: 0
      }
    );

    console.log("Academic Node Anchored Successfully:", docRef.id);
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
