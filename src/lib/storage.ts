
'use client';

import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL 
} from 'firebase/storage';
import { storage } from '@/firebase/config';

/**
 * Validates images for the academy.
 */
export function validateImage(file: File) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (!allowedTypes.includes(file.type)) throw new Error('Only JPG, PNG, and WebP images are allowed.');
  if (file.size > maxSize) throw new Error('Image size must be below 5MB.');
  return true;
}

/**
 * Validates PDFs for the academy.
 */
export function validatePDF(file: File) {
  if (file.type !== 'application/pdf') throw new Error('Only PDF documents are allowed.');
  if (file.size > 20 * 1024 * 1024) throw new Error('PDF size must be below 20MB.');
  return true;
}

/**
 * Uploads a file to Firebase Storage with progress tracking support.
 * @param file The file to upload.
 * @param path The storage path (folder/filename).
 * @param onProgress Callback for upload percentage.
 */
export async function uploadToFirebaseStorage(
  file: File, 
  path: string, 
  onProgress?: (progress: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      (error) => {
        console.error('Storage Upload Error:', error);
        reject(new Error(`Transmission failed: ${error.message}`));
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadUrl);
      }
    );
  });
}
