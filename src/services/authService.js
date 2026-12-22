
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';

import { auth, googleProvider } from './firebase';

// Listen for authentication changes.
export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

// Sign in using Google.
export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

// Sign out the current user.
export async function signOutUser() {
  return signOut(auth);
}
