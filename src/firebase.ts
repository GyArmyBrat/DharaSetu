import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Raw config from the provisioned Firebase project
const firebaseConfig = {
  apiKey: "AIzaSyDn3xNkiFio5me87FkzF0ngpqHOEghOgOc",
  authDomain: "upbeat-falcon-0lcgc.firebaseapp.com",
  projectId: "upbeat-falcon-0lcgc",
  storageBucket: "upbeat-falcon-0lcgc.firebasestorage.app",
  messagingSenderId: "985355544092",
  appId: "1:985355544092:web:7885502be8e496f98661d9"
};

// Custom Database ID provisioned
const customDatabaseId = "ai-studio-dharasetu-e790929a-d6bb-454e-8174-fd7b97188a8c";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, customDatabaseId);
const googleProvider = new GoogleAuthProvider();

export { app, auth, db, googleProvider };
