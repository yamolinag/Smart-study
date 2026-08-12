// src/lib/firebase/config.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "studio-1047243962-8c7ee",
  "appId": "1:416474364065:web:b8a23c9c1289da257718e0",
  "storageBucket": "studio-1047243962-8c7ee.firebasestorage.app",
  "apiKey": "AIzaSyD3iYaHIoWNgMhSEv0tcUw9o16OFN2uuwE",
  "authDomain": "studio-1047243962-8c7ee.firebaseapp.com",
  "messagingSenderId": "416474364065"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
