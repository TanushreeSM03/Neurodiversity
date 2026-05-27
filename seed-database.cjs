/**
 * Firebase Database Seed Script
 * Pushes initial schema, recipes, and game configs to Firestore
 */

const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'vr-stimulation',
});

const db = admin.firestore();

// Default recipes for MVP
const DEFAULT_RECIPES = {
  'burger-basic': {
    id: 'burger-basic',
    type: 'burger',
    name: 'Classic Burger',
    description: 'Assemble a classic burger with all the fixings',
    difficulty: 2,
    estimatedTime: 5,
    ingredients: [
      { id: 'bun-bottom', name: 'Bottom Bun', orderIndex: 0, snapTolerance: 0.2 },
      { id: 'patty', name: 'Burger Patty', orderIndex: 1, snapTolerance: 0.2 },
      { id: 'cheese', name: 'Cheese Slice', orderIndex: 2, snapTolerance: 0.15 },
      { id: 'lettuce', name: 'Lettuce', orderIndex: 3, snapTolerance: 0.15 },
      { id: 'tomato', name: 'Tomato Slice', orderIndex: 4, snapTolerance: 0.15 },
      { id: 'bun-top', name: 'Top Bun', orderIndex: 5, snapTolerance: 0.2 },
    ],
    steps: [
      { index: 0, instruction: 'Place the bottom bun on the cooking spot' },
      { index: 1, instruction: 'Put the burger patty on the bun' },
      { index: 2, instruction: 'Add a slice of cheese on top' },
      { index: 3, instruction: 'Place the lettuce' },
      { index: 4, instruction: 'Add a tomato slice' },
      { index: 5, instruction: 'Complete with the top bun' },
    ],
  },
  'sandwich-basic': {
    id: 'sandwich-basic',
    type: 'sandwich',
    name: 'Ham & Cheese Sandwich',
    description: 'Make a delicious ham and cheese sandwich',
    difficulty: 1,
    estimatedTime: 4,
    ingredients: [
      { id: 'bread-bottom', name: 'Bottom Bread', orderIndex: 0, snapTolerance: 0.2 },
      { id: 'ham', name: 'Ham Slice', orderIndex: 1, snapTolerance: 0.15 },
      { id: 'cheese', name: 'Cheese Slice', orderIndex: 2, snapTolerance: 0.15 },
      { id: 'lettuce', name: 'Lettuce', orderIndex: 3, snapTolerance: 0.15 },
      { id: 'bread-top', name: 'Top Bread', orderIndex: 4, snapTolerance: 0.2 },
    ],
    steps: [
      { index: 0, instruction: 'Place the bottom bread slice' },
      { index: 1, instruction: 'Add the ham on the bread' },
      { index: 2, instruction: 'Put cheese on top of the ham' },
      { index: 3, instruction: 'Add some lettuce' },
      { index: 4, instruction: 'Close with the top bread slice' },
    ],
  },
  'pizza-basic': {
    id: 'pizza-basic',
    type: 'pizza',
    name: 'Pepperoni Pizza',
    description: 'Create a pepperoni pizza from scratch',
    difficulty: 3,
    estimatedTime: 7,
    ingredients: [
      { id: 'dough', name: 'Pizza Dough', orderIndex: 0, snapTolerance: 0.25 },
      { id: 'sauce', name: 'Tomato Sauce', orderIndex: 1, snapTolerance: 0.2 },
      { id: 'cheese', name: 'Mozzarella Cheese', orderIndex: 2, snapTolerance: 0.2 },
      { id: 'pepperoni-1', name: 'Pepperoni (1)', orderIndex: 3, snapTolerance: 0.1 },
      { id: 'pepperoni-2', name: 'Pepperoni (2)', orderIndex: 4, snapTolerance: 0.1 },
      { id: 'pepperoni-3', name: 'Pepperoni (3)', orderIndex: 5, snapTolerance: 0.1 },
      { id: 'basil', name: 'Basil Leaves', orderIndex: 6, snapTolerance: 0.1 },
    ],
    steps: [
      { index: 0, instruction: 'Place the pizza dough on the pan' },
      { index: 1, instruction: 'Spread the tomato sauce' },
      { index: 2, instruction: 'Add mozzarella cheese' },
      { index: 3, instruction: 'Place the first pepperoni' },
      { index: 4, instruction: 'Add the second pepperoni' },
      { index: 5, instruction: 'Place the third pepperoni' },
      { index: 6, instruction: 'Finish with basil leaves' },
    ],
  },
};

// Default game configuration templates
const DEFAULT_GAME_CONFIGS = {
  'autism-friendly-v1': {
    id: 'autism-friendly-v1',
    name: 'Autism Friendly',
    description: 'Optimized for students with autism - reduced sensory load, clear instructions',
    targetNeurodiversityTypes: ['autism', 'sensory_processing'],
    promptingTechnique: {
      sampleImage: true,
      processAnimation: true,
      voice: {
        enabled: true,
        nature: 'simple',
        tone: 2,
        type: 'directive',
        gender: 'neutral',
        language: 'en',
        voiceRole: 'teacher',
        speed: 0.8,
      },
      text: {
        enabled: true,
        nature: 'simple',
        type: 'directive',
        fontSize: 'large',
        fontColor: '#333333',
      },
      character: {
        enabled: false,
        withVoice: false,
        withText: false,
        animationSpeed: 1.0,
        characterModel: 'default',
      },
    },
    environment: {
      clutterLevel: 1,
      ambientSound: {
        enabled: false,
        type: 'none',
        volume: 0,
      },
      lighting: {
        brightness: 70,
        warmth: 50,
      },
      gameObjects: [],
    },
    snapToleranceBase: 0.3,
    recommended: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  'adhd-friendly-v1': {
    id: 'adhd-friendly-v1',
    name: 'ADHD Friendly',
    description: 'Engaging environment for students with ADHD - moderate stimulation, gamified',
    targetNeurodiversityTypes: ['adhd'],
    promptingTechnique: {
      sampleImage: true,
      processAnimation: true,
      voice: {
        enabled: true,
        nature: 'simple',
        tone: 3,
        type: 'persuasive',
        gender: 'male',
        language: 'en',
        voiceRole: 'coach',
        speed: 1.0,
      },
      text: {
        enabled: true,
        nature: 'simple',
        type: 'persuasive',
        fontSize: 'medium',
        fontColor: '#2196F3',
      },
      character: {
        enabled: true,
        withVoice: true,
        withText: false,
        animationSpeed: 1.2,
        characterModel: 'friendly-robot',
      },
    },
    environment: {
      clutterLevel: 2,
      ambientSound: {
        enabled: true,
        type: 'music',
        volume: 30,
      },
      lighting: {
        brightness: 80,
        warmth: 60,
      },
      gameObjects: [],
    },
    snapToleranceBase: 0.25,
    recommended: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  'dyspraxia-friendly-v1': {
    id: 'dyspraxia-friendly-v1',
    name: 'Dyspraxia Friendly',
    description: 'Motor skill support - larger tolerances, slower pace, visual guides',
    targetNeurodiversityTypes: ['dyspraxia'],
    promptingTechnique: {
      sampleImage: true,
      processAnimation: true,
      voice: {
        enabled: true,
        nature: 'detailed',
        tone: 2,
        type: 'directive',
        gender: 'female',
        language: 'en',
        voiceRole: 'teacher',
        speed: 0.7,
      },
      text: {
        enabled: true,
        nature: 'detailed',
        type: 'directive',
        fontSize: 'large',
        fontColor: '#4CAF50',
      },
      character: {
        enabled: true,
        withVoice: true,
        withText: true,
        animationSpeed: 0.7,
        characterModel: 'helper-character',
      },
    },
    environment: {
      clutterLevel: 1,
      ambientSound: {
        enabled: true,
        type: 'ambient',
        volume: 20,
      },
      lighting: {
        brightness: 75,
        warmth: 55,
      },
      gameObjects: [],
    },
    snapToleranceBase: 0.4,
    recommended: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  'balanced-v1': {
    id: 'balanced-v1',
    name: 'Balanced Default',
    description: 'General purpose configuration - good starting point for any student',
    targetNeurodiversityTypes: ['autism', 'adhd', 'dyslexia', 'dyspraxia', 'other'],
    promptingTechnique: {
      sampleImage: true,
      processAnimation: true,
      voice: {
        enabled: true,
        nature: 'simple',
        tone: 3,
        type: 'combined',
        gender: 'neutral',
        language: 'en',
        voiceRole: 'teacher',
        speed: 1.0,
      },
      text: {
        enabled: true,
        nature: 'simple',
        type: 'directive',
        fontSize: 'medium',
        fontColor: '#333333',
      },
      character: {
        enabled: false,
        withVoice: false,
        withText: false,
        animationSpeed: 1.0,
        characterModel: 'default',
      },
    },
    environment: {
      clutterLevel: 2,
      ambientSound: {
        enabled: true,
        type: 'ambient',
        volume: 25,
      },
      lighting: {
        brightness: 75,
        warmth: 50,
      },
      gameObjects: [],
    },
    snapToleranceBase: 0.25,
    recommended: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
};

async function seedDatabase() {
  console.log('🚀 Starting database seeding for vr-stimulation project...\n');

  try {
    // Seed recipes
    console.log('📝 Seeding recipes...');
    const recipesRef = db.collection('recipes');
    for (const [id, recipe] of Object.entries(DEFAULT_RECIPES)) {
      await recipesRef.doc(id).set(recipe);
      console.log(`   ✓ Added recipe: ${recipe.name}`);
    }

    // Seed game configs
    console.log('\n🎮 Seeding game configurations...');
    const configsRef = db.collection('gameConfigs');
    for (const [id, config] of Object.entries(DEFAULT_GAME_CONFIGS)) {
      await configsRef.doc(id).set(config);
      console.log(`   ✓ Added config: ${config.name}`);
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nCollections created:');
    console.log('   - recipes (3 documents)');
    console.log('   - gameConfigs (4 documents)');
    console.log('\nReady for vertical slice development!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run the seed
seedDatabase()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
