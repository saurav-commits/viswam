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
 * Seeding service strictly following the User-Specified Schema.
 * Populates 'admins', 'students', 'courses', 'chapters', 'videos', 'tests', 'liveClasses', 'announcements'.
 */
export async function seedPlatformData(db: Firestore) {
  // 1. Check if already seeded to prevent duplicates
  const coursesRef = collection(db, 'courses');
  const snap = await getDocs(query(coursesRef, limit(1)));
  if (!snap.empty) return;

  // Forge Sample Course
  const courseDoc = await addDoc(collection(db, 'courses'), {
    title: "Elite Mechanics NEET/JEE",
    description: "High-fidelity physics module for competitive excellence.",
    thumbnail: "https://picsum.photos/seed/physics1/600/400",
    price: "₹3500",
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp(),
    targetCountry: "India",
    genre: "JEE-ADV"
  });

  // Forge Sample Chapter
  const chapterDoc = await addDoc(collection(db, 'chapters'), {
    courseId: courseDoc.id,
    title: "Kinematics & Dynamics",
    order: 1
  });

  // Forge Sample Video
  await addDoc(collection(db, 'videos'), {
    courseId: courseDoc.id,
    chapterId: chapterDoc.id,
    title: "Projectile Motion Analysis",
    videoUrl: "https://www.youtube.com/watch?v=UV3RGHU80_0",
    duration: "45:00",
    notesPdf: "https://example.com/notes.pdf",
    isFreePreview: true,
    createdAt: serverTimestamp()
  });

  // Forge Sample Test
  await addDoc(collection(db, 'tests'), {
    courseId: courseDoc.id,
    questions: [
      { text: "Define Torque in a rigid body system.", type: "short_answer" }
    ],
    answers: ["Torque is the rotational equivalent of linear force."],
    totalMarks: 100
  });

  // Forge Sample Live Class
  await addDoc(collection(db, 'liveClasses'), {
    title: "Quantum Electrodynamics Live",
    youtubeLiveUrl: "https://youtube.com/live/example",
    startTime: new Date(Date.now() + 86400000).toISOString(),
    teacher: "Dr. Viswam",
    createdAt: serverTimestamp()
  });

  // Forge Sample Announcement
  await addDoc(collection(db, 'announcements'), {
    title: "New Module Published",
    message: "Advanced Thermodynamics is now live in the course hub.",
    createdAt: serverTimestamp()
  });

  // Forge Sample Admin Node
  await addDoc(collection(db, 'admins'), {
    name: "Viswam Admin",
    role: "superadmin",
    email: "emr09147@gmail.com"
  });

  // Forge Sample Student Node
  await addDoc(collection(db, 'students'), {
    fullName: "Sample Student",
    class: "12th Science",
    phone: "+91 99999-99999",
    enrolledCourses: [courseDoc.id]
  });

  console.log("Database Hub Initialized with User-Specified Schema.");
}
