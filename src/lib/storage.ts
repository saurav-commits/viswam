'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, getFirestore } from 'firebase/firestore';

/**
 * Uploads a file to Cloudinary using the provided endpoint and preset.
 * Then saves the metadata to Firebase Firestore.
 */
export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: {
    title: string;
    description: string;
    category: string;
    collectionName: 'notes' | 'videos' | 'courses' | 'exams';
    type: 'pdf' | 'video' | 'image' | 'file';
  }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) {
    throw new Error("Authentication Required: You must be signed in to upload assets.");
  }

  // 1. Cloudinary Upload
  const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dzyac5a7m/auto/upload";
  const UPLOAD_PRESET = "student_uploads";

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', `viswam/${data.collectionName}`);

  const response = await fetch(CLOUDINARY_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Cloudinary transmission failed.");
  }

  const cloudinaryData = await response.json();
  const secureUrl = cloudinaryData.secure_url;

  // 2. Firestore Persistence
  const docData = {
    title: data.title,
    description: data.description,
    category: data.category,
    fileUrl: secureUrl,
    type: data.type,
    uploadedAt: serverTimestamp(),
    uploadedBy: auth.currentUser.uid,
    authorEmail: auth.currentUser.email,
    fileSize: file.size,
    format: cloudinaryData.format,
    duration: cloudinaryData.duration || null,
  };

  await addDoc(collection(db, data.collectionName), docData);

  return secureUrl;
}
