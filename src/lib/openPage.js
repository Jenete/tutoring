import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from 'firebase/firestore/lite';
import { activeConfig, useEmulator } from '../config/firebase.js';

const db = getFirestore(initializeApp(activeConfig));
if (useEmulator) connectFirestoreEmulator(db, '127.0.0.1', 8080);

// Returns the parent's page, or null if the link is not valid.
export async function openPage(id) {
  if (!/^[A-Za-z0-9]{20}$/.test(id)) return null;
  const snap = await getDoc(doc(db, 'shared', id));
  return snap.exists() ? snap.data() : null;
}
