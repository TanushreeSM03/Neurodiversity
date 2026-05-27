/**
 * Seed sample data for testing
 */

const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: 'vr-stimulation',
  });
}

const db = admin.firestore();

// Sample student profile
const sampleStudent = {
  id: 'sample-student-001',
  name: 'Alex Johnson',
  age: 14,
  neurodiversityType: 'autism_spectrum',
  neurodiversityDetails: 'High-functioning autism with sensory sensitivities. Responds well to visual learning.',
  modalities: {
    learningStyle: ['visual', 'kinesthetic'],
    communicationPreference: 'verbal',
    routinePreference: 'strict',
    sensorySensitivity: {
      visual: 'hyper',
      auditory: 'hyper',
      tactile: 'typical'
    },
    attentionSpan: 'short',
    motorSkills: {
      grossMotor: 'typical',
      fineMotor: 'developing'
    },
    socialMotivation: 'moderate'
  },
  likes: ['music', 'bright colors', 'animals', 'cooking shows', 'patterns'],
  dislikes: ['loud noises', 'crowded spaces', 'sudden changes', 'strong smells'],
  triggers: [
    {
      trigger: 'Unexpected loud sounds',
      response: 'May cover ears and become distressed',
      mitigation: 'Give warning before any sounds, keep volume low'
    }
  ],
  calmingStrategies: ['Deep breathing', 'Listening to soft music', 'Taking a quiet break'],
  reinforcementPreferences: {
    preferredType: 'verbal_praise',
    specificRewards: ['Stickers', 'Extra game time', 'Choosing next activity']
  },
  dominantHand: 'right',
  languagePreference: 'en',
  currentTherapies: ['ABA', 'occupational', 'speech'],
  goals: [
    {
      goal: 'Complete burger assembly independently',
      priority: 'primary',
      targetDate: '2024-03-01'
    },
    {
      goal: 'Improve fine motor coordination',
      priority: 'secondary'
    }
  ],
  notes: 'Alex has shown great progress in following step-by-step instructions. Works best in morning sessions.',
  emergencyProtocol: 'If distressed, speak in calm low voice, offer noise-canceling headphones, allow 5-minute break in quiet area.',
  createdBy: {
    id: 'admin-user',
    role: 'admin',
    name: 'Test Admin'
  },
  assignedTo: '6mEEQ4kFFFOJn2GfWz2xheoky0V2', // Test admin user ID
  createdAt: admin.firestore.FieldValue.serverTimestamp(),
  updatedAt: admin.firestore.FieldValue.serverTimestamp()
};

// Sample student 2 - ADHD
const sampleStudent2 = {
  id: 'sample-student-002',
  name: 'Sam Rodriguez',
  age: 12,
  neurodiversityType: 'adhd',
  neurodiversityDetails: 'Combined type ADHD. Very energetic, benefits from engaging activities.',
  modalities: {
    learningStyle: ['kinesthetic', 'auditory'],
    communicationPreference: 'verbal',
    routinePreference: 'flexible',
    sensorySensitivity: {
      visual: 'typical',
      auditory: 'typical',
      tactile: 'hypo'
    },
    attentionSpan: 'very_short',
    motorSkills: {
      grossMotor: 'typical',
      fineMotor: 'typical'
    },
    socialMotivation: 'high'
  },
  likes: ['games', 'competition', 'movement', 'rewards', 'interactive activities'],
  dislikes: ['waiting', 'repetitive tasks', 'long instructions', 'sitting still'],
  triggers: [],
  calmingStrategies: ['Movement breaks', 'Fidget tools', 'Quick games'],
  reinforcementPreferences: {
    preferredType: 'token_system',
    specificRewards: ['Points', 'Badges', 'Level ups']
  },
  dominantHand: 'right',
  languagePreference: 'en',
  currentTherapies: ['behavioral'],
  goals: [
    {
      goal: 'Complete full recipe without breaks',
      priority: 'primary'
    }
  ],
  notes: 'Sam needs frequent encouragement and quick wins to stay engaged. Gamification works well.',
  emergencyProtocol: 'Allow movement break, redirect to engaging activity.',
  createdBy: {
    id: 'admin-user',
    role: 'admin',
    name: 'Test Admin'
  },
  assignedTo: '6mEEQ4kFFFOJn2GfWz2xheoky0V2',
  createdAt: admin.firestore.FieldValue.serverTimestamp(),
  updatedAt: admin.firestore.FieldValue.serverTimestamp()
};

async function seedSampleData() {
  console.log('🌱 Seeding sample data...\n');

  try {
    // Seed sample students
    console.log('👥 Adding sample students...');
    await db.collection('students').doc(sampleStudent.id).set(sampleStudent);
    console.log(`   ✓ Added: ${sampleStudent.name}`);
    
    await db.collection('students').doc(sampleStudent2.id).set(sampleStudent2);
    console.log(`   ✓ Added: ${sampleStudent2.name}`);

    console.log('\n✅ Sample data seeded successfully!');
    console.log('\nYou can now:');
    console.log('   1. Login with admin@neurovr.test / admin123');
    console.log('   2. View sample students in the Students page');
    console.log('   3. Upload sample-training-data.json to generate reports');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
}

seedSampleData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
