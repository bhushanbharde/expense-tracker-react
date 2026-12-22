
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCzxwk73eKu5sbiEVd6E281i4yiFGp2rv8',
  authDomain: 'expense-tracker-63a3b.firebaseapp.com',
  projectId: 'expense-tracker-63a3b',
  storageBucket: 'expense-tracker-63a3b.firebasestorage.app',
  messagingSenderId: '667981113722',
  appId: '1:667981113722:web:6b86f59d02ece89f448ec3'
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
