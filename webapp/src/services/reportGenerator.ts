import { AIAgentInput, AIAgentOutput, StudentProfile, TrainingReport, ReportSummary } from '../types/student';

// Generate AI recommendations based on student profile and session data
export function generateAIRecommendations(input: AIAgentInput): AIAgentOutput {
  const { student, currentSession, historicalPatterns } = input;
  const profile = student.profile;
  const metrics = currentSession.aggregatedMetrics;

  // Determine prompting method based on modalities
  const promptingMethods: ('image' | 'animation' | 'voice' | 'text' | 'character')[] = [];
  const modalities = profile.modalities || [];

  if (modalities.includes('visual_learner')) {
    promptingMethods.push('image', 'animation');
  }
  if (modalities.includes('auditory_learner')) {
    promptingMethods.push('voice');
  }
  if (modalities.includes('kinesthetic_learner')) {
    promptingMethods.push('character', 'animation');
  }
  if (promptingMethods.length === 0) {
    promptingMethods.push('voice', 'image'); // Default
  }

  // Determine voice settings based on neurodiversity type
  let voiceTone = 3;
  let voiceNature: 'simple' | 'moderate' | 'detailed' = 'simple';
  let voiceSpeed = 1.0;

  switch (profile.neurodiversityType) {
    case 'autism_spectrum':
      voiceTone = 2; // Softer
      voiceNature = 'simple';
      voiceSpeed = 0.85;
      break;
    case 'adhd':
      voiceTone = 3;
      voiceNature = 'simple';
      voiceSpeed = 1.1; // Slightly faster to maintain engagement
      break;
    case 'anxiety':
      voiceTone = 1; // Very soft
      voiceNature = 'simple';
      voiceSpeed = 0.8;
      break;
    case 'intellectual_disability':
      voiceTone = 2;
      voiceNature = 'simple';
      voiceSpeed = 0.7;
      break;
  }

  // Adjust based on frustration indicators
  if (metrics.frustrationIndicators && metrics.frustrationIndicators > 0.6) {
    voiceTone = Math.max(1, voiceTone - 1);
    voiceSpeed = Math.max(0.6, voiceSpeed - 0.1);
  }

  // Environment settings
  let clutterLevel = 2;
  let ambientType = 'bakery_ambience';
  let ambientVolume = 0.3;

  if (modalities.includes('sensory_sensitivity_high')) {
    clutterLevel = 1;
    ambientType = 'silence';
    ambientVolume = 0;
  }

  // Check dislikes
  if (profile.dislikes?.some(d => d.toLowerCase().includes('loud') || d.toLowerCase().includes('noise'))) {
    ambientVolume = 0.1;
  }

  // Gameplay settings based on attention and stability
  let snapTolerance = 0.15;
  let hintDelay = 8000;
  let errorTolerance = 3;

  if (metrics.avgAttentionScore !== undefined && metrics.avgAttentionScore < 0.5) {
    hintDelay = 5000; // Show hints faster
  }

  if (metrics.avgStabilityScore !== undefined && metrics.avgStabilityScore < 0.5) {
    snapTolerance = 0.25; // More forgiving
  }

  // Historical adjustments
  if (historicalPatterns?.peakPerformanceConditions?.taskDifficulty === 'easy') {
    snapTolerance = Math.min(0.3, snapTolerance + 0.05);
    errorTolerance = Math.min(5, errorTolerance + 1);
  }

  // Generate insights
  const insights: AIAgentOutput['insights'] = [];

  if (metrics.avgAttentionScore !== undefined && metrics.avgAttentionScore < 0.4) {
    insights.push({
      category: 'attention',
      observation: 'Student showing signs of distraction. Consider simplifying visual environment.',
      severity: 'note'
    });
  }

  if (metrics.frustrationIndicators && metrics.frustrationIndicators > 0.7) {
    insights.push({
      category: 'emotional',
      observation: 'High frustration detected. Recommend taking a break or reducing task difficulty.',
      severity: 'concern'
    });
  }

  if (metrics.completionRate && metrics.completionRate > 0.8) {
    insights.push({
      category: 'progress',
      observation: 'Excellent progress! Student completing tasks efficiently.',
      severity: 'info'
    });
  }

  // Determine confidence and priority
  let confidence = 0.75;
  let priority: 'low' | 'medium' | 'high' | 'critical' = 'medium';

  if (metrics.frustrationIndicators && metrics.frustrationIndicators > 0.8) {
    priority = 'high';
    confidence = 0.85;
  }

  if (historicalPatterns && Object.keys(historicalPatterns).length > 3) {
    confidence = Math.min(0.95, confidence + 0.1);
  }

  // Build reasoning
  const reasoningParts: string[] = [];
  reasoningParts.push(`Based on ${profile.neurodiversityType?.replace('_', ' ') || 'standard'} profile.`);

  if (metrics.avgAttentionScore !== undefined) {
    reasoningParts.push(`Attention score: ${(metrics.avgAttentionScore * 100).toFixed(0)}%.`);
  } else {
    reasoningParts.push('Generating baseline configuration based on profile analysis.');
    confidence = 0.70; // Slightly lower confidence without session data
  }

  if (metrics.frustrationIndicators !== undefined) {
    reasoningParts.push(`Frustration level: ${(metrics.frustrationIndicators * 100).toFixed(0)}%.`);
  }
  if (profile.likes?.length) {
    reasoningParts.push(`Incorporating student preferences.`);
  }

  return {
    timestamp: Date.now(),
    confidence,
    reasoning: reasoningParts.join(' '),
    priority,
    parameters: {
      prompting: {
        method: [...new Set(promptingMethods)],
        voice: {
          enabled: promptingMethods.includes('voice'),
          nature: voiceNature,
          tone: voiceTone,
          type: 'directive',
          gender: 'neutral',
          language: 'en',
          voiceProfile: 'generic_calm',
          speed: voiceSpeed
        },
        text: {
          enabled: true,
          nature: voiceNature,
          fontSize: 'large',
          showDuration: 0
        },
        image: {
          enabled: promptingMethods.includes('image'),
          showCompletionPreview: true,
          showStepPreview: true
        },
        animation: {
          enabled: promptingMethods.includes('animation'),
          showProcess: true,
          speed: voiceSpeed,
          loopCount: 2
        },
        character: {
          enabled: promptingMethods.includes('character'),
          withVoice: true,
          withText: false,
          emotionStyle: 'encouraging',
          actionSpeed: voiceSpeed,
          characterType: 'robot'
        }
      },
      environment: {
        clutterLevel,
        lighting: {
          brightness: 1.0,
          warmth: 0.6
        },
        ambient: {
          type: ambientType,
          volume: ambientVolume
        }
      },
      gameplay: {
        snapTolerance,
        highlightTarget: true,
        highlightIntensity: 0.8,
        showGuidePath: metrics.avgAttentionScore !== undefined && metrics.avgAttentionScore < 0.6,
        guidePathStyle: 'arrow',
        autoProgressDelay: 2000,
        encouragementFrequency: 'medium',
        errorTolerance,
        hintDelay
      },
      timing: {
        suggestBreakIn: 600000, // 10 minutes
        maxStepTime: 60000,
        pauseOnError: false,
        sessionTimeLimit: 1800000 // 30 minutes
      }
    },
    actions: metrics.frustrationIndicators && metrics.frustrationIndicators > 0.7
      ? [{ type: 'suggest_break', payload: { duration: 120000 } }]
      : [],
    insights
  };
}

// Generate report summary from input/output
export function generateReportSummary(
  input: AIAgentInput,
  output: AIAgentOutput
): ReportSummary {
  const metrics = input.currentSession.aggregatedMetrics;
  const stepsCompleted = input.currentSession.currentStep;
  const totalSteps = input.currentSession.totalSteps || 6;

  // Determine overall performance
  let overallPerformance: ReportSummary['overallPerformance'] = 'fair';
  const completionRate = metrics.completionRate || (stepsCompleted / totalSteps);
  const avgAttention = metrics.avgAttentionScore || 0.5;

  if (completionRate >= 0.9 && avgAttention >= 0.7) {
    overallPerformance = 'excellent';
  } else if (completionRate >= 0.7 && avgAttention >= 0.5) {
    overallPerformance = 'good';
  } else if (completionRate < 0.5 || avgAttention < 0.3) {
    overallPerformance = 'needs_support';
  }

  // Key observations
  const keyObservations: string[] = [];

  if (avgAttention >= 0.7) {
    keyObservations.push('Maintained good attention throughout the session');
  } else if (avgAttention < 0.4) {
    keyObservations.push('Showed signs of distraction during the session');
  }

  if (metrics.avgStabilityScore && metrics.avgStabilityScore >= 0.7) {
    keyObservations.push('Demonstrated stable hand movements');
  } else if (metrics.avgStabilityScore && metrics.avgStabilityScore < 0.4) {
    keyObservations.push('Hand movements showed instability - may benefit from larger targets');
  }

  if (metrics.errorCount !== undefined) {
    if (metrics.errorCount <= 2) {
      keyObservations.push('Made very few errors during task completion');
    } else if (metrics.errorCount > 5) {
      keyObservations.push(`Made ${metrics.errorCount} errors - task difficulty may need adjustment`);
    }
  }

  // Recommendations from AI insights
  const recommendations: string[] = [];
  output.insights?.forEach(insight => {
    if (insight.severity === 'concern') {
      recommendations.push(insight.observation);
    }
  });

  // Add recommendations based on parameters
  if (output.parameters.gameplay?.snapTolerance && output.parameters.gameplay.snapTolerance > 0.2) {
    recommendations.push('Consider using larger snap tolerance to reduce frustration');
  }
  if (output.parameters.prompting?.voice?.speed && output.parameters.prompting.voice.speed < 0.8) {
    recommendations.push('Slower instruction pace recommended for better comprehension');
  }

  // Areas of improvement
  const areasOfImprovement: string[] = [];
  if (avgAttention < 0.6) {
    areasOfImprovement.push('Attention and focus');
  }
  if (metrics.avgStabilityScore && metrics.avgStabilityScore < 0.6) {
    areasOfImprovement.push('Fine motor control');
  }
  if (completionRate < 0.7) {
    areasOfImprovement.push('Task completion');
  }

  // Strengths
  const strengths: string[] = [];
  if (avgAttention >= 0.7) {
    strengths.push('Good attention span');
  }
  if (metrics.avgStabilityScore && metrics.avgStabilityScore >= 0.7) {
    strengths.push('Steady hand control');
  }
  if (metrics.engagementTrend === 'improving') {
    strengths.push('Shows improvement during session');
  }
  if (completionRate >= 0.8) {
    strengths.push('High task completion rate');
  }

  return {
    sessionDuration: input.currentSession.duration,
    taskCompleted: completionRate >= 1.0,
    stepsCompleted,
    totalSteps,
    overallPerformance,
    keyObservations,
    recommendations: recommendations.length > 0 ? recommendations : ['Continue with current approach'],
    areasOfImprovement: areasOfImprovement.length > 0 ? areasOfImprovement : ['Making good progress overall'],
    strengths: strengths.length > 0 ? strengths : ['Willingness to engage with training']
  };
}

// Parse uploaded JSON file
export function parseTrainingData(jsonData: unknown): AIAgentInput | null {
  try {
    const data = jsonData as AIAgentInput;

    // Validate required fields
    if (!data.student?.id || !data.student?.profile?.neurodiversityType) {
      console.error('Missing required student data');
      return null;
    }

    if (!data.currentSession?.currentTask || data.currentSession?.duration === undefined) {
      console.error('Missing required session data');
      return null;
    }

    if (!data.currentParams) {
      data.currentParams = {};
    }

    return data;
  } catch (error) {
    console.error('Error parsing training data:', error);
    return null;
  }
}

// Export report as JSON
export function exportReportAsJSON(report: TrainingReport): string {
  return JSON.stringify(report, null, 2);
}

// Export output for Unity
export function exportForUnity(output: AIAgentOutput): string {
  return JSON.stringify({
    timestamp: output.timestamp,
    confidence: output.confidence,
    parameters: output.parameters,
    actions: output.actions
  }, null, 2);
}
