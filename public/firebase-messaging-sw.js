// public/firebase-messaging-sw.js

// Import Firebase scripts (compat version)
importScripts('https://www.gstatic.com/firebasejs/9.6.10/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.6.10/firebase-messaging-compat.js');

// Hardcoded Firebase config
firebase.initializeApp({
  apiKey: "AIzaSyAxl3H3DT0DYcQq8CAyMks8RMOq4r2yQTQ",
  authDomain: "flow-v4.firebaseapp.com",
  projectId: "flow-v4",
  storageBucket: "flow-v4.firebasestorage.app",
  messagingSenderId: "466020342186",
  appId: "1:466020342186:web:6f719ae63d5817b359f3d3",
  databaseURL: "https://flow-v4-default-rtdb.asia-southeast1.firebasedatabase.app"
});

// Initialize Firebase Messaging
const messaging = firebase.messaging();

// Background notifications handler
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  const notificationTitle = payload.notification?.title || "New Message";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new notification.",
    icon: payload.notification?.image || "/icon-192x192.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});