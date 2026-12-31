import "server-only";
import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize only when a request needs Firestore. A missing secret must not
// prevent the static parts of the public portfolio from building.
export function getDb() {
  if (getApps().length) return getFirestore(getApp());
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY)
    throw new Error("Firebase configuration unavailable.");
  const app = initializeApp({
    credential: cert({ projectId: FIREBASE_PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n") }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
  return getFirestore(app);
}
