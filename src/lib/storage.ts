'use client';

import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  FirebaseStorage 
} from 'firebase/storage';
import { supabase } from './supabase';

/**
 * Uploads a file to Firebase Storage.
 * @deprecated Switching to uploadFileToSupabase as per user request.
 */
export async function uploadFile(
  storage: FirebaseStorage,
  path: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  const storageRef = ref(storage, path);
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      (error) => {
        console.error('Firebase Storage Error:', error);
        reject(error);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      }
    );
  });
}

/**
 * Uploads a file to Supabase Storage.
 * @param bucket - The Supabase bucket name (e.g., 'materials', 'avatars', 'videos')
 * @param path - Destination path inside the bucket
 * @param file - The file to upload
 */
export async function uploadFileToSupabase(
  bucket: string,
  path: string,
  file: File
): Promise<string> {
  // Ensure the bucket name is valid and normalized
  const cleanPath = path.replace(/^\/+/, '');

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(cleanPath, file, {
      cacheControl: '3600',
      upsert: true
    });

  if (error) {
    console.error(`Supabase Upload Error [${bucket}]:`, error.message);
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return publicUrl;
}
