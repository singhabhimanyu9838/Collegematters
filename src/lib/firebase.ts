import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { connectFunctionsEmulator, getFunctions } from "firebase/functions";
const app = initializeApp({
  apiKey: import.meta.env["VITE_FIREBASE_API_KEY"],
  authDomain: "college-matters.firebaseapp.com",
  projectId: "college-matters",
  storageBucket: "college-matters.firebasestorage.app",
  messagingSenderId: "49198568572",
  appId: "1:49198568572:web:70b8a77b04f7bb7291e5f9",
  measurementId: "G-0LCBPT48BM",
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
if (import.meta.env.DEV && import.meta.env.MODE === "localfunctions") {
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}
if (import.meta.env.PROD)
  import("firebase/analytics")
    .then(async ({ getAnalytics, isSupported }) => {
      if (await isSupported()) getAnalytics(app);
    })
    .catch(console.warn);
