
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from 'firebase/auth';

import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  runTransaction,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';

import { auth, db } from './firebase';

export const syncSdk = {
  auth,
  db,

  // Authentication
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,

  // Firestore
  collection,
  doc,
  onSnapshot,
  query,
  where,
  runTransaction,
  serverTimestamp,
  Timestamp
};
