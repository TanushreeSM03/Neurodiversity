import { GameTelemetry, Vector3 } from '../types/student';

// Thresholds for VR metrics analysis
export interface VRThresholds {
  headGaze: {
    maxDegreeDeviation: number; // degrees
    attentionThreshold: number; // degrees - below this is considered focused
  };
  bodyPosition: {
    maxDistance: number; // meters from expected position
    stabilityThreshold: number; // meters - below this is stable
  };
  handMovement: {
    velocityThreshold: number; // m/s - above this is active movement
    restlessnessThreshold: number; // m/s - above this indicates restlessness
  };
  objectDistance: {
    nearThreshold: number; // meters - close to target
    snapThreshold: number; // meters - close enough to snap
  };
  timing: {
    optimalStepTimeMs: number;
    maxStepTimeMs: number;
    minStepTimeMs: number; // too fast might indicate skipping
  };
}

// Default thresholds based on typical VR therapy parameters
export const DEFAULT_THRESHOLDS: VRThresholds = {
  headGaze: {
    maxDegreeDeviation: 45,
    attentionThreshold: 15,
  },
  bodyPosition: {
    maxDistance: 0.5,
    stabilityThreshold: 0.1,
  },
  handMovement: {
    velocityThreshold: 0.3,
    restlessnessThreshold: 1.5,
  },
  objectDistance: {
    nearThreshold: 0.3,
    snapThreshold: 0.1,
  },
  timing: {
    optimalStepTimeMs: 15000,
    maxStepTimeMs: 60000,
    minStepTimeMs: 2000,
  },
};

// Analyzed VR metrics with threshold comparisons
export interface VRAnalyzedMetrics {
  headGaze: {
    averageDegreeDeviation: number;
    maxDegreeDeviation: number;
    timeInFocus: number; // percentage
    attentionScore: number; // 0-1
    thresholdStatus: 'within' | 'warning' | 'exceeded';
    trend: 'improving' | 'stable' | 'declining';
    timestamps: TimestampedValue[];
  };
  bodyPosition: {
    averageDistance: number;
    maxDistance: number;
    stabilityScore: number; // 0-1
    thresholdStatus: 'within' | 'warning' | 'exceeded';
    movementPattern: 'stable' | 'moderate' | 'restless';
    timestamps: TimestampedValue[];
  };
  handMovement: {
    dominantHand: 'left' | 'right';
    dominantHandUsage: number; // percentage
    averageVelocity: { dominant: number; nonDominant: number };
    gestureDistribution: Record<string, number>;
    coordinationScore: number; // 0-1
    thresholdStatus: 'within' | 'warning' | 'exceeded';
    timestamps: TimestampedValue[];
  };
  objectInteraction: {
    averageDistanceToTarget: number;
    successfulPlacements: number;
    totalAttempts: number;
    accuracyScore: number; // 0-1
    averageTimeToPlace: number; // ms
    thresholdStatus: 'within' | 'warning' | 'exceeded';
    timestamps: TimestampedValue[];
  };
  taskTiming: {
    totalDuration: number; // ms
    stepDurations: StepDuration[];
    averageStepTime: number; // ms
    consistencyScore: number; // 0-1
    pacing: 'too_fast' | 'optimal' | 'slow' | 'variable';
    thresholdStatus: 'within' | 'warning' | 'exceeded';
  };
  overallMetrics: {
    sessionScore: number; // 0-100
    engagementLevel: 'low' | 'moderate' | 'high';
    frustrationIndicators: number; // 0-1
    fatigueIndicators: number; // 0-1
    progressTrend: 'improving' | 'stable' | 'declining';
  };
  correlations: {
    sensoryOverload: boolean;
    boredom: boolean;
    fatigue: boolean;
    motorControl: boolean;
    detectedPatterns: string[];
  };
}

export interface TimestampedValue {
  timestamp: number;
  value: number;
  thresholdStatus: 'within' | 'warning' | 'exceeded';
}

export interface StepDuration {
  stepIndex: number;
  stepName: string;
  startTime: number;
  endTime: number;
  duration: number;
  status: 'completed' | 'skipped' | 'timeout';
}

// VR Session Data structure expected from JSON upload
export interface VRSessionData {
  sessionId: string;
  studentId: string;
  taskType: 'burger_assembly' | 'sandwich_assembly' | 'pizza_assembly';
  startTime: number;
  endTime: number;
  telemetryFrames: GameTelemetry[];
  stepEvents: StepEvent[];
  customThresholds?: Partial<VRThresholds>;
}

export interface StepEvent {
  type: 'step_start' | 'step_complete' | 'step_error' | 'step_retry' | 'object_picked' | 'object_placed' | 'hint_shown';
  stepIndex: number;
  stepName: string;
  timestamp: number;
  details?: {
    objectId?: string;
    position?: Vector3;
    distanceToTarget?: number;
    errorType?: string;
  };
}

// Calculate degree deviation from expected gaze
function calculateGazeDeviation(expected: Vector3, actual: Vector3): number {
  const dx = actual.x - expected.x;
  const dy = actual.y - expected.y;
  const dz = actual.z - expected.z;
  // Convert to degrees (simplified - actual would use quaternions)
  return Math.sqrt(dx * dx + dy * dy + dz * dz) * (180 / Math.PI);
}

// Analyze head gaze data
function analyzeHeadGaze(
  frames: GameTelemetry[],
  thresholds: VRThresholds
): VRAnalyzedMetrics['headGaze'] {
  if (frames.length === 0) {
    return {
      averageDegreeDeviation: 0,
      maxDegreeDeviation: 0,
      timeInFocus: 0,
      attentionScore: 0,
      thresholdStatus: 'within',
      trend: 'stable',
      timestamps: [],
    };
  }

  const deviations: TimestampedValue[] = [];
  let totalDeviation = 0;
  let maxDeviation = 0;
  let focusedFrames = 0;

  for (const frame of frames) {
    const { headGaze } = frame.tracking;
    const deviation = calculateGazeDeviation(headGaze.expected, headGaze.actual);

    totalDeviation += deviation;
    maxDeviation = Math.max(maxDeviation, deviation);

    if (deviation <= thresholds.headGaze.attentionThreshold) {
      focusedFrames++;
    }

    let status: 'within' | 'warning' | 'exceeded' = 'within';
    if (deviation > thresholds.headGaze.maxDegreeDeviation) {
      status = 'exceeded';
    } else if (deviation > thresholds.headGaze.attentionThreshold) {
      status = 'warning';
    }

    deviations.push({
      timestamp: frame.timestamp,
      value: deviation,
      thresholdStatus: status,
    });
  }

  const avgDeviation = totalDeviation / frames.length;
  const timeInFocus = (focusedFrames / frames.length) * 100;
  const attentionScore = Math.max(0, Math.min(1, 1 - (avgDeviation / thresholds.headGaze.maxDegreeDeviation)));

  // Determine trend by comparing first and last thirds
  const thirdLength = Math.floor(frames.length / 3);
  const firstThirdAvg = deviations.slice(0, thirdLength).reduce((a, b) => a + b.value, 0) / thirdLength;
  const lastThirdAvg = deviations.slice(-thirdLength).reduce((a, b) => a + b.value, 0) / thirdLength;

  let trend: 'improving' | 'stable' | 'declining' = 'stable';
  if (lastThirdAvg < firstThirdAvg * 0.8) trend = 'improving';
  else if (lastThirdAvg > firstThirdAvg * 1.2) trend = 'declining';

  let thresholdStatus: 'within' | 'warning' | 'exceeded' = 'within';
  if (avgDeviation > thresholds.headGaze.maxDegreeDeviation) {
    thresholdStatus = 'exceeded';
  } else if (avgDeviation > thresholds.headGaze.attentionThreshold) {
    thresholdStatus = 'warning';
  }

  return {
    averageDegreeDeviation: avgDeviation,
    maxDegreeDeviation: maxDeviation,
    timeInFocus,
    attentionScore,
    thresholdStatus,
    trend,
    timestamps: deviations,
  };
}

// Analyze body position data
function analyzeBodyPosition(
  frames: GameTelemetry[],
  thresholds: VRThresholds
): VRAnalyzedMetrics['bodyPosition'] {
  if (frames.length === 0) {
    return {
      averageDistance: 0,
      maxDistance: 0,
      stabilityScore: 0,
      thresholdStatus: 'within',
      movementPattern: 'stable',
      timestamps: [],
    };
  }

  const distances: TimestampedValue[] = [];
  let totalDistance = 0;
  let maxDistance = 0;
  let movementSum = 0;

  for (const frame of frames) {
    const { playerPosition } = frame.tracking;
    const distance = playerPosition.deltaFromExpected;

    totalDistance += distance;
    maxDistance = Math.max(maxDistance, distance);
    movementSum += playerPosition.movementRate;

    let status: 'within' | 'warning' | 'exceeded' = 'within';
    if (distance > thresholds.bodyPosition.maxDistance) {
      status = 'exceeded';
    } else if (distance > thresholds.bodyPosition.stabilityThreshold) {
      status = 'warning';
    }

    distances.push({
      timestamp: frame.timestamp,
      value: distance,
      thresholdStatus: status,
    });
  }

  const avgDistance = totalDistance / frames.length;
  const avgMovement = movementSum / frames.length;
  const stabilityScore = Math.max(0, Math.min(1, 1 - (avgDistance / thresholds.bodyPosition.maxDistance)));

  let movementPattern: 'stable' | 'moderate' | 'restless' = 'stable';
  if (avgMovement > thresholds.handMovement.restlessnessThreshold) {
    movementPattern = 'restless';
  } else if (avgMovement > thresholds.handMovement.velocityThreshold) {
    movementPattern = 'moderate';
  }

  let thresholdStatus: 'within' | 'warning' | 'exceeded' = 'within';
  if (avgDistance > thresholds.bodyPosition.maxDistance) {
    thresholdStatus = 'exceeded';
  } else if (avgDistance > thresholds.bodyPosition.stabilityThreshold) {
    thresholdStatus = 'warning';
  }

  return {
    averageDistance: avgDistance,
    maxDistance,
    stabilityScore,
    thresholdStatus,
    movementPattern,
    timestamps: distances,
  };
}

// Analyze hand movement data
function analyzeHandMovement(
  frames: GameTelemetry[],
  thresholds: VRThresholds,
  dominantHandPreference: 'left' | 'right' | 'ambidextrous'
): VRAnalyzedMetrics['handMovement'] {
  if (frames.length === 0) {
    return {
      dominantHand: dominantHandPreference === 'ambidextrous' ? 'right' : dominantHandPreference,
      dominantHandUsage: 0,
      averageVelocity: { dominant: 0, nonDominant: 0 },
      gestureDistribution: {},
      coordinationScore: 0,
      thresholdStatus: 'within',
      timestamps: [],
    };
  }

  const velocities: TimestampedValue[] = [];
  let dominantVelSum = 0;
  let nonDominantVelSum = 0;
  let dominantActiveFrames = 0;
  let nonDominantActiveFrames = 0;
  const gestureCounts: Record<string, number> = {};
  let restlessFrames = 0;

  for (const frame of frames) {
    const { hands } = frame.tracking;
    const dominantVel = Math.sqrt(
      hands.dominant.velocity.x ** 2 +
      hands.dominant.velocity.y ** 2 +
      hands.dominant.velocity.z ** 2
    );
    const nonDominantVel = Math.sqrt(
      hands.nonDominant.velocity.x ** 2 +
      hands.nonDominant.velocity.y ** 2 +
      hands.nonDominant.velocity.z ** 2
    );

    dominantVelSum += dominantVel;
    nonDominantVelSum += nonDominantVel;

    if (dominantVel > thresholds.handMovement.velocityThreshold) {
      dominantActiveFrames++;
    }
    if (nonDominantVel > thresholds.handMovement.velocityThreshold) {
      nonDominantActiveFrames++;
    }

    // Track gestures
    gestureCounts[hands.dominant.gesture] = (gestureCounts[hands.dominant.gesture] || 0) + 1;

    // Check for restlessness
    const totalVel = dominantVel + nonDominantVel;
    if (totalVel > thresholds.handMovement.restlessnessThreshold * 2) {
      restlessFrames++;
    }

    let status: 'within' | 'warning' | 'exceeded' = 'within';
    if (totalVel > thresholds.handMovement.restlessnessThreshold * 2) {
      status = 'exceeded';
    } else if (totalVel > thresholds.handMovement.velocityThreshold * 2) {
      status = 'warning';
    }

    velocities.push({
      timestamp: frame.timestamp,
      value: dominantVel,
      thresholdStatus: status,
    });
  }

  const avgDominantVel = dominantVelSum / frames.length;
  const avgNonDominantVel = nonDominantVelSum / frames.length;

  // Determine which hand was actually more active
  const actualDominantHand = dominantActiveFrames >= nonDominantActiveFrames ?
    (dominantHandPreference === 'ambidextrous' ? 'right' : dominantHandPreference) :
    (dominantHandPreference === 'left' ? 'right' : 'left');

  const dominantUsage = (dominantActiveFrames / frames.length) * 100;
  const coordinationScore = Math.max(0, Math.min(1, 1 - (restlessFrames / frames.length)));

  // Convert gesture counts to percentages
  const gestureDistribution: Record<string, number> = {};
  for (const [gesture, count] of Object.entries(gestureCounts)) {
    gestureDistribution[gesture] = (count / frames.length) * 100;
  }

  let thresholdStatus: 'within' | 'warning' | 'exceeded' = 'within';
  if (restlessFrames > frames.length * 0.3) {
    thresholdStatus = 'exceeded';
  } else if (restlessFrames > frames.length * 0.15) {
    thresholdStatus = 'warning';
  }

  return {
    dominantHand: actualDominantHand,
    dominantHandUsage: dominantUsage,
    averageVelocity: { dominant: avgDominantVel, nonDominant: avgNonDominantVel },
    gestureDistribution,
    coordinationScore,
    thresholdStatus,
    timestamps: velocities,
  };
}

// Analyze object interaction (placement accuracy)
function analyzeObjectInteraction(
  frames: GameTelemetry[],
  stepEvents: StepEvent[],
  thresholds: VRThresholds
): VRAnalyzedMetrics['objectInteraction'] {
  const placementEvents = stepEvents.filter(e => e.type === 'object_placed');
  const errorEvents = stepEvents.filter(e => e.type === 'step_error');

  const distances: TimestampedValue[] = [];
  let totalDistance = 0;
  let successfulPlacements = 0;
  let totalTime = 0;
  let placementCount = 0;

  // Analyze frames with active ingredients
  for (const frame of frames) {
    const activeIngredient = frame.gameState.ingredients?.active;
    if (activeIngredient && activeIngredient.isHeld) {
      const distance = activeIngredient.distanceToTarget;
      totalDistance += distance;

      let status: 'within' | 'warning' | 'exceeded' = 'within';
      if (distance > thresholds.objectDistance.nearThreshold) {
        status = 'exceeded';
      } else if (distance > thresholds.objectDistance.snapThreshold) {
        status = 'warning';
      }

      distances.push({
        timestamp: frame.timestamp,
        value: distance,
        thresholdStatus: status,
      });
    }
  }

  // Analyze placement events
  for (const event of placementEvents) {
    if (event.details?.distanceToTarget !== undefined) {
      if (event.details.distanceToTarget <= thresholds.objectDistance.snapThreshold) {
        successfulPlacements++;
      }
    } else {
      successfulPlacements++; // Assume success if no distance reported
    }
    placementCount++;
  }

  // Calculate timing between pick and place
  const pickEvents = stepEvents.filter(e => e.type === 'object_picked');
  for (let i = 0; i < Math.min(pickEvents.length, placementEvents.length); i++) {
    totalTime += placementEvents[i].timestamp - pickEvents[i].timestamp;
  }

  const totalAttempts = placementCount + errorEvents.length;
  const accuracyScore = totalAttempts > 0 ? successfulPlacements / totalAttempts : 1;
  const avgTimeToPlace = placementCount > 0 ? totalTime / placementCount : 0;
  const avgDistance = distances.length > 0 ? totalDistance / distances.length : 0;

  let thresholdStatus: 'within' | 'warning' | 'exceeded' = 'within';
  if (accuracyScore < 0.5) {
    thresholdStatus = 'exceeded';
  } else if (accuracyScore < 0.75) {
    thresholdStatus = 'warning';
  }

  return {
    averageDistanceToTarget: avgDistance,
    successfulPlacements,
    totalAttempts,
    accuracyScore,
    averageTimeToPlace: avgTimeToPlace,
    thresholdStatus,
    timestamps: distances,
  };
}

// Analyze task timing
function analyzeTaskTiming(
  stepEvents: StepEvent[],
  startTime: number,
  endTime: number,
  thresholds: VRThresholds
): VRAnalyzedMetrics['taskTiming'] {
  const stepDurations: StepDuration[] = [];
  const stepStarts: Record<number, { timestamp: number; name: string }> = {};

  for (const event of stepEvents) {
    if (event.type === 'step_start') {
      stepStarts[event.stepIndex] = { timestamp: event.timestamp, name: event.stepName };
    } else if (event.type === 'step_complete' && stepStarts[event.stepIndex]) {
      const start = stepStarts[event.stepIndex];
      const duration = event.timestamp - start.timestamp;
      stepDurations.push({
        stepIndex: event.stepIndex,
        stepName: start.name,
        startTime: start.timestamp,
        endTime: event.timestamp,
        duration,
        status: duration > thresholds.timing.maxStepTimeMs ? 'timeout' :
          duration < thresholds.timing.minStepTimeMs ? 'skipped' : 'completed',
      });
    }
  }

  const totalDuration = endTime - startTime;
  const avgStepTime = stepDurations.length > 0
    ? stepDurations.reduce((a, b) => a + b.duration, 0) / stepDurations.length
    : 0;

  // Calculate consistency (lower variance = higher score)
  let variance = 0;
  if (stepDurations.length > 1) {
    for (const step of stepDurations) {
      variance += (step.duration - avgStepTime) ** 2;
    }
    variance /= stepDurations.length;
  }
  const stdDev = Math.sqrt(variance);
  const consistencyScore = Math.max(0, Math.min(1, 1 - (stdDev / avgStepTime)));

  // Determine pacing
  let pacing: 'too_fast' | 'optimal' | 'slow' | 'variable' = 'optimal';
  if (consistencyScore < 0.5) {
    pacing = 'variable';
  } else if (avgStepTime < thresholds.timing.minStepTimeMs) {
    pacing = 'too_fast';
  } else if (avgStepTime > thresholds.timing.maxStepTimeMs) {
    pacing = 'slow';
  }

  let thresholdStatus: 'within' | 'warning' | 'exceeded' = 'within';
  if (pacing === 'too_fast' || pacing === 'slow') {
    thresholdStatus = 'exceeded';
  } else if (pacing === 'variable') {
    thresholdStatus = 'warning';
  }

  return {
    totalDuration,
    stepDurations,
    averageStepTime: avgStepTime,
    consistencyScore,
    pacing,
    thresholdStatus,
  };
}

// Calculate overall session metrics
function calculateOverallMetrics(
  headGaze: VRAnalyzedMetrics['headGaze'],
  bodyPosition: VRAnalyzedMetrics['bodyPosition'],
  handMovement: VRAnalyzedMetrics['handMovement'],
  objectInteraction: VRAnalyzedMetrics['objectInteraction'],
  taskTiming: VRAnalyzedMetrics['taskTiming']
): VRAnalyzedMetrics['overallMetrics'] {
  // Calculate session score (weighted average)
  const weights = {
    attention: 0.25,
    stability: 0.15,
    coordination: 0.20,
    accuracy: 0.25,
    timing: 0.15,
  };

  const sessionScore = (
    headGaze.attentionScore * weights.attention +
    bodyPosition.stabilityScore * weights.stability +
    handMovement.coordinationScore * weights.coordination +
    objectInteraction.accuracyScore * weights.accuracy +
    taskTiming.consistencyScore * weights.timing
  ) * 100;

  // Determine engagement level
  let engagementLevel: 'low' | 'moderate' | 'high' = 'moderate';
  if (headGaze.attentionScore >= 0.7 && handMovement.dominantHandUsage >= 60) {
    engagementLevel = 'high';
  } else if (headGaze.attentionScore < 0.4 || handMovement.dominantHandUsage < 30) {
    engagementLevel = 'low';
  }

  // Calculate frustration indicators
  const frustrationIndicators = Math.min(1, (
    (1 - objectInteraction.accuracyScore) * 0.4 +
    (bodyPosition.movementPattern === 'restless' ? 0.3 : 0) +
    (handMovement.thresholdStatus === 'exceeded' ? 0.3 : 0)
  ));

  // Calculate fatigue indicators (based on declining trends)
  const fatigueIndicators = Math.min(1, (
    (headGaze.trend === 'declining' ? 0.4 : 0) +
    (taskTiming.pacing === 'slow' ? 0.3 : 0) +
    (1 - taskTiming.consistencyScore) * 0.3
  ));

  // Determine progress trend
  let progressTrend: 'improving' | 'stable' | 'declining' = 'stable';
  if (headGaze.trend === 'improving' && objectInteraction.accuracyScore >= 0.7) {
    progressTrend = 'improving';
  } else if (headGaze.trend === 'declining' || frustrationIndicators > 0.6) {
    progressTrend = 'declining';
  }

  return {
    sessionScore,
    engagementLevel,
    frustrationIndicators,
    fatigueIndicators,
    progressTrend,
  };
}

// Main function to analyze VR session data
export function analyzeVRSessionData(
  sessionData: VRSessionData,
  dominantHandPreference: 'left' | 'right' | 'ambidextrous' = 'right'
): VRAnalyzedMetrics {
  const thresholds = { ...DEFAULT_THRESHOLDS, ...sessionData.customThresholds };
  const { telemetryFrames, stepEvents, startTime, endTime } = sessionData;

  const headGaze = analyzeHeadGaze(telemetryFrames, thresholds);
  const bodyPosition = analyzeBodyPosition(telemetryFrames, thresholds);
  const handMovement = analyzeHandMovement(telemetryFrames, thresholds, dominantHandPreference);
  const objectInteraction = analyzeObjectInteraction(telemetryFrames, stepEvents, thresholds);
  const taskTiming = analyzeTaskTiming(stepEvents, startTime, endTime, thresholds);
  const overallMetrics = calculateOverallMetrics(headGaze, bodyPosition, handMovement, objectInteraction, taskTiming);

  return {
    headGaze,
    bodyPosition,
    handMovement,
    objectInteraction,
    taskTiming,
    overallMetrics,
    correlations: detectCorrelations(headGaze, bodyPosition, handMovement, objectInteraction, taskTiming)
  };
}

// Correlations Analysis (Mathematical Rule-Based)
function detectCorrelations(
  headGaze: VRAnalyzedMetrics['headGaze'],
  bodyPosition: VRAnalyzedMetrics['bodyPosition'],
  handMovement: VRAnalyzedMetrics['handMovement'],
  objectInteraction: VRAnalyzedMetrics['objectInteraction'],
  taskTiming: VRAnalyzedMetrics['taskTiming']
): VRAnalyzedMetrics['correlations'] {
  const patterns: string[] = [];

  // 1. Sensory Overload Detection
  // Rule: High Restlessness (Body/Hand) + Low Focus (Gaze)
  const isRestless = bodyPosition.movementPattern === 'restless' || handMovement.thresholdStatus === 'exceeded';
  const lowFocus = headGaze.attentionScore < 0.5;
  const sensoryOverload = isRestless && lowFocus;
  if (sensoryOverload) {
    patterns.push('Sensory Overload (Restlessness + Low Focus)');
  }

  // 2. Boredom Detection
  // Rule: High Accuracy + Fast Pacing (Too Fast)
  const highAccuracy = objectInteraction.accuracyScore > 0.9;
  const fastPacing = taskTiming.pacing === 'too_fast' || (taskTiming.averageStepTime < 5000 && objectInteraction.accuracyScore > 0.8);
  const boredom = highAccuracy && fastPacing;
  if (boredom) {
    patterns.push('Task Boredom (High Mastery + Fast Pace)');
  }

  // 3. Cognitive Fatigue Detection
  // Rule: Declining Focus + (Slowing Pace OR Declining Accuracy)
  const decliningFocus = headGaze.trend === 'declining';
  const performanceDrop = taskTiming.pacing === 'slow' || objectInteraction.thresholdStatus === 'warning';
  const fatigue = decliningFocus && performanceDrop;
  if (fatigue) {
    patterns.push('Cognitive Fatigue (Declining Attention + Performance)');
  }

  // 4. Specific Motor Control Issues (vs Cognitive)
  // Rule: High Focus + Low Precision/Stability
  const highFocus = headGaze.attentionScore > 0.7;
  const lowMotorControl = objectInteraction.accuracyScore < 0.5 || bodyPosition.stabilityScore < 0.5;
  const motorControl = highFocus && lowMotorControl;
  if (motorControl) {
    patterns.push('Pure Motor Challenge (Good Focus + Low Stability)');
  }

  return {
    sensoryOverload,
    boredom,
    fatigue,
    motorControl,
    detectedPatterns: patterns
  };
}

// Generate insights from analyzed metrics
export function generateVRInsights(metrics: VRAnalyzedMetrics): string[] {
  const insights: string[] = [];

  // Head gaze insights
  if (metrics.headGaze.thresholdStatus === 'exceeded') {
    insights.push(`⚠️ Head gaze deviation (${metrics.headGaze.averageDegreeDeviation.toFixed(1)}°) exceeds threshold - consider simplifying visual environment`);
  } else if (metrics.headGaze.attentionScore >= 0.8) {
    insights.push(`✅ Excellent attention focus maintained (${(metrics.headGaze.timeInFocus).toFixed(0)}% time in focus)`);
  }
  if (metrics.headGaze.trend === 'declining') {
    insights.push(`📉 Attention declining over session - may indicate fatigue`);
  }

  // Body position insights
  if (metrics.bodyPosition.movementPattern === 'restless') {
    insights.push(`🔄 Restless body movement detected - consider shorter sessions or movement breaks`);
  } else if (metrics.bodyPosition.stabilityScore >= 0.8) {
    insights.push(`✅ Stable body positioning throughout session`);
  }

  // Hand movement insights
  insights.push(`🖐️ Dominant hand: ${metrics.handMovement.dominantHand} (${metrics.handMovement.dominantHandUsage.toFixed(0)}% usage)`);
  if (metrics.handMovement.thresholdStatus === 'exceeded') {
    insights.push(`⚠️ Excessive hand movement detected - possible frustration or sensory seeking`);
  }

  // Object interaction insights
  if (metrics.objectInteraction.accuracyScore >= 0.8) {
    insights.push(`✅ High placement accuracy (${(metrics.objectInteraction.accuracyScore * 100).toFixed(0)}%)`);
  } else if (metrics.objectInteraction.accuracyScore < 0.5) {
    insights.push(`⚠️ Low placement accuracy - consider increasing snap tolerance or providing more guidance`);
  }

  // Timing insights
  if (metrics.taskTiming.pacing === 'too_fast') {
    insights.push(`⚡ Task completion very fast - verify comprehension or increase challenge`);
  } else if (metrics.taskTiming.pacing === 'slow') {
    insights.push(`🐢 Slow task completion - consider simplifying steps or adding more prompts`);
  } else if (metrics.taskTiming.pacing === 'variable') {
    insights.push(`📊 Inconsistent pacing - some steps may be more challenging than others`);
  }

  // Overall insights
  insights.push(`📊 Session Score: ${metrics.overallMetrics.sessionScore.toFixed(0)}/100`);
  insights.push(`🎯 Engagement Level: ${metrics.overallMetrics.engagementLevel}`);

  if (metrics.overallMetrics.frustrationIndicators > 0.6) {
    insights.push(`😤 High frustration indicators detected - recommend break or difficulty adjustment`);
  }
  if (metrics.overallMetrics.fatigueIndicators > 0.6) {
    insights.push(`😴 Fatigue indicators present - consider ending session or taking break`);
  }

  return insights;
}

// Parse and validate uploaded VR JSON data
export function parseVRSessionData(jsonData: unknown): VRSessionData | null {
  try {
    const data = jsonData as VRSessionData;

    // Validate required fields
    if (!data.sessionId || !data.studentId || !data.taskType) {
      console.error('Missing required session fields');
      return null;
    }

    if (!data.startTime || !data.endTime) {
      console.error('Missing timestamp data');
      return null;
    }

    if (!Array.isArray(data.telemetryFrames) || data.telemetryFrames.length === 0) {
      console.error('Missing or empty telemetry frames');
      return null;
    }

    if (!Array.isArray(data.stepEvents)) {
      data.stepEvents = [];
    }

    return data;
  } catch (error) {
    console.error('Error parsing VR session data:', error);
    return null;
  }
}

// Convert VR analytics to AI Agent input format
export function convertToAIAgentInput(
  sessionData: VRSessionData,
  analyzedMetrics: VRAnalyzedMetrics,
  studentId: string,
  neurodiversityType: string
): import('../types/student').AIAgentInput {
  return {
    student: {
      id: studentId,
      profile: {
        neurodiversityType: neurodiversityType as import('../types/student').NeurodiversityType,
      },
    },
    currentSession: {
      sessionId: sessionData.sessionId,
      duration: analyzedMetrics.taskTiming.totalDuration,
      currentTask: sessionData.taskType,
      currentStep: analyzedMetrics.taskTiming.stepDurations.length,
      totalSteps: sessionData.stepEvents.filter(e => e.type === 'step_start').length || 6,
      recentTelemetry: sessionData.telemetryFrames.slice(-10),
      aggregatedMetrics: {
        avgAttentionScore: analyzedMetrics.headGaze.attentionScore,
        avgStabilityScore: analyzedMetrics.bodyPosition.stabilityScore,
        completionRate: analyzedMetrics.objectInteraction.successfulPlacements /
          Math.max(1, analyzedMetrics.objectInteraction.totalAttempts),
        errorCount: analyzedMetrics.objectInteraction.totalAttempts -
          analyzedMetrics.objectInteraction.successfulPlacements,
        avgStepTimeMs: analyzedMetrics.taskTiming.averageStepTime,
        frustrationIndicators: analyzedMetrics.overallMetrics.frustrationIndicators,
        engagementTrend: analyzedMetrics.overallMetrics.progressTrend === 'stable' ? 'steady' : analyzedMetrics.overallMetrics.progressTrend,
      },
    },
    currentParams: {},
  };
}
