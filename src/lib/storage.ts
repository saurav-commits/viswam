'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, getFirestore, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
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
 * Specifically for course videos to handle metadata and counters.
 */
export async function uploadCourseVideo(
  courseId: string,
  videoFile: File,
  videoData: { title: string; description: string; orderIndex: number }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) throw new Error("Auth Required");

  // 1. Upload to Cloudinary
  const videoUrl = await uploadFileToCloudinary(videoFile, 'videos');

  // 2. Save to course_videos collection
  const videoRecord = {
    courseId,
    title: videoData.title,
    description: videoData.description,
    videoUrl: videoUrl,
    thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`, // Fallback thumbnail
    duration: 0, // In a real app, calculate this from the video file
    orderIndex: videoData.orderIndex,
    uploadedAt: new Date().toISOString(),
    uploadedBy: auth.currentUser.uid
  };

  await addDoc(collection(db, 'course_videos'), videoRecord);

  // 3. Increment video count in the parent course
  const courseRef = doc(db, 'courses', courseId);
  await updateDoc(courseRef, {
    totalVideos: increment(1)
  });

  return videoUrl;
}

/**
 * Primary durable record engine.
 */
export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: {
    title: string;
    description: string;
    category: string;
    collectionName: 'studyMaterials' | 'sessions' | 'courses' | 'exams' | 'course_videos';
    type: 'pdf' | 'video' | 'image' | 'file';
    teacherName?: string;
    courseId?: string;
    batchId?: string;
  }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) {
    throw new Error("Authentication Required: Access denied.");
  }

  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);

  const timestamp = new Date().toISOString();
  let docData: any = {
    title: data.title,
    description: data.description || '',
    createdAt: timestamp,
    uploadedBy: auth.currentUser.uid,
    serverTimestamp: serverTimestamp()
  };

  if (data.collectionName === 'courses') {
    docData = {
      courseName: data.title,
      genre: data.category,
      description: data.description,
      thumbnailUrl: secureUrl,
      teacherName: data.teacherName || auth.currentUser.displayName || 'Admin',
      createdAt: timestamp,
      createdBy: auth.currentUser.uid,
      totalVideos: 0,
      isPublished: true,
      price: '₹2,500'
    };
  } else if (data.collectionName === 'studyMaterials') {
    docData = {
      ...docData,
      subject: data.category,
      fileUrl: secureUrl,
      courseId: data.courseId || 'general',
      batchId: data.batchId || '',
      fileSize: file.size,
      type: 'pdf'
    };
  } else if (data.collectionName === 'sessions') {
    docData = {
      ...docData,
      tutor: data.teacherName || auth.currentUser.displayName || 'Academy Faculty',
      videoUrl: secureUrl,
      thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/400/250`,
      status: 'recorded',
      startTime: timestamp,
      duration: 0,
      courseId: data.courseId || 'general',
      viewCount: 0,
      category: data.category
    };
  }

  const colRef = collection(db, data.collectionName);
  await addDoc(colRef, docData).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: data.collectionName,
      operation: 'create',
      requestResourceData: docData
    }));
    throw new Error("Metadata sync failed: " + err.message);
  });

  return secureUrl;
}
