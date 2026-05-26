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
 * Every 'addDoc' automatically creates the collection if it doesn't exist and assigns a permanent ID.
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

    // addDoc forces collection 'courses' to be created if missing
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
   * Forges a Session node (Universal uploader for live/recorded)
   */
  async forgeSession(data: {
    title: string;
    description: string;
    thumbnailFile: File | null;
    youtubeUrl?: string;
    meetingLink?: string;
    instructorName: string;
    targetCountry: string;
    status: 'live' | 'recorded';
  }, onProgress?: (p: number) => void) {
    let thumbnailUrl = "https://picsum.photos/seed/physics/600/400";
    
    if (data.thumbnailFile) {
      const path = `session_thumbnails/${Date.now()}_${data.thumbnailFile.name}`;
      thumbnailUrl = await uploadToFirebaseStorage(data.thumbnailFile, path, onProgress);
    } else if (onProgress) {
      onProgress(50); // Simulate progress if no file
    }

    const docRef = await addDoc(collection(db, 'sessions'), {
      title: data.title,
      description: data.description,
      thumbnail: thumbnailUrl,
      videoUrl: data.youtubeUrl || data.meetingLink || "",
      instructorName: data.instructorName,
      targetCountry: data.targetCountry,
      status: data.status,
      createdAt: serverTimestamp(),
      viewCount: 0,
      type: data.meetingLink ? 'meeting' : 'youtube'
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
