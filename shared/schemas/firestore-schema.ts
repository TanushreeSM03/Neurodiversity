// ============================================
// FIRESTORE DATABASE SCHEMA DEFINITION
// ============================================
// This file documents the Firestore collections structure
// for the Neuro VR Training Platform

/**
 * FIRESTORE COLLECTIONS STRUCTURE
 * 
 * /users/{userId}
 *   - User profile and authentication data
 * 
 * /students/{studentId}
 *   - Student profiles with neurodiversity info
 * 
 * /sessions/{sessionId}
 *   - Training session configurations and results
 * 
 * /sessions/{sessionId}/metrics/{metricId}
 *   - Real-time metrics subcollection (high frequency data)
 * 
 * /sessions/{sessionId}/adjustments/{adjustmentId}
 *   - AI adjustments made during session
 * 
 * /progress/{studentId}
 *   - Aggregated progress data per student
 * 
 * /insights/{insightId}
 *   - AI-discovered patterns and insights
 * 
 * /recipes/{recipeId}
 *   - Recipe definitions (pizza, sandwich, burger)
 * 
 * /gameConfigs/{configId}
 *   - Predefined game configuration templates
 */

export const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  SESSIONS: 'sessions',
  METRICS: 'metrics',
  ADJUSTMENTS: 'adjustments',
  PROGRESS: 'progress',
  INSIGHTS: 'insights',
  RECIPES: 'recipes',
  GAME_CONFIGS: 'gameConfigs',
} as const;

// Schema validation helpers for Firestore security rules reference
export const FirestoreSchemas = {
  users: {
    id: 'string',
    email: 'string',
    name: 'string',
    role: 'string', // admin | therapist | parent | student
    assignedStudents: 'array<string>?',
    createdAt: 'timestamp',
    updatedAt: 'timestamp',
  },

  students: {
    id: 'string',
    name: 'string',
    age: 'number',
    neurodiversity: 'array<NeurodiversityProfile>',
    likes: 'array<string>',
    dislikes: 'array<string>',
    sensoryPreferences: {
      lightSensitivity: 'number', // 1-5
      soundSensitivity: 'number', // 1-5
      preferredColors: 'array<string>',
      avoidColors: 'array<string>',
    },
    therapistId: 'string?',
    parentId: 'string?',
    createdAt: 'timestamp',
    updatedAt: 'timestamp',
  },

  sessions: {
    id: 'string',
    studentId: 'string',
    recipeType: 'string', // pizza | sandwich | burger
    status: 'string', // pending | active | paused | completed | abandoned
    config: {
      promptingTechnique: 'PromptingTechnique',
      environment: 'GameEnvironment',
      snapToleranceBase: 'number',
      timeLimitMinutes: 'number',
    },
    gameBehavior: 'ExpectedGameBehavior',
    outcome: 'SessionOutcome?',
    createdBy: 'string',
    createdAt: 'timestamp',
    startedAt: 'timestamp?',
    endedAt: 'timestamp?',
  },

  // Subcollection under sessions
  metrics: {
    id: 'string',
    sessionId: 'string',
    timestamp: 'number',
    headGaze: 'HeadGazeMetrics',
    handTracking: 'HandTrackingMetrics',
    playerPosition: 'PlayerPositionMetrics',
  },

  // Subcollection under sessions
  adjustments: {
    id: 'string',
    sessionId: 'string',
    timestamp: 'number',
    reason: 'string',
    parameterChanged: 'string',
    previousValue: 'any',
    newValue: 'any',
    triggerMetrics: 'object',
  },

  progress: {
    studentId: 'string',
    totalSessions: 'number',
    completedSessions: 'number',
    averageAccuracy: 'number',
    averageCompletionTime: 'number',
    skillProgress: {
      pizza: 'number',
      sandwich: 'number',
      burger: 'number',
    },
    trendData: 'array<TrendDataPoint>',
    lastSessionDate: 'timestamp?',
    updatedAt: 'timestamp',
  },

  insights: {
    id: 'string',
    studentId: 'string',
    patternType: 'string', // positive | negative | neutral
    description: 'string',
    frequency: 'number',
    relatedParams: 'array<string>',
    discoveredAt: 'timestamp',
  },

  recipes: {
    id: 'string',
    type: 'string', // pizza | sandwich | burger
    name: 'string',
    description: 'string',
    ingredients: 'array<Ingredient>',
    steps: 'array<RecipeStep>',
    difficulty: 'number', // 1-5
    estimatedTime: 'number', // minutes
  },

  gameConfigs: {
    id: 'string',
    name: 'string',
    description: 'string',
    targetNeurodiversityTypes: 'array<string>',
    promptingTechnique: 'PromptingTechnique',
    environment: 'GameEnvironment',
    snapToleranceBase: 'number',
    recommended: 'boolean',
    createdAt: 'timestamp',
  },
};

// Default recipe definitions for MVP
export const DEFAULT_RECIPES = {
  burger: {
    id: 'burger-basic',
    type: 'burger',
    name: 'Classic Burger',
    description: 'Assemble a classic burger with all the fixings',
    difficulty: 2,
    estimatedTime: 5,
    ingredients: [
      { id: 'bun-bottom', name: 'Bottom Bun', orderIndex: 0 },
      { id: 'patty', name: 'Burger Patty', orderIndex: 1 },
      { id: 'cheese', name: 'Cheese Slice', orderIndex: 2 },
      { id: 'lettuce', name: 'Lettuce', orderIndex: 3 },
      { id: 'tomato', name: 'Tomato Slice', orderIndex: 4 },
      { id: 'bun-top', name: 'Top Bun', orderIndex: 5 },
    ],
  },
  sandwich: {
    id: 'sandwich-basic',
    type: 'sandwich',
    name: 'Ham & Cheese Sandwich',
    description: 'Make a delicious ham and cheese sandwich',
    difficulty: 1,
    estimatedTime: 4,
    ingredients: [
      { id: 'bread-bottom', name: 'Bottom Bread', orderIndex: 0 },
      { id: 'ham', name: 'Ham Slice', orderIndex: 1 },
      { id: 'cheese', name: 'Cheese Slice', orderIndex: 2 },
      { id: 'lettuce', name: 'Lettuce', orderIndex: 3 },
      { id: 'bread-top', name: 'Top Bread', orderIndex: 4 },
    ],
  },
  pizza: {
    id: 'pizza-basic',
    type: 'pizza',
    name: 'Pepperoni Pizza',
    description: 'Create a pepperoni pizza from scratch',
    difficulty: 3,
    estimatedTime: 7,
    ingredients: [
      { id: 'dough', name: 'Pizza Dough', orderIndex: 0 },
      { id: 'sauce', name: 'Tomato Sauce', orderIndex: 1 },
      { id: 'cheese', name: 'Mozzarella Cheese', orderIndex: 2 },
      { id: 'pepperoni-1', name: 'Pepperoni (1)', orderIndex: 3 },
      { id: 'pepperoni-2', name: 'Pepperoni (2)', orderIndex: 4 },
      { id: 'pepperoni-3', name: 'Pepperoni (3)', orderIndex: 5 },
      { id: 'basil', name: 'Basil Leaves', orderIndex: 6 },
    ],
  },
};

// Default game configuration templates
export const DEFAULT_GAME_CONFIGS = {
  autism_friendly: {
    id: 'autism-friendly-v1',
    name: 'Autism Friendly',
    description: 'Optimized for students with autism - reduced sensory load',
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
  },
  adhd_friendly: {
    id: 'adhd-friendly-v1',
    name: 'ADHD Friendly',
    description: 'Engaging environment for students with ADHD',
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
  },
};
