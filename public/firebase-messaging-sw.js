
// Scripts for firebase-app and firebase-messaging
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Standard Firebase Config for Viswam Physics
const firebaseConfig = {
  apiKey: "AIzaSyAW3xmD7mluNjlVjHF2ffbPO_79UnGsLTo",
  authDomain: "viswam-physics-4786c.firebaseapp.com",
  databaseURL: "https://viswam-physics-4786c-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "viswam-physics-4786c",
  storageBucket: "viswam-physics-4786c.firebasestorage.app",
  messagingSenderId: "381323962538",
  appId: "1:381323962538:web:a8ec5a3932aecc5059c8d3",
  measurementId: "G-WE6SFMPCKS"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Background message received: ', payload);
  
  const notificationTitle = payload.notification.title || 'Viswam Academy Alert';
  const notificationOptions = {
    body: payload.notification.body || 'New intelligence node available.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
