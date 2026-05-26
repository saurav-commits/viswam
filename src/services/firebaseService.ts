'use client';

import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc,
  Firestore
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { uploadToFirebaseStorage } from '@/lib/storage';

/**
 * @fileOverview Unified Forge Service strictly aligned with the user's schema.
 * Anchors academic nodes to: admins, students, courses, chapters, videos, tests, liveClasses, announcements.
 */

export const FirebaseForge = {
  /**
   * Forges a new Course Track.
   * Schema: title, description, thumbnail, price, teacher, createdAt
   */
  async forgeCourse(data: {
    title: string;
    description: string;
    thumbnailFile: File;
    teacher: string;
    price: string;
    genre?: string;
    targetCountry?: string;
  }, onProgress?: (p: number) => void) {
    const path = `course_thumbnails/${Date.now()}_${data.thumbnailFile.name}`;
    const thumbnailUrl = await uploadToFirebaseStorage(data.thumbnailFile, path, onProgress);

    const docRef = await addDoc(collection(db, 'courses'), {
      title: data.title,
      description: data.description,
      thumbnail: thumbnailUrl,
      price: data.price.startsWith('₹') ? data.price : `₹${data.price}`,
      teacher: data.teacher,
      createdAt: serverTimestamp(),
      // Meta for UI regional filtering
      targetCountry: data.targetCountry || "Global",
      genre: data.genre || "Physics"
    });

    return { success: true, id: docRef.id };
  },

  /**
   * Forges a new Video node.
   * Schema: courseId, chapterId, title, videoUrl, duration, notesPdf, isFreePreview
   */
  async forgeVideo(data: {
    courseId: string;
    chapterId: string;
    title: string;
    videoUrl: string;
    duration: string;
    notesPdf?: string;
    isFreePreview: boolean;
  }) {
    const docRef = await addDoc(collection(db, 'videos'), {
      courseId: data.courseId,
      chapterId: data.chapterId,
      title: data.title,
      videoUrl: data.videoUrl,
      duration: data.duration,
      notesPdf: data.notesPdf || "",
      isFreePreview: data.isFreePreview,
      createdAt: serverTimestamp()
    });

    return { success: true, id: docRef.id };
  },

  /**
   * Forges a Live Class node.
   * Schema: title, youtubeLiveUrl, startTime, teacher
   */
  async forgeLiveClass(data: {
    title: string;
    youtubeLiveUrl: string;
    startTime: string;
    teacher: string;
  }) {
    const docRef = await addDoc(collection(db, 'liveClasses'), {
      title: data.title,
      youtubeLiveUrl: data.youtubeLiveUrl,
      startTime: data.startTime,
      teacher: data.teacher,
      createdAt: serverTimestamp()
    });

    return { success: true, id: docRef.id };
  },

  /**
   * Forges an Announcement.
   * Schema: title, message, createdAt
   */
  async forgeAnnouncement(data: { title: string; message: string }) {
    const docRef = await addDoc(collection(db, 'announcements'), {
      title: data.title,
      message: data.message,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  }
};
