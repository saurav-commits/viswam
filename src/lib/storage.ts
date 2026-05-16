'use client';

import { supabase } from './supabase';

/**
 * Uploads a file to Supabase Storage.
 * @param bucket - The Supabase bucket name (e.g., 'materials', 'avatars', 'sessions', 'exams', 'courses')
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