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
 * Using correct collection names from backend.json: studyMaterials, sessions, courses, exams.
 */
export async function uploadToCloudinaryAndFirestore(
  file: File,
  data: {
    title: string;
    description: string;
    category: string;
    collectionName: 'studyMaterials' | 'sessions' | 'courses' | 'exams';
    type: 'pdf' | 'video' | 'image' | 'file';
    teacherName?: string;
    courseId?: string;
  }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) {
    throw new Error("Authentication Required: You must be signed in to upload assets.");
  }

  // 1. Upload to Cloudinary
  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);

  // 2. Persist metadata to Firestore with durable records
  const docData: any = {
    title: data.title,
    description: data.description,
    category: data.category,
    thumbnailUrl: data.type === 'image' ? secureUrl : '', 
    fileUrl: secureUrl,
    type: data.type,
    uploadedAt: serverTimestamp(),
    createdAt: new Date().toISOString(),
    uploadedBy: auth.currentUser.uid,
    teacherName: data.teacherName || 'Viswam Faculty',
    courseId: data.courseId || '',
  };

  // Specific field mappings for backend.json schema compatibility
  if (data.collectionName === 'sessions') {
    docData.videoUrl = secureUrl;
    docData.status = 'recorded';
    docData.tutor = docData.teacherName;
    docData.startTime = new Date().toISOString();
    docData.duration = 0;
  }

  if (data.collectionName === 'studyMaterials') {
    docData.subject = data.category;
  }

  const docRef = await addDoc(collection(db, data.collectionName), docData);
  console.log(`Durable record saved to ${data.collectionName} with ID: ${docRef.id}`);

  return secureUrl;
}
