
'use client';

import { getAuth } from 'firebase/auth';
import { collection, addDoc, getFirestore, serverTimestamp } from 'firebase/firestore';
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
 * Uploads a file to Cloudinary and automatically saves the metadata to Firestore.
 * This is the primary durable record engine for Viswam Academy.
 * Note: Sessions now use direct YouTube links via the Admin UI, but this remains for fallback.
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
    batchId?: string;
  }
): Promise<string> {
  const auth = getAuth();
  const db = getFirestore();
  
  if (!auth.currentUser) {
    throw new Error("Authentication Required: Access denied.");
  }

  // 1. Upload binary to Cloudinary durable gallery
  const secureUrl = await uploadFileToCloudinary(file, data.collectionName);

  // 2. Prepare Metadata for Permanent Firestore Anchor
  const timestamp = new Date().toISOString();
  let docData: any = {
    title: data.title,
    description: data.description || '',
    createdAt: timestamp,
    uploadedBy: auth.currentUser.uid,
    serverTimestamp: serverTimestamp()
  };

  if (data.collectionName === 'studyMaterials') {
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
  } else if (data.collectionName === 'courses') {
    docData = {
      ...docData,
      thumbnailUrl: secureUrl,
      targetExam: data.category as any,
      teacherName: data.teacherName || auth.currentUser.displayName || 'Admin',
      price: '₹2,500',
      popularityScore: 0,
      courseVideos: [],
      courseNotes: []
    };
  } else if (data.collectionName === 'exams') {
    docData = {
      ...docData,
      pdfData: secureUrl,
      answerKeyPdf: secureUrl, // Placeholder if same file
      durationMinutes: 60,
      totalMarks: 100,
      status: 'published'
    };
  }

  // 3. Commit Durable Record to Firestore (Never disappears)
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
