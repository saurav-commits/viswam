'use client';

import { supabase } from './supabase';
import { getAuth } from 'firebase/auth';

/**
 * Uploads a file to Supabase Storage with Firebase Auth gatekeeping.
 * 
 * @param bucket - The destination bucket ('exams', 'courses', 'materials', 'sessions', 'avatars')
 * @param file - The file object from the input
 * @param customFileName - Optional custom name, otherwise uses timestamped original name
 * @returns The public URL of the uploaded asset
 */
export async function uploadFileToSupabase(
  bucket: string,
  file: File,
  customFileName?: string
): Promise<string> {
  // 1. Gatekeeping: Verify Firebase session exists
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication Required: You must be signed in to upload files.");
  }

  // 2. Path Generation: Organizes files by {firebase_uid}/{timestamp}_{name}
  const timestamp = Date.now();
  const safeName = (customFileName || file.name).replace(/[^a-zA-Z0-9.]/g, '_');
  const storagePath = `${user.uid}/${timestamp}_${safeName}`;

  // 3. Execution: Push to Supabase
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error(`[Supabase Error] ${bucket} upload failed:`, error.message);
    throw error;
  }

  // 4. Result: Generate the Public URL for database storage
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return publicUrl;
}
