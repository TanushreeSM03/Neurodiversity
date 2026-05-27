// ============================================
// NEURO VR TRAINING - SHARED TYPE DEFINITIONS
// ============================================

// ==================
// VECTOR TYPES
// ==================
export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Quaternion {
  x: number;
  y: number;
  z: number;
  w: number;
}

// ==================
// STUDENT PROFILE
// ==================
export type NeurodiversityType = 
  | 'autism'
  | 'adhd'
  | 'dyslexia'
  | 'dyspraxia'
  | 'dyscalculia'
  | 'tourette'
  | 'ocd'
  | 'anxiety'
  | 'sensory_processing'
  | 'other';

export interface NeurodiversityProfile {
  type: NeurodiversityType;
  modalities: string[];
  severity: 'mild' | 'moderate' | 'severe';
  notes?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  age: number;
  neurodiversity: NeurodiversityProfile[];
  likes: string[];
  dislikes: string[];
  sensoryPreferences: {
    lightSensitivity: 1 | 2 | 3 | 4 | 5;
    soundSensitivity: 1 | 2 | 3 | 4 | 5;
    preferredColors: string[];
    avoidColors: string[];
  };
  therapistId?: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================
// TRACKING METRICS
// ==================
export interface TrackingDelta {
  current: Vector3;
  expected: Vector3;
  delta: Vector3;
  rateOfChange: Vector3;
  timestamp: number;
}

export interface HeadGazeMetrics {
  position: Vector3;
  rotation: Quaternion;
  lookDirection: Vector3;
  expectedLookTarget: Vector3;
  delta: TrackingDelta;
  attentionScore: number; // 0-100
}

export interface HandTrackingMetrics {
  dominantHand: 'left' | 'right';
  dominantHandPosition: Vector3;
  dominantHandRotation: Quaternion;
  secondaryHandPosition: Vector3;
  secondaryHandRotation: Quaternion;
  dominantHandDelta: TrackingDelta;
  secondaryHandDelta: TrackingDelta;
  gestureConfidence: number;
}

export interface PlayerPositionMetrics {
  position: Vector3;
  rotation: Quaternion;
  delta: TrackingDelta;
  restlessnessScore: number; // 0-100
  comfortScore: number; // 0-100
}

export interface RealTimeMetrics {
  sessionId: string;
  timestamp: number;
  headGaze: HeadGazeMetrics;
  handTracking: HandTrackingMetrics;
  playerPosition: PlayerPositionMetrics;
}

// ==================
// GAME BEHAVIOR
// ==================
export type RecipeType = 'pizza' | 'sandwich' | 'burger';

export interface Ingredient {
  id: string;
  name: string;
  type: RecipeType;
  orderIndex: number;
  startPosition: Vector3;
  targetPosition: Vector3;
  snapTolerance: number; // distance threshold for snapping
}

export interface ActionStep {
  index: number;
  description: string;
  ingredient: Ingredient;
  startVector: Vector3;
  finishVector: Vector3;
  actualFinishVector?: Vector3;
  completed: boolean;
  completedAt?: number;
  attempts: number;
  movementType?: 'none' | 'correct_direction' | 'random';
}

export interface ExpectedGameBehavior {
  recipeType: RecipeType;
  steps: ActionStep[];
  currentStepIndex: number;
  totalSteps: number;
}

export interface RepetitionAnalysis {
  stepIndex: number;
  attemptNumber: number;
  performance: 'improving' | 'degrading' | 'steady';
  completionTime: number;
  accuracy: number;
}

// ==================
// PROMPTING TECHNIQUE
// ==================
export type InstructionNature = 'simple' | 'detailed';
export type InstructionTone = 1 | 2 | 3 | 4 | 5; // 1=soft, 5=stern
export type InstructionType = 'persuasive' | 'directive' | 'cause_effect' | 'combined';
export type VoiceGender = 'male' | 'female' | 'neutral';
export type VoiceRole = 'generic' | 'parent' | 'teacher' | 'friend' | 'coach';

export interface VoiceConfig {
  enabled: boolean;
  nature: InstructionNature;
  tone: InstructionTone;
  type: InstructionType;
  gender: VoiceGender;
  language: string;
  voiceRole: VoiceRole;
  speed: number; // 0.5 to 2.0
}

export interface TextConfig {
  enabled: boolean;
  nature: InstructionNature;
  type: InstructionType;
  fontSize: 'small' | 'medium' | 'large';
  fontColor: string;
}

export interface CharacterConfig {
  enabled: boolean;
  withVoice: boolean;
  withText: boolean;
  animationSpeed: number; // 0.5 to 2.0
  characterModel: string;
}

export interface PromptingTechnique {
  sampleImage: boolean;
  processAnimation: boolean;
  voice: VoiceConfig;
  text: TextConfig;
  character: CharacterConfig;
}

// ==================
// GAME ENVIRONMENT
// ==================
export interface GameObjectConfig {
  id: string;
  name: string;
  hexColor: string;
  visible: boolean;
  position?: Vector3;
}

export interface GameEnvironment {
  clutterLevel: 1 | 2 | 3 | 4 | 5;
  ambientSound: {
    enabled: boolean;
    type: 'music' | 'ambient' | 'nature' | 'none';
    volume: number; // 0-100
  };
  lighting: {
    brightness: number; // 0-100
    warmth: number; // 0-100 (cool to warm)
  };
  gameObjects: GameObjectConfig[];
}

// ==================
// SESSION DATA
// ==================
export type SessionStatus = 'pending' | 'active' | 'paused' | 'completed' | 'abandoned';

export interface SessionConfig {
  id: string;
  studentId: string;
  recipeType: RecipeType;
  promptingTechnique: PromptingTechnique;
  environment: GameEnvironment;
  snapToleranceBase: number;
  timeLimitMinutes: number;
  createdBy: string; // therapist/parent userId
  createdAt: Date;
}

export interface Session {
  id: string;
  config: SessionConfig;
  status: SessionStatus;
  startedAt?: Date;
  endedAt?: Date;
  metricsHistory: RealTimeMetrics[];
  gameBehavior: ExpectedGameBehavior;
  repetitionAnalysis: RepetitionAnalysis[];
  aiAdjustments: AIAdjustment[];
  outcome?: SessionOutcome;
}

export interface SessionOutcome {
  completed: boolean;
  stepsCompleted: number;
  totalSteps: number;
  totalTime: number;
  averageAccuracy: number;
  averageAttentionScore: number;
  averageComfortScore: number;
  notes?: string;
}

// ==================
// AI ADJUSTMENT
// ==================
export interface AIAdjustment {
  timestamp: number;
  reason: string;
  parameterChanged: string;
  previousValue: any;
  newValue: any;
  triggerMetrics: Partial<RealTimeMetrics>;
}

export interface AIRecommendation {
  sessionId: string;
  timestamp: number;
  suggestedChanges: {
    promptingTechnique?: Partial<PromptingTechnique>;
    environment?: Partial<GameEnvironment>;
    snapTolerance?: number;
  };
  confidence: number;
  reasoning: string;
}

// ==================
// USER TYPES
// ==================
export type UserRole = 'admin' | 'therapist' | 'parent' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  assignedStudents?: string[]; // for therapist/parent
  createdAt: Date;
  updatedAt: Date;
}

// ==================
// ANALYTICS
// ==================
export interface StudentProgress {
  studentId: string;
  totalSessions: number;
  completedSessions: number;
  averageAccuracy: number;
  averageCompletionTime: number;
  skillProgress: {
    pizza: number; // 0-100
    sandwich: number;
    burger: number;
  };
  trendData: {
    date: string;
    accuracy: number;
    completionTime: number;
    attentionScore: number;
  }[];
  lastSessionDate?: Date;
}

export interface InsightPattern {
  id: string;
  studentId: string;
  patternType: 'positive' | 'negative' | 'neutral';
  description: string;
  frequency: number;
  relatedParams: string[];
  discoveredAt: Date;
}
