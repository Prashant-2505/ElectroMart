import { getApp, getApps, initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyC_LYjXhS99b_D4rU3DjSXXsVNWsvEHzrM',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'electromart-c0c39.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'electromart-c0c39',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'electromart-c0c39.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '484649422581',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:484649422581:web:993d67fbea4280b7d27fbc',
};

export function getFirebaseApp() {
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseStorage() {
  const app = getFirebaseApp();
  const bucket = firebaseConfig.storageBucket
    ? `gs://${firebaseConfig.storageBucket}`
    : undefined;
  return getStorage(app, bucket);
}
