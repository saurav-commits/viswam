// This file is a placeholder to represent the Cloudinary integration logic.
// The actual logic is moved to src/lib/storage.ts for project consistency.
export const CLOUDINARY_CONFIG = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
};
