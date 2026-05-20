'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, getFirestore, serverTimestamp, updateDoc, doc, increment } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dzyac5a7m/auto/upload";
const UPLOAD_PRESET = "student_uploads";

/**
 * Basic helper to upload a file to Cloudinary and return the secure URL.
 */
export async function uploadFileToCloudinary(file: File, folder: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', `viswam/${folder}`);

  const response = await fetch(CLOUDINARY_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Cloudinary upload failed.");
  }

  const data = await response.json();
  return data.secure_url;
}

/**
 * High-level service for managing educational content nodes.
 */
export const FirestoreService = {
  /**
   * Creates a new course entry with Cloudinary thumbnail.
   */
  async createCourse(file: File, data: { courseName: string; genre: string; description: string; teacherName: string }) {
    const auth = getAuth();
    const db = getFirestore();
    if (!auth.currentUser) throw new Error("Unauthorized");

    const thumbnailUrl = await uploadFileToCloudinary(file, 'courses');

    const courseData = {
      courseName: data.courseName,
      genre: data.genre,
      description: data.description,
      thumbnailUrl,
      teacherName: data.teacherName,
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser.uid,
      totalVideos: 0,
      isPublished: true,
      price: '₹2,500' // Default pricing
    };

    return await addDoc(collection(db, 'courses'), courseData);
  },

  /**
   * Uploads a video to Cloudinary and links it to a course in Firestore.
   */
  async addVideoToCourse(file: File, data: { courseId: string; title: string; description: string; orderIndex: number }) {
    const auth = getAuth();
    const db = getFirestore();
    if (!auth.currentUser) throw new Error("Unauthorized");

    // 1. Upload to Cloudinary
    const videoUrl = await uploadFileToCloudinary(file, 'videos');

    // 2. Create Video Document
    const videoData = {
      courseId: data.courseId,
      title: data.title,
      description: data.description,
      videoUrl,
      thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`, // Auto-generated thumbnail
      duration: 0, // Placeholder
      orderIndex: data.orderIndex,
      uploadedAt: serverTimestamp()
    };

    await addDoc(collection(db, 'course_videos'), videoData);

    // 3. Update parent course video count
    const courseRef = doc(db, 'courses', data.courseId);
    await updateDoc(courseRef, {
      totalVideos: increment(1)
    });

    return videoUrl;
  }
};

/**
 * @deprecated Use FirestoreService for new implementations. Kept for legacy support.
 */
export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: any
): Promise<string> {
  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);
  const db = getFirestore();
  const auth = getAuth();
  
  const docData = {
    ...data,
    fileUrl: secureUrl,
    thumbnailUrl: secureUrl,
    createdAt: serverTimestamp(),
    uploadedBy: auth.currentUser?.uid
  };

  await addDoc(collection(db, data.collectionName), docData);
  return secureUrl;
}
