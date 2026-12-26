// The "lite" database client is small, only writes, and never queues offline:
// a parent is told "received" only after the server has accepted the record.
import { initializeApp } from 'firebase/app';
import {
  collection, connectFirestoreEmulator, doc, getFirestore, serverTimestamp, setDoc,
} from 'firebase/firestore/lite';
import { activeConfig, useEmulator } from '../config/firebase.js';

const db = getFirestore(initializeApp(activeConfig));
if (useEmulator) connectFirestoreEmulator(db, '127.0.0.1', 8080);

export function saveRegistration(record, timeoutMs = 20000) {
  const write = setDoc(doc(collection(db, 'registrations')), {
    ...record,
    createdAt: serverTimestamp(),
    consentAt: serverTimestamp(),
  });
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
  });
  return Promise.race([write, timeout]).finally(() => clearTimeout(timer));
}
