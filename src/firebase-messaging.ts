// firebase-messaging.ts
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
    apiKey: "AIzaSyD_rshvbucHnIRbvxUckVjRYSsEC8t2Wwo",
    authDomain: "retailer-woopsa.firebaseapp.com",
    projectId: "retailer-woopsa",
    storageBucket: "retailer-woopsa.firebasestorage.app",
    messagingSenderId: "533776914587",
    appId: "1:533776914587:web:374b37857532658864ce3e",
    measurementId: "G-JFYK43WHZJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// 👇 Request notification permission
export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    const permission = await Notification.requestPermission();
    // console.log('Notification permission:', permission);  
    return permission === 'granted';
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return false;
  }
};

// 👇 Check if notification permission is granted
export const isNotificationPermissionGranted = (): boolean => {
  return Notification.permission === 'granted';
};

// 👇 Request permission and get token
export const getFcmToken = async (): Promise<string | null> => {
  try {
    // First check if we have permission
    if (!isNotificationPermissionGranted()) {
      // console.log('Requesting notification permission...'); 
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        console.warn('Notification permission denied');
        return null;
      }
    }

    // Check if service worker is registered
    if (!('serviceWorker' in navigator)) {
      console.error('Service Worker not supported');
      return null;
    }

    const currentToken = await getToken(messaging, {
      // Get this from Firebase Console > Project Settings > Cloud Messaging > Web Push certificates
      vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY || "YOUR_VAPID_KEY_HERE",
    });

    if (currentToken) {
      // console.log('FCM Token:', currentToken);
      return currentToken;
    } else {
      console.warn('No registration token available');
      return null;
    }
  } catch (err) {
    console.error('An error occurred while retrieving token. ', err);
    return null;
  }
};

// 👇 Receive foreground messages
export const onMessageListener = (callback: (payload: any) => void) => {
  return onMessage(messaging, (payload) => {
    // console.log('Message received. ', payload);
    callback(payload);
  });
};

// 👇 Initialize FCM (call this when app starts)
export const initializeFCM = async (): Promise<string | null> => {
  try {
    // console.log('Initializing FCM...');
    const token = await getFcmToken();
    
    if (token) {
      // Store token in localStorage for later use
      localStorage.setItem('pushNotificationDeviceId', token);
      // console.log('FCM initialized successfully');
    } else {
      console.warn('FCM initialization failed - no token received');
    }
    
    return token;
  } catch (error) {
    console.error('Error initializing FCM:', error);
    return null;
  }
};
