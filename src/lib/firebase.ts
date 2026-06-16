import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBAW3sz7pXnENTMN1Icka2zRvqwf1kEBq4",
  authDomain: "webtrex-8a12c.firebaseapp.com",
  projectId: "webtrex-8a12c",
  storageBucket: "webtrex-8a12c.firebasestorage.app",
  messagingSenderId: "365242593804",
  appId: "1:365242593804:web:4cd6bd5fc27cec5048f429"
};

// Initialize Firebase (prevent re-initialization in dev mode)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
