
import {
  collection,
  getDocs,
  orderBy,
  query
} from "firebase/firestore";

import { db } from "@/firebase";

/**
 * FETCH ALL SESSIONS
 * Strictly implements one-time Firestore fetching for academic sessions.
 * Sorted by creation date (descending).
 */
export const fetchSessions = async () => {
  try {
    const q = query(
      collection(db, "sessions"),
      orderBy("createdAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const sessions = [];
    
    querySnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log(`Fetched ${sessions.length} sessions from hub.`);
    return sessions;
  } catch (error) {
    console.error("Fetch Sessions Error:", error);
    return [];
  }
};
