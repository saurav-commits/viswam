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
 * Each document created here forces the collection to appear in the Console.
 */
export async function seedPlatformData(db: Firestore) {
  // 1. Check if already seeded to prevent duplicate hubs
  const coursesRef = collection(db, 'courses');
  const snap = await getDocs(query(coursesRef, limit(1)));
  if (!snap.empty) {
    console.log("Database Axis already active. Skipping initialization.");
    return;
  }

  // FORGE CORE COLLECTIONS
  
  // 1. admins (adminId, name, role, email)
  await addDoc(collection(db, 'admins'), {
    name: "Master Admin",
    role: "superadmin",
    email: "emr09147@gmail.com"
  });

  // 2. students (studentId, fullName, class, phone, enrolledCourses)
  await addDoc(collection(db, 'students'), {
    fullName: "Sample Student",
    class: "12th Standard",
    phone: "+91 0000000000",
    enrolledCourses: []
  });

  // 3. courses (courseId, title, description, thumbnail, price, teacher, createdAt)
  const courseDoc = await addDoc(collection(db, 'courses'), {
    title: "Quantum Physics Mastery",
    description: "Advanced mechanics for elite aspirants.",
    thumbnail: "https://picsum.photos/seed/physics1/600/400",
    price: "₹2500",
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp(),
    targetCountry: "Global",
    genre: "Physics",
    courseName: "Quantum Physics Mastery", // UI compatibility
    totalVideos: 1
  });

  // 4. chapters (chapterId, courseId, title, order)
  const chapterDoc = await addDoc(collection(db, 'chapters'), {
    courseId: courseDoc.id,
    title: "Wave-Particle Duality",
    order: 1
  });

  // 5. videos (videoId, courseId, chapterId, title, videoUrl, duration, notesPdf, isFreePreview)
  await addDoc(collection(db, 'videos'), {
    courseId: courseDoc.id,
    chapterId: chapterDoc.id,
    title: "Intro to Photons",
    videoUrl: "https://www.youtube.com/watch?v=UV3RGHU80_0",
    duration: "45:00",
    notesPdf: "",
    isFreePreview: true,
    createdAt: serverTimestamp()
  });

  // 6. tests (testId, courseId, questions, answers, totalMarks)
  await addDoc(collection(db, 'tests'), {
    courseId: courseDoc.id,
    title: "Unit 1 Mock Test",
    questions: ["Fundamental unit of Charge?"],
    answers: ["Coulomb"],
    totalMarks: 100,
    date: new Date().toISOString()
  });

  // 7. liveClasses (liveId, title, youtubeLiveUrl, startTime, teacher)
  await addDoc(collection(db, 'liveClasses'), {
    title: "Live Concept Clearing",
    youtubeLiveUrl: "https://youtube.com/live/example",
    startTime: new Date(Date.now() + 86400000).toISOString(),
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp()
  });

  // 8. announcements (announcementId, title, message, createdAt)
  await addDoc(collection(db, 'announcements'), {
    title: "Academy Hub Active",
    message: "The Viswam Physics Durable Cloud Axis is now live.",
    createdAt: serverTimestamp()
  });

  // 9. sessions (Used for Dashboard Library Feed)
  await addDoc(collection(db, 'sessions'), {
    title: "Welcome Masterclass",
    description: "Introductory session for new students.",
    thumbnail: "https://picsum.photos/seed/physics/600/400",
    videoUrl: "https://www.youtube.com/watch?v=UV3RGHU80_0",
    instructorName: "Dr. Viswam",
    targetCountry: "Global",
    status: "recorded",
    createdAt: serverTimestamp(),
    viewCount: 0,
    type: "youtube"
  });

  console.log("Database Hub Initialized with exact user schema and dashboard sync.");
}
