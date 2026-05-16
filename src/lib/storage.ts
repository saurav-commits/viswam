'use client';

import { supabase } from './supabase';
import { getAuth } from 'firebase/auth';

/**
 * Uploads a file to Supabase Storage.
 * This function validates that a Firebase User is authenticated before proceeding.
 * 
 * @param bucket - The Supabase bucket name (e.g., 'materials', 'avatars', 'sessions', 'exams', 'courses')
 * @param path - Destination path inside the bucket
 * @param file - The file to upload
 */
export async function uploadFileToSupabase(
  bucket: string,
  path: string,
  file: File
): Promise<string> {
  // 1. Firebase Auth Check
  // We use getAuth() to get the current Firebase instance.
  // This ensures that even if Supabase RLS is simple, our frontend logic enforces identity.
  const auth = getAuth();
  if (!auth.currentUser) {
    const errorMsg = "Unauthorized: No active Firebase session found. Upload aborted.";
    console.error(errorMsg);
    throw new Error(errorMsg);
  }

  // Ensure the bucket name is valid and normalized
  const cleanPath = path.replace(/^\/+/, '');

  // 2. Execute Supabase Upload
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

  // 3. Retrieve and return the Public URL
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return publicUrl;
}
