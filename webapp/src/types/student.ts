// Student Profile Types based on schema
export interface StudentProfile {
  id: string;
  name: string;
  dateOfBirth?: string;
  age: number;
  neurodiversityType: NeurodiversityType;
  neurodiversityDetails?: string;
  diagnosisDate?: string;
  modalities: StudentModalities;
  likes: string[];
  dislikes: string[];
  triggers: Trigger[];
  calmingStrategies: string[];
  reinforcementPreferences: ReinforcementPreferences;
  dominantHand: 'left' | 'right' | 'ambidextrous';
  languagePreference: string;
  currentTherapies: TherapyType[];
  goals: Goal[];
  notes?: string;
  emergencyProtocol?: string;
  createdBy: {
    id: string;
    role: 'parent' | 'therapist' | 'teacher' | 'admin';
    name: string;
  };
  assignedTo: string; // userId of parent/therapist
  createdAt: Date;
  updatedAt: Date;
}

export type NeurodiversityType =
  | 'autism_spectrum'
  | 'adhd'
  | 'dyslexia'
  | 'dyspraxia'
  | 'dyscalculia'
  | 'tourette'
  | 'ocd'
  | 'anxiety'
  | 'sensory_processing'
  | 'intellectual_disability'
  | 'multiple'
  | 'other';

export interface StudentModalities {
  learningStyle: ('visual' | 'auditory' | 'kinesthetic' | 'reading_writing')[];
  communicationPreference: 'verbal' | 'nonverbal' | 'mixed' | 'aac_device';
  routinePreference: 'strict' | 'moderate' | 'flexible';
  sensorySensitivity: {
    visual: 'hypo' | 'typical' | 'hyper';
    auditory: 'hypo' | 'typical' | 'hyper';
    tactile: 'hypo' | 'typical' | 'hyper';
  };
  attentionSpan: 'very_short' | 'short' | 'moderate' | 'typical';
  motorSkills: {
    grossMotor: 'challenged' | 'developing' | 'typical';
    fineMotor: 'challenged' | 'developing' | 'typical';
  };
  socialMotivation: 'low' | 'moderate' | 'high';
}

export interface Trigger {
  trigger: string;
  response: string;
  mitigation: string;
}

export interface ReinforcementPreferences {
  preferredType: 'verbal_praise' | 'visual_rewards' | 'token_system' | 'activity_based' | 'social';
  specificRewards: string[];
}

export type TherapyType = 'ABA' | 'speech' | 'occupational' | 'physical' | 'behavioral' | 'play' | 'other';

export interface Goal {
  goal: string;
  priority: 'primary' | 'secondary' | 'long_term';
  targetDate?: string;
}

// AI Agent Input/Output Types
export interface AIAgentInput {
  student: {
    id: string;
    profile: {
      neurodiversityType: NeurodiversityType;
      modalities?: string[];
      likes?: string[];
      dislikes?: string[];
      age?: number;
      previousSessions?: number;
      therapistNotes?: string;
    };
  };
  currentSession: {
    sessionId?: string;
    duration: number;
    currentTask: 'burger_assembly' | 'sandwich_assembly' | 'pizza_assembly';
    currentStep: number;
    totalSteps?: number;
    recentTelemetry?: GameTelemetry[];
    aggregatedMetrics: AggregatedMetrics;
    recentEvents?: SessionEvent[];
  };
  historicalPatterns?: HistoricalPatterns;
  currentParams: GameParameters;
}

export interface AggregatedMetrics {
  avgAttentionScore?: number;
  avgStabilityScore?: number;
  completionRate?: number;
  errorCount?: number;
  avgStepTimeMs?: number;
  frustrationIndicators?: number;
  engagementTrend?: 'improving' | 'steady' | 'declining';
}

export interface SessionEvent {
  type: 'step_complete' | 'step_error' | 'step_retry' | 'hint_shown' | 'break_taken';
  timestamp: number;
  details?: Record<string, unknown>;
}

export interface HistoricalPatterns {
  optimalPromptingStyle?: string;
  preferredEnvironment?: {
    clutterLevel?: number;
    ambientSound?: string;
    colorPreferences?: string[];
  };
  peakPerformanceConditions?: {
    optimalSessionLengthMinutes?: number;
    breakFrequencyMinutes?: number;
    bestTimeOfDay?: string;
    taskDifficulty?: 'easy' | 'medium' | 'challenging';
  };
  commonChallenges?: string[];
  successFactors?: string[];
}

export interface GameParameters {
  prompting?: PromptingParams;
  environment?: EnvironmentParams;
  gameplay?: GameplayParams;
  timing?: TimingParams;
}

export interface PromptingParams {
  method?: ('image' | 'animation' | 'voice' | 'text' | 'character')[];
  voice?: VoiceConfig;
  text?: TextConfig;
  image?: ImageConfig;
  animation?: AnimationConfig;
  character?: CharacterConfig;
}

export interface VoiceConfig {
  enabled: boolean;
  nature: 'simple' | 'moderate' | 'detailed';
  tone: number;
  type: 'persuasive' | 'directive' | 'cause_effect' | 'combination';
  gender: 'male' | 'female' | 'neutral';
  language: string;
  voiceProfile: string;
  speed: number;
}

export interface TextConfig {
  enabled: boolean;
  nature: 'simple' | 'moderate' | 'detailed';
  fontSize: 'small' | 'medium' | 'large' | 'extra_large';
  showDuration: number;
}

export interface ImageConfig {
  enabled: boolean;
  showCompletionPreview: boolean;
  showStepPreview: boolean;
}

export interface AnimationConfig {
  enabled: boolean;
  showProcess: boolean;
  speed: number;
  loopCount: number;
}

export interface CharacterConfig {
  enabled: boolean;
  withVoice: boolean;
  withText: boolean;
  emotionStyle: 'encouraging' | 'neutral' | 'celebratory' | 'sympathetic';
  actionSpeed: number;
  characterType: 'human_adult' | 'human_child' | 'animal' | 'robot' | 'abstract';
}

export interface EnvironmentParams {
  objects?: EnvironmentObject[];
  clutterLevel?: number;
  lighting?: { brightness: number; warmth: number };
  ambient?: { type: string; track?: string; volume: number };
}

export interface EnvironmentObject {
  id: string;
  color?: string;
  visible?: boolean;
  brightness?: number;
}

export interface GameplayParams {
  snapTolerance?: number;
  highlightTarget?: boolean;
  highlightIntensity?: number;
  showGuidePath?: boolean;
  guidePathStyle?: 'dotted' | 'solid' | 'arrow' | 'particles';
  autoProgressDelay?: number;
  encouragementFrequency?: 'none' | 'low' | 'medium' | 'high';
  errorTolerance?: number;
  hintDelay?: number;
}

export interface TimingParams {
  suggestBreakIn?: number;
  maxStepTime?: number;
  pauseOnError?: boolean;
  sessionTimeLimit?: number;
}

// AI Agent Output
export interface AIAgentOutput {
  timestamp: number;
  confidence: number;
  reasoning?: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  parameters: GameParameters;
  actions?: AIAction[];
  insights?: AIInsight[];
}

export interface AIAction {
  type: 'show_hint' | 'play_encouragement' | 'suggest_break' | 'simplify_step' | 'replay_instruction';
  payload?: Record<string, unknown>;
}

export interface AIInsight {
  category: 'attention' | 'motor_skills' | 'comprehension' | 'emotional' | 'progress';
  observation: string;
  severity: 'info' | 'note' | 'concern';
}

// Game Telemetry
export interface GameTelemetry {
  sessionId: string;
  timestamp: number;
  frameNumber: number;
  tracking: TrackingData;
  gameState: GameState;
  metrics: FrameMetrics;
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface TrackingData {
  headGaze: {
    expected: Vector3;
    actual: Vector3;
    delta: Vector3;
    deltaRate: Vector3;
  };
  hands: {
    dominant: HandData;
    nonDominant: HandData;
  };
  playerPosition: {
    position: Vector3;
    rotation: { pitch: number; yaw: number; roll: number };
    deltaFromExpected: number;
    movementRate: number;
  };
}

export interface HandData {
  position: Vector3;
  velocity: Vector3;
  gesture: 'open' | 'closed' | 'pinch' | 'point' | 'thumbs_up' | 'unknown';
  confidence: number;
}

export interface GameState {
  currentRecipe: 'burger' | 'sandwich' | 'pizza';
  currentStepIndex: number;
  totalSteps: number;
  stepName: string;
  stepStartTime?: number;
  stepElapsed?: number;
  ingredients?: {
    active?: {
      id: string;
      name: string;
      startPosition: Vector3;
      currentPosition: Vector3;
      targetPosition: Vector3;
      distanceToTarget: number;
      isHeld: boolean;
    } | null;
  };
}

export interface FrameMetrics {
  attentionScore?: number;
  stabilityScore?: number;
  progressScore?: number;
  restlessnessIndex?: number;
}

// Training Report
export interface TrainingReport {
  id: string;
  studentId: string;
  sessionId: string;
  generatedAt: Date;
  input: AIAgentInput;
  output: AIAgentOutput;
  summary: ReportSummary;
}

export interface ReportSummary {
  sessionDuration: number;
  taskCompleted: boolean;
  stepsCompleted: number;
  totalSteps: number;
  overallPerformance: 'excellent' | 'good' | 'fair' | 'needs_support';
  keyObservations: string[];
  recommendations: string[];
  areasOfImprovement: string[];
  strengths: string[];
}
