import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "@/firebase";

/**
 * Strictly implements Firestore course upload logic.
 * Anchors academic tracks to the "courses" collection.
 * Includes targetCountry for regional filtering.
 */
export const uploadCourse = async (courseData) => {
  try {
    const docRef = await addDoc(
      collection(db, "courses"),
      {
        title: courseData.title,
        description: courseData.description || "Authorized Academy Course Track.",
        thumbnail: courseData.thumbnail,
        teacher: courseData.teacher || "Academy Faculty",
        price: courseData.price,
        targetCountry: courseData.targetCountry || "Global",
        createdAt: serverTimestamp(),
        // Support UI compatibility fields
        courseName: courseData.title,
        genre: courseData.genre || 'Physics',
        totalVideos: 0,
        isPublished: true
      }
    );
    
    console.log("Course Uploaded:", docRef.id);
    return {
      success: true,
      id: docRef.id
    };
  } catch (error) {
    console.error("Firestore Error:", error);
    return {
      success: false,
      error: error.message
    };
  }
};