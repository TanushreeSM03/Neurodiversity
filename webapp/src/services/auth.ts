import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  User,
  UserCredential
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

export type UserRole = 'admin' | 'therapist' | 'parent';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organization?: string;
  phone?: string;
  assignedStudents: string[];
  isOnboarded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OnboardingData {
  name: string;
  role: UserRole;
  organization?: string;
  phone?: string;
}

// Sign up new user
export async function signUp(email: string, password: string): Promise<UserCredential> {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  
  // Create initial user document
  await setDoc(doc(db, 'users', userCredential.user.uid), {
    id: userCredential.user.uid,
    email: email,
    name: '',
    role: 'parent', // default role
    assignedStudents: [],
    isOnboarded: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  
  // Send email verification
  await sendEmailVerification(userCredential.user);
  
  return userCredential;
}

// Sign in existing user
export async function signIn(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

// Sign out
export async function logOut(): Promise<void> {
  return signOut(auth);
}

// Reset password
export async function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

// Get user profile from Firestore
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
}

// Complete onboarding
export async function completeOnboarding(userId: string, data: OnboardingData): Promise<void> {
  const userRef = doc(db, 'users', userId);
  
  await updateDoc(userRef, {
    name: data.name,
    role: data.role,
    organization: data.organization || '',
    phone: data.phone || '',
    isOnboarded: true,
    updatedAt: serverTimestamp(),
  });
  
  // Update Firebase Auth display name
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: data.name });
  }
}

// Update user profile
export async function updateUserProfile(userId: string, data: Partial<UserProfile>): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Create test admin user (for development)
export async function createTestAdmin(): Promise<void> {
  const testEmail = 'admin@neurovr.test';
  const testPassword = 'admin123';
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
    
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      id: userCredential.user.uid,
      email: testEmail,
      name: 'Test Admin',
      role: 'admin',
      organization: 'NeuroVR Development',
      phone: '+1234567890',
      assignedStudents: [],
      isOnboarded: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('Test admin created successfully');
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('Test admin already exists');
    } else {
      throw error;
    }
  }
}
