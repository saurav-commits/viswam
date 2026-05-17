'use client';

import { getAuth } from 'firebase/auth';

/**
 * Uploads a file to Cloudinary with Firebase Auth gatekeeping.
 */
export async function uploadFileToCloudinary(
  file: File,
  folder: string = 'viswam'
): Promise<string> {
  const auth = getAuth();
  if (!auth.currentUser) {
    throw new Error("Authentication Required: You must be signed in to upload files.");
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo';
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!uploadPreset) {
    throw new Error("Cloudinary configuration missing. Please check NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.");
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', `viswam/${folder}/${auth.currentUser.uid}`);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || "Cloudinary upload failed.");
  }

  const data = await response.json();
  return data.secure_url;
}
