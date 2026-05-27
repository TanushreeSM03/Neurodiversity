import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  getDoc,
  onSnapshot,
  Timestamp,
  QueryConstraint
} from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from './auth';

export interface UserFilters {
  role?: string;
  isOnboarded?: boolean;
  searchTerm?: string;
}

// Get all users with optional filters
export async function getUsers(filters?: UserFilters): Promise<UserProfile[]> {
  const usersRef = collection(db, 'users');
  const constraints: QueryConstraint[] = [];
  
  if (filters?.role && filters.role !== 'all') {
    constraints.push(where('role', '==', filters.role));
  }
  
  if (filters?.isOnboarded !== undefined) {
    constraints.push(where('isOnboarded', '==', filters.isOnboarded));
  }
  
  constraints.push(orderBy('createdAt', 'desc'));
  
  const q = query(usersRef, ...constraints);
  const querySnapshot = await getDocs(q);
  
  let users = querySnapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.id,
    createdAt: doc.data().createdAt?.toDate() || new Date(),
    updatedAt: doc.data().updatedAt?.toDate() || new Date(),
  })) as UserProfile[];
  
  // Client-side search filter
  if (filters?.searchTerm) {
    const term = filters.searchTerm.toLowerCase();
    users = users.filter(user => 
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.organization?.toLowerCase().includes(term)
    );
  }
  
  return users;
}

// Get single user by ID
export async function getUserById(userId: string): Promise<UserProfile | null> {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as UserProfile;
  }
  return null;
}

// Subscribe to users collection (real-time updates)
export function subscribeToUsers(
  callback: (users: UserProfile[]) => void,
  filters?: UserFilters
): () => void {
  const usersRef = collection(db, 'users');
  const constraints: QueryConstraint[] = [];
  
  if (filters?.role && filters.role !== 'all') {
    constraints.push(where('role', '==', filters.role));
  }
  
  constraints.push(orderBy('createdAt', 'desc'));
  
  const q = query(usersRef, ...constraints);
  
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    let users = querySnapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id,
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as UserProfile[];
    
    // Client-side search filter
    if (filters?.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      users = users.filter(user => 
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.organization?.toLowerCase().includes(term)
      );
    }
    
    callback(users);
  });
  
  return unsubscribe;
}

// Get user statistics
export async function getUserStats(): Promise<{
  total: number;
  byRole: Record<string, number>;
  onboarded: number;
  pending: number;
}> {
  const usersRef = collection(db, 'users');
  const querySnapshot = await getDocs(usersRef);
  
  const stats = {
    total: 0,
    byRole: {} as Record<string, number>,
    onboarded: 0,
    pending: 0,
  };
  
  querySnapshot.docs.forEach(doc => {
    const data = doc.data();
    stats.total++;
    
    const role = data.role || 'unknown';
    stats.byRole[role] = (stats.byRole[role] || 0) + 1;
    
    if (data.isOnboarded) {
      stats.onboarded++;
    } else {
      stats.pending++;
    }
  });
  
  return stats;
}
