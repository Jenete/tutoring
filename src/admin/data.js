import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider, connectAuthEmulator, getAuth, onAuthStateChanged, signInWithPopup, signOut,
} from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getFirestore, onSnapshot,
  orderBy, query, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { activeConfig, useEmulator } from '../config/firebase.js';

const app = initializeApp(activeConfig);
const auth = getAuth(app);
const db = getFirestore(app);
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

export const watchUser = (callback) => onAuthStateChanged(auth, callback);
export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());
export const leave = () => signOut(auth);
export const isAdmin = async (uid) => (await getDoc(doc(db, 'admins', uid))).exists();

export const watchRegistrations = (onData, onError) =>
  onSnapshot(
    query(collection(db, 'registrations'), orderBy('createdAt', 'desc')),
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
export const setStatus = (id, status) =>
  updateDoc(doc(db, 'registrations', id), { status, statusChangedAt: serverTimestamp() });
export const removeRegistration = (id) => deleteDoc(doc(db, 'registrations', id));
