import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAxl3H3DT0DYcQq8CAyMks8RMOq4r2yQTQ",
  authDomain: "flow-v4.firebaseapp.com",
  projectId: "flow-v4",
  storageBucket: "flow-v4.firebasestorage.app",
  messagingSenderId: "466020342186",
  appId: "1:466020342186:web:6f719ae63d5817b359f3d3",
  databaseURL: "https://flow-v4-default-rtdb.asia-southeast1.firebasedatabase.app"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestFirebaseNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, { vapidKey: "8aDYuWyKPASg2QLRwk154lqgl_H2t3hs4e_wwBTKu6g" });
      console.log("FCM Token:", token);
      return token;
    } else {
      console.log("Notification permission denied");
    }
  } catch (error) {
    console.error(error);
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });

export default app;