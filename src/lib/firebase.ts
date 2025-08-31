// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBzm-_7FmmIpjICImEUH5MemodDRnF0L5M",
  authDomain: "tablemaster-y2ol1.firebaseapp.com",
  projectId: "tablemaster-y2ol1",
  storageBucket: "tablemaster-y2ol1.appspot.com",
  messagingSenderId: "538185639356",
  appId: "1:538185639356:web:15cafc5260d35d1ea3f7b9"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };
