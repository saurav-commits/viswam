
import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";

import { db, storage } from "../firebase";

/**
 * Strictly implements the session upload system.
 * Supports MP4 uploads to Firebase Storage and YouTube link anchoring.
 */
export const uploadSession = async ({
  title,
  description,
  file,
  youtubeUrl,
  courseId,
  instructorName,
  category
}) => {
  try {
    let finalVideoUrl = "";
    let type = "";
    let thumbnail = "";

    // YOUTUBE LINK
    if (youtubeUrl) {
      type = "youtube";
      finalVideoUrl = youtubeUrl;
      // Generate thumbnail automatically from YouTube CDN
      const videoId = extractYouTubeId(youtubeUrl);
      thumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : `https://picsum.photos/seed/${Math.random()}/400/250`;
    }
    // MP4 FILE
    else if (file) {
      type = "mp4";
      const storageRef = ref(
        storage,
        `sessions/${Date.now()}-${file.name}`
      );
      await uploadBytes(storageRef, file);
      finalVideoUrl = await getDownloadURL(storageRef);
      // Default thumbnail for internal masterclasses
      thumbnail = `https://picsum.photos/seed/${Math.random()}/400/250`;
    }

    // SAVE TO FIRESTORE
    const docRef = await addDoc(
      collection(db, "sessions"),
      {
        title,
        description: description || "Authorized Academy Masterclass.",
        type,
        videoUrl: finalVideoUrl,
        thumbnail,
        courseId: courseId || "general",
        instructorName: instructorName || "Academy Faculty",
        category: category || "Masterclass",
        createdAt: serverTimestamp(),
        status: 'recorded',
        viewCount: 0
      }
    );

    console.log("Session Uploaded:", docRef.id);
    return {
      success: true,
      id: docRef.id
    };

  } catch (error) {
    console.error("Session Upload Error:", error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Robust YouTube ID extraction for all URL variants.
 */
const extractYouTubeId = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};
