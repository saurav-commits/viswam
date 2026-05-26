
'use client';

import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  doc, 
  increment 
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { uploadToFirebaseStorage } from '@/lib/storage';

/**
 * @fileOverview Unified Forge Service for Viswam Physics Academy.
 * Handles Storage -> Firestore anchoring in single atomic-like operations.
 */

export const FirebaseForge = {
  /**
   * Forges a new Curriculum Track.
   */
  async forgeCourse(data: {
    title: string;
    description: string;
    thumbnailFile: File;
    teacher: string;
    price: string;
    genre: string;
    targetCountry: string;
  }, onProgress?: (p: number) => void) {
    // 1. Upload Asset to Storage
    const path = `courses/thumbnails/${Date.now()}_${data.thumbnailFile.name}`;
    const thumbnailUrl = await uploadToFirebaseStorage(data.thumbnailFile, path, onProgress);

    // 2. Anchor Metadata to Firestore
    const docRef = await addDoc(collection(db, 'courses'), {
      title: data.title,
      description: data.description,
      thumbnail: thumbnailUrl,
      teacher: data.teacher,
      price: data.price.startsWith('₹') ? data.price : `₹${data.price}`,
      genre: data.genre,
      targetCountry: data.targetCountry,
      createdAt: serverTimestamp(),
      totalVideos: 0,
      isPublished: true,
      // Compatibility fields
      courseName: data.title
    });

    return { success: true, id: docRef.id };
  },

  /**
   * Forges a new Academic Session (Masterclass).
   */
  async forgeSession(data: {
    title: string;
    description: string;
    thumbnailFile?: File | null;
    youtubeUrl?: string;
    meetingLink?: string;
    instructorName: string;
    targetCountry: string;
    status: string;
  }, onProgress?: (p: number) => void) {
    let thumbnailUrl = "";
    
    // 1. Handle Thumbnail (Storage or YouTube Auto)
    if (data.thumbnailFile) {
      const path = `sessions/thumbnails/${Date.now()}_${data.thumbnailFile.name}`;
      thumbnailUrl = await uploadToFirebaseStorage(data.thumbnailFile, path, onProgress);
    } else if (data.youtubeUrl) {
      const videoId = data.youtubeUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=))([^"&?\/\s]{11})/)?.[1];
      thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }

    // 2. Anchor to Firestore
    const docRef = await addDoc(collection(db, 'sessions'), {
      title: data.title,
      description: data.description,
      thumbnail: thumbnailUrl,
      videoUrl: data.youtubeUrl || data.meetingLink || "",
      type: data.meetingLink ? "meeting" : "youtube",
      instructorName: data.instructorName,
      targetCountry: data.targetCountry,
      status: data.status,
      createdAt: serverTimestamp(),
      viewCount: 0,
      category: data.meetingLink ? "Live Stream" : "Masterclass",
      courseId: "general"
    });

    return { success: true, id: docRef.id };
  }
};
