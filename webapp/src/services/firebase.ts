import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCnuaQSSGPh99Q16vKquDdsKHi2_EStUMw",
  authDomain: "vr-stimulation.firebaseapp.com",
  projectId: "vr-stimulation",
  storageBucket: "vr-stimulation.firebasestorage.app",
  messagingSenderId: "503634548046",
  appId: "1:503634548046:web:fdaf2ce061d9fa06b13a1f",
  measurementId: "G-G011G8PKLC"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
