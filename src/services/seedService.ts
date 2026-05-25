
'use client';

import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  Firestore, 
  getDocs, 
  query, 
  limit 
} from 'firebase/firestore';

/**
 * Seeding service to populate the academy with elite physics curriculum tracks
 * and masterclasses for a "ready-to-use" experience.
 */
export async function seedPlatformData(db: Firestore) {
  const coursesRef = collection(db, 'courses');
  const sessionsRef = collection(db, 'sessions');

  // 1. Check if already seeded to prevent duplicates
  const snap = await getDocs(query(coursesRef, limit(1)));
  if (!snap.empty) return;

  const sampleCourses = [
    {
      title: "Advanced Mechanics JEE",
      description: "Master classical mechanics from Newton's laws to Fluid Dynamics. Optimized for JEE Advanced.",
      thumbnail: "https://picsum.photos/seed/physics1/600/400",
      teacher: "Dr. Viswam",
      price: "₹3500",
      genre: "JEE-ADV",
      courseName: "Advanced Mechanics JEE",
      totalVideos: 12,
      isPublished: true
    },
    {
      title: "Modern Physics NEET",
      description: "A comprehensive track covering Atoms, Nuclei, and Dual Nature of Matter for medical aspirants.",
      thumbnail: "https://picsum.photos/seed/physics2/600/400",
      teacher: "Prof. Sharma",
      price: "₹2800",
      genre: "NEET",
      courseName: "Modern Physics NEET",
      totalVideos: 8,
      isPublished: true
    },
    {
      title: "Electrostatics Hub",
      description: "Foundational mastery of electric fields, potential, and capacitance. Class 12 core track.",
      thumbnail: "https://picsum.photos/seed/physics3/600/400",
      teacher: "Dr. Viswam",
      price: "₹2200",
      genre: "Class 12",
      courseName: "Electrostatics Hub",
      totalVideos: 15,
      isPublished: true
    }
  ];

  const sampleSessions = [
    {
      title: "Wave Optics Masterclass",
      description: "Understanding Huygens principle and Interference patterns with high-fidelity visual aids.",
      type: "youtube",
      videoUrl: "https://www.youtube.com/watch?v=UV3RGHU80_0",
      thumbnail: "https://img.youtube.com/vi/UV3RGHU80_0/maxresdefault.jpg",
      courseId: "general",
      instructorName: "Dr. Viswam",
      category: "Masterclass",
      status: "recorded",
      viewCount: 1200
    },
    {
      title: "Rotational Motion Concepts",
      description: "Solving complex torque and angular momentum problems using the rigid body approach.",
      type: "youtube",
      videoUrl: "https://www.youtube.com/watch?v=W9fE0Y-zPto",
      thumbnail: "https://img.youtube.com/vi/W9fE0Y-zPto/maxresdefault.jpg",
      courseId: "general",
      instructorName: "Prof. Sharma",
      category: "Masterclass",
      status: "recorded",
      viewCount: 850
    }
  ];

  // Atomic writes
  const promises = [
    ...sampleCourses.map(c => addDoc(coursesRef, { ...c, createdAt: serverTimestamp() })),
    ...sampleSessions.map(s => addDoc(sessionsRef, { ...s, createdAt: serverTimestamp() }))
  ];

  await Promise.all(promises);
}
