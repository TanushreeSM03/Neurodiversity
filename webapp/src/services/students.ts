import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { StudentProfile, TrainingReport, AIAgentInput, AIAgentOutput } from '../types/student';

const STUDENTS_COLLECTION = 'students';
const REPORTS_COLLECTION = 'trainingReports';

// Generate UUID
function generateId(): string {
  return crypto.randomUUID();
}

// Create new student
export async function createStudent(
  studentData: Omit<StudentProfile, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = generateId();
  const studentRef = doc(db, STUDENTS_COLLECTION, id);

  await setDoc(studentRef, {
    ...studentData,
    id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return id;
}

// Get student by ID
export async function getStudent(studentId: string): Promise<StudentProfile | null> {
  const studentRef = doc(db, STUDENTS_COLLECTION, studentId);
  const snapshot = await getDoc(studentRef);

  if (!snapshot.exists()) return null;

  const data = snapshot.data();
  return {
    ...data,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  } as StudentProfile;
}

// Get students for a user (parent/therapist)
export async function getStudentsByUser(userId: string): Promise<StudentProfile[]> {
  const studentsRef = collection(db, STUDENTS_COLLECTION);
  // Removed orderBy to avoid missing index error
  const q = query(
    studentsRef,
    where('assignedTo', '==', userId)
  );

  const snapshot = await getDocs(q);
  const students = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as StudentProfile;
  });

  // Client-side sort
  return students.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// Get all students (admin only)
export async function getAllStudents(): Promise<StudentProfile[]> {
  const studentsRef = collection(db, STUDENTS_COLLECTION);
  const q = query(studentsRef); // Removed orderBy

  const snapshot = await getDocs(q);
  const students = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as StudentProfile;
  });

  // Client-side sort
  return students.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// Update student
export async function updateStudent(
  studentId: string,
  data: Partial<StudentProfile>
): Promise<void> {
  const studentRef = doc(db, STUDENTS_COLLECTION, studentId);
  await updateDoc(studentRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Delete student
export async function deleteStudent(studentId: string): Promise<void> {
  const studentRef = doc(db, STUDENTS_COLLECTION, studentId);
  await deleteDoc(studentRef);
}

// Save training report
export async function saveTrainingReport(report: Omit<TrainingReport, 'id'>): Promise<string> {
  const id = generateId();
  const reportRef = doc(db, REPORTS_COLLECTION, id);

  await setDoc(reportRef, {
    ...report,
    id,
    generatedAt: serverTimestamp(),
  });

  return id;
}

// Get reports for a student
export async function getStudentReports(studentId: string): Promise<TrainingReport[]> {
  const reportsRef = collection(db, REPORTS_COLLECTION);
  const q = query(
    reportsRef,
    where('studentId', '==', studentId)
  );

  const snapshot = await getDocs(q);
  const reports = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      ...data,
      generatedAt: data.generatedAt?.toDate() || new Date(),
    } as TrainingReport;
  });

  // Sort client-side
  return reports.sort((a, b) => 
    new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
}

// Get single report
export async function getReport(reportId: string): Promise<TrainingReport | null> {
  const reportRef = doc(db, REPORTS_COLLECTION, reportId);
  const snapshot = await getDoc(reportRef);

  if (!snapshot.exists()) return null;

  const data = snapshot.data();
  return {
    ...data,
    generatedAt: data.generatedAt?.toDate() || new Date(),
  } as TrainingReport;
}

// Start a new live session
export async function startSession(
  studentId: string,
  configId: string = 'default'
): Promise<string> {
  const id = generateId();
  const sessionRef = doc(db, 'sessions', id);

  await setDoc(sessionRef, {
    id,
    studentId,
    configId,
    status: 'active',
    startedAt: serverTimestamp(),
    recipeType: 'burger', // Default for demo
    metrics: {
      attentionScore: 0,
      stabilityScore: 0
    }
  });

  return id;
}
