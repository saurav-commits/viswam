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
 * Seeding service strictly following the user's requested schema structure.
 * Automatically initializes collections in the Firebase Console upon first run.
 */
export async function seedPlatformData(db: Firestore) {
  // 1. Check if already seeded
  const coursesRef = collection(db, 'courses');
  const snap = await getDocs(query(coursesRef, limit(1)));
  if (!snap.empty) return;

  // Forge Course (Schema: title, description, thumbnail, price, teacher, createdAt)
  const courseDoc = await addDoc(collection(db, 'courses'), {
    title: "Quantum Physics Mastery",
    description: "Advanced mechanics for NEET/JEE aspirants.",
    thumbnail: "https://picsum.photos/seed/physics1/600/400",
    price: "₹2500",
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp(),
    targetCountry: "Global",
    genre: "Physics"
  });

  // Forge Chapter (Schema: courseId, title, order)
  const chapterDoc = await addDoc(collection(db, 'chapters'), {
    courseId: courseDoc.id,
    title: "Wave-Particle Duality",
    order: 1
  });

  // Forge Video (Schema: courseId, chapterId, title, videoUrl, duration, notesPdf, isFreePreview)
  await addDoc(collection(db, 'videos'), {
    courseId: courseDoc.id,
    chapterId: chapterDoc.id,
    title: "Intro to Photons",
    videoUrl: "https://www.youtube.com/watch?v=UV3RGHU80_0",
    duration: "45:00",
    notesPdf: "https://example.com/notes.pdf",
    isFreePreview: true,
    createdAt: serverTimestamp()
  });

  // Forge Test (Schema: courseId, questions, answers, totalMarks)
  await addDoc(collection(db, 'tests'), {
    courseId: courseDoc.id,
    questions: ["What is h?"],
    answers: ["Planck's constant"],
    totalMarks: 100
  });

  // Forge Live Class (Schema: title, youtubeLiveUrl, startTime, teacher)
  await addDoc(collection(db, 'liveClasses'), {
    title: "Live Doubt Clearing: Mechanics",
    youtubeLiveUrl: "https://youtube.com/live/example",
    startTime: new Date(Date.now() + 86400000).toISOString(),
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp()
  });

  // Forge Announcement (Schema: title, message, createdAt)
  await addDoc(collection(db, 'announcements'), {
    title: "New Batch Starting",
    message: "Registration for the 2025 elite batch is now open.",
    createdAt: serverTimestamp()
  });

  // Forge Admin Node (Schema: name, role, email)
  await addDoc(collection(db, 'admins'), {
    name: "Master Admin",
    role: "superadmin",
    email: "emr09147@gmail.com"
  });

  // Forge Student Node (Schema: fullName, class, phone, enrolledCourses)
  await addDoc(collection(db, 'students'), {
    fullName: "Academic Student",
    class: "12th Standard",
    phone: "+91 9876543210",
    enrolledCourses: [courseDoc.id]
  });

  console.log("Database Hub Initialized with Custom Schema.");
}
