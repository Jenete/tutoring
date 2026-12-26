// Paste the web app config from Firebase console > Project settings > Your apps.
// These values identify the project and are safe to publish. firestore.rules protects the data.
export const firebaseConfig = {
  apiKey: 'AIzaSyAix0y_8BhYl1_Wvmqha4_icFRuRkrXvPU',
  authDomain: 'tutoring-cd8fb.firebaseapp.com',
  projectId: 'tutoring-cd8fb',
  appId: '1:858528027197:web:fee4e5194dde8b886d1054',
};

// `npm run dev:emulator` uses a local, throw-away database instead of the real one.
export const useEmulator = import.meta.env?.VITE_EMULATOR === '1';

export const activeConfig = useEmulator
  ? { apiKey: 'demo', authDomain: 'localhost', projectId: 'demo-stemhub', appId: 'demo' }
  : firebaseConfig;

export const firebaseReady = Boolean(activeConfig.apiKey && activeConfig.projectId);
