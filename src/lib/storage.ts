'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, getFirestore } from 'firebase/firestore';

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
 * Uploads a file to Cloudinary and automatically saves the metadata to Firestore.
 * Reinforced with metadata requirements for courses.
 */
export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: {
    title: string;
    description: string;
    category: string;
    collectionName: 'notes' | 'videos' | 'courses' | 'exams';
    type: 'pdf' | 'video' | 'image' | 'file';
    teacherName?: string;
  }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) {
    throw new Error("Authentication Required: You must be signed in to upload assets.");
  }

  // 1. Upload to Cloudinary
  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);

  // 2. Persist metadata to Firestore with strict fields
  const docData: any = {
    title: data.title,
    description: data.description,
    category: data.category,
    thumbnail: data.type === 'image' ? secureUrl : '', // Thumbnail logic
    fileUrl: secureUrl,
    type: data.type,
    uploadedAt: serverTimestamp(),
    createdAt: new Date().toISOString(),
    uploadedBy: auth.currentUser.uid,
    teacherName: data.teacherName || 'Viswam Faculty',
    courseVideos: [],
    courseNotes: [],
  };

  if (data.collectionName === 'videos') docData.videoUrl = secureUrl;

  await addDoc(collection(db, data.collectionName), docData);

  return secureUrl;
}
