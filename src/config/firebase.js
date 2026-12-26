// Paste the web app config from Firebase console > Project settings > Your apps.
// These values identify the project and are safe to publish. firestore.rules protects the data.
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: '',
};

// `npm run dev:emulator` uses a local, throw-away database instead of the real one.
export const useEmulator = import.meta.env?.VITE_EMULATOR === '1';

export const activeConfig = useEmulator
  ? { apiKey: 'demo', authDomain: 'localhost', projectId: 'demo-stemhub', appId: 'demo' }
  : firebaseConfig;

export const firebaseReady = Boolean(activeConfig.apiKey && activeConfig.projectId);
