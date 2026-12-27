import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider, connectAuthEmulator, getAuth, onAuthStateChanged, signInWithPopup, signOut,
} from 'firebase/auth';
import {
  collection, connectFirestoreEmulator, doc, getDoc, getFirestore, onSnapshot, serverTimestamp, writeBatch,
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

// Everything the admin screens use. Calls onData only once every list has arrived.
const LISTS = ['registrations', 'learners', 'invoices', 'payments', 'attendance', 'checkins'];
export function watchAll(onData, onError) {
  const state = {};
  const got = (name, value) => {
    state[name] = value;
    if (Object.keys(state).length === LISTS.length + 1) onData({ ...state });
  };
  const stops = LISTS.map((name) => onSnapshot(collection(db, name),
    (snap) => got(name, snap.docs.map((d) => ({ ...d.data(), id: d.id }))), onError));
  stops.push(onSnapshot(doc(db, 'settings', 'payTo'), (d) => got('settings', d.data() ?? null), onError));
  return () => stops.forEach((stop) => stop());
}

export const newId = () => doc(collection(db, 'shared')).id; // 20 random characters

// Times that the database server fills in, so they can be trusted later.
const STAMPS = {
  'set payments': 'createdAt', 'update payments': 'cancelledAt', 'set checkins': 'createdAt', 'update registrations': 'statusChangedAt',
};

// Saves a list of operations together: all of them, or none.
export function save(operations) {
  if (!navigator.onLine) return Promise.reject(new Error('No internet, so this was not saved. Try again when you are online.'));
  const batch = writeBatch(db);
  for (const [action, name, id, data] of operations) {
    const ref = doc(db, name, id);
    const stamp = STAMPS[`${action} ${name}`];
    if (action === 'delete') batch.delete(ref);
    else batch[action](ref, stamp ? { ...data, [stamp]: serverTimestamp() } : data);
  }
  return batch.commit();
}
