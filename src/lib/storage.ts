'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, getFirestore, serverTimestamp, updateDoc, doc, increment } from 'firebase/firestore';

const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dzyac5a7m/auto/upload";
const UPLOAD_PRESET = "student_uploads";

/**
 * Validates an image file for type and size.
 */
export function validateImage(file: File) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPG, PNG, and WebP images are allowed.');
  }

  if (file.size > maxSize) {
    throw new Error('Image size must be below 5MB.');
  }

  return true;
}

/**
 * Validates a video file for type and size.
 */
export function validateVideo(file: File) {
  const allowedTypes = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'];
  const maxSize = 100 * 1024 * 1024; // 100MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Supported formats: MP4, MOV, WEBM.');
  }

  if (file.size > maxSize) {
    throw new Error('Video size must be below 100MB.');
  }

  return true;
}

/**
 * Validates a PDF file.
 */
export function validatePDF(file: File) {
  if (file.type !== 'application/pdf') {
    throw new Error('Only PDF documents are allowed.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('PDF size must be below 20MB.');
  }
  return true;
}

/**
 * Basic helper to upload a file to Cloudinary with a 2-minute timeout.
 */
export async function uploadFileToCloudinary(file: File, folder: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', `viswam/${folder}`);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 120s timeout for videos

    const response = await fetch(CLOUDINARY_URL, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Cloudinary network transmission failed.");
    }

    const data = await response.json();
    return data.secure_url;
  } catch (err: any) {
    console.error("Cloudinary Error:", err);
    if (err.name === 'AbortError') {
      throw new Error("Transmission timed out. Please check your network stability.");
    }
    throw new Error(err.message || "Cloudinary hub is currently unreachable.");
  }
}

/**
 * High-level service for managing educational content nodes.
 */
export const FirestoreService = {
  async createCourse(
    thumbnailFile: File, 
    previewVideoFile: File | null,
    data: { 
      courseName: string; 
      genre: string; 
      description: string; 
      teacherName: string;
      price: string;
    }
  ) {
    const auth = getAuth();
    const db = getFirestore();
    if (!auth.currentUser) throw new Error("Unauthorized access attempt detected.");

    validateImage(thumbnailFile);
    if (previewVideoFile) validateVideo(previewVideoFile);

    const uploadPromises = [
      uploadFileToCloudinary(thumbnailFile, 'courses/thumbnails')
    ];
    
    if (previewVideoFile) {
      uploadPromises.push(uploadFileToCloudinary(previewVideoFile, 'courses/previews'));
    }

    const [thumbnailUrl, previewVideoUrl] = await Promise.all(uploadPromises);

    const courseData = {
      courseName: data.courseName,
      genre: data.genre,
      description: data.description,
      thumbnailUrl,
      previewVideoUrl: previewVideoUrl || '',
      price: data.price || '₹0',
      teacherName: data.teacherName,
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser.uid,
      totalVideos: 0,
      isPublished: true
    };

    return await addDoc(collection(db, 'courses'), courseData);
  }
};

export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: any
): Promise<string> {
  const db = getFirestore();
  const auth = getAuth();

  if (data.type === 'pdf') validatePDF(file);
  
  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);
  
  const docData = {
    ...data,
    fileUrl: secureUrl,
    thumbnailUrl: secureUrl,
    createdAt: serverTimestamp(),
    uploadedBy: auth.currentUser?.uid,
    uploadedAt: serverTimestamp()
  };

  await addDoc(collection(db, data.collectionName), docData);
  return secureUrl;
}

export async function uploadCourseVideo(courseId: string, file: File, data: any) {
  validateVideo(file);
  const db = getFirestore();
  const auth = getAuth();
  if (!auth.currentUser) throw new Error("Unauthorized");

  const videoUrl = await uploadFileToCloudinary(file, 'course_videos');

  const videoData = {
    courseId,
    title: data.title,
    description: data.description,
    videoUrl,
    thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`,
    orderIndex: data.orderIndex,
    uploadedAt: serverTimestamp()
  };

  await addDoc(collection(db, 'course_videos'), videoData);

  const courseRef = doc(db, 'courses', courseId);
  await updateDoc(courseRef, {
    totalVideos: increment(1)
  });

  return videoUrl;
}
