/**
 * Create Test Admin User
 * Run this script to create a test admin account for development
 */

const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'vr-stimulation',
});

const db = admin.firestore();
const auth = admin.auth();

async function createTestAdmin() {
  const testEmail = 'admin@neurovr.test';
  const testPassword = 'admin123';
  
  console.log('Creating test admin user...\n');
  
  try {
    // Check if user already exists
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(testEmail);
      console.log('Test admin user already exists:', userRecord.uid);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        // Create new user
        userRecord = await auth.createUser({
          email: testEmail,
          password: testPassword,
          displayName: 'Test Admin',
          emailVerified: true,
        });
        console.log('Created new test admin user:', userRecord.uid);
      } else {
        throw error;
      }
    }
    
    // Create/update Firestore user document
    await db.collection('users').doc(userRecord.uid).set({
      id: userRecord.uid,
      email: testEmail,
      name: 'Test Admin',
      role: 'admin',
      organization: 'NeuroVR Development',
      phone: '+1234567890',
      assignedStudents: [],
      isOnboarded: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    
    console.log('\n✅ Test admin setup complete!');
    console.log('\nCredentials:');
    console.log('   Email:', testEmail);
    console.log('   Password:', testPassword);
    console.log('\nYou can now login with these credentials.');
    
  } catch (error) {
    console.error('Error creating test admin:', error);
    throw error;
  }
}

createTestAdmin()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
