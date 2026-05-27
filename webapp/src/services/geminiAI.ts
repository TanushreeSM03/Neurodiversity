import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIAgentInput, AIAgentOutput, StudentProfile } from "../types/student";
import { VRAnalyzedMetrics } from "./vrDataAnalytics";

// Initialize Gemini API
// Ideally this comes from env, but for local demo we might need to prompt user or use a key
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateAIReportWithGemini(
  input: AIAgentInput,
  student: StudentProfile,
  vrAnalytics?: VRAnalyzedMetrics
): Promise<AIAgentOutput> {
  // Fallback if no key
  if (!API_KEY) {
    console.warn("No Gemini API Key found. Returning simulated AI response.");
    return mockAIResponse(vrAnalytics);
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Build VR analytics context if available
    let vrContext = '';
    if (vrAnalytics) {
      vrContext = `
      VR TELEMETRY ANALYTICS (with threshold comparisons):
      
      HEAD GAZE ANALYSIS:
      - Average Deviation: ${vrAnalytics.headGaze.averageDegreeDeviation.toFixed(1)}° (Threshold: 15° for focus, 45° max)
      - Time in Focus: ${vrAnalytics.headGaze.timeInFocus.toFixed(0)}%
      - Attention Score: ${(vrAnalytics.headGaze.attentionScore * 100).toFixed(0)}%
      - Status: ${vrAnalytics.headGaze.thresholdStatus.toUpperCase()}
      - Trend: ${vrAnalytics.headGaze.trend}
      
      BODY POSITION ANALYSIS:
      - Average Distance from Expected: ${vrAnalytics.bodyPosition.averageDistance.toFixed(2)}m (Threshold: 0.1m stable, 0.5m max)
      - Stability Score: ${(vrAnalytics.bodyPosition.stabilityScore * 100).toFixed(0)}%
      - Movement Pattern: ${vrAnalytics.bodyPosition.movementPattern}
      - Status: ${vrAnalytics.bodyPosition.thresholdStatus.toUpperCase()}
      
      HAND MOVEMENT ANALYSIS:
      - Dominant Hand: ${vrAnalytics.handMovement.dominantHand}
      - Dominant Hand Usage: ${vrAnalytics.handMovement.dominantHandUsage.toFixed(0)}%
      - Average Velocity (Dominant): ${vrAnalytics.handMovement.averageVelocity.dominant.toFixed(2)} m/s
      - Coordination Score: ${(vrAnalytics.handMovement.coordinationScore * 100).toFixed(0)}%
      - Gesture Distribution: ${Object.entries(vrAnalytics.handMovement.gestureDistribution).map(([g, p]) => `${g}: ${p.toFixed(0)}%`).join(', ')}
      - Status: ${vrAnalytics.handMovement.thresholdStatus.toUpperCase()}
      
      OBJECT INTERACTION ANALYSIS:
      - Placement Accuracy: ${(vrAnalytics.objectInteraction.accuracyScore * 100).toFixed(0)}%
      - Successful Placements: ${vrAnalytics.objectInteraction.successfulPlacements}/${vrAnalytics.objectInteraction.totalAttempts}
      - Avg Distance to Target: ${vrAnalytics.objectInteraction.averageDistanceToTarget.toFixed(2)}m (Snap threshold: 0.1m)
      - Avg Time to Place: ${(vrAnalytics.objectInteraction.averageTimeToPlace / 1000).toFixed(1)}s
      - Status: ${vrAnalytics.objectInteraction.thresholdStatus.toUpperCase()}
      
      TASK TIMING ANALYSIS:
      - Total Duration: ${(vrAnalytics.taskTiming.totalDuration / 60000).toFixed(1)} minutes
      - Average Step Time: ${(vrAnalytics.taskTiming.averageStepTime / 1000).toFixed(1)}s (Optimal: 15s, Max: 60s)
      - Consistency Score: ${(vrAnalytics.taskTiming.consistencyScore * 100).toFixed(0)}%
      - Pacing: ${vrAnalytics.taskTiming.pacing}
      - Status: ${vrAnalytics.taskTiming.thresholdStatus.toUpperCase()}
      
      OVERALL METRICS:
      - Session Score: ${vrAnalytics.overallMetrics.sessionScore.toFixed(0)}/100
      - Engagement Level: ${vrAnalytics.overallMetrics.engagementLevel}
      - Frustration Indicators: ${(vrAnalytics.overallMetrics.frustrationIndicators * 100).toFixed(0)}%
      - Fatigue Indicators: ${(vrAnalytics.overallMetrics.fatigueIndicators * 100).toFixed(0)}%
      - Progress Trend: ${vrAnalytics.overallMetrics.progressTrend}
      `;
    }

    const prompt = `
      As an expert Neurodiversity Therapist and AI Agent, analyze this student profile and VR training session data to generate specific game parameter adjustments and therapeutic insights.

      STUDENT PROFILE:
      - Name: ${student.name}
      - Age: ${student.age}
      - Type: ${student.neurodiversityType}
      - Dominant Hand: ${student.dominantHand || 'right'}
      - Modalities: ${student.modalities.learningStyle.join(', ')}
      - Sensitivities: Visual=${student.modalities.sensorySensitivity.visual}, Auditory=${student.modalities.sensorySensitivity.auditory}, Tactile=${student.modalities.sensorySensitivity.tactile}
      - Motor Skills: Gross=${student.modalities.motorSkills.grossMotor}, Fine=${student.modalities.motorSkills.fineMotor}
      - Attention Span: ${student.modalities.attentionSpan}
      - Likes: ${student.likes.join(', ')}
      - Dislikes: ${student.dislikes.join(', ')}
      - Triggers: ${student.triggers.map(t => t.trigger).join(', ')}
      - Calming Strategies: ${student.calmingStrategies.join(', ')}

      CURRENT SESSION CONTEXT:
      - Task: ${input.currentSession.currentTask}
      - Duration: ${Math.round(input.currentSession.duration / 60000)} minutes
      - Steps Completed: ${input.currentSession.currentStep}/${input.currentSession.totalSteps || 6}
      - Aggregated Metrics:
        * Attention: ${input.currentSession.aggregatedMetrics.avgAttentionScore ? (input.currentSession.aggregatedMetrics.avgAttentionScore * 100).toFixed(0) + '%' : 'N/A'}
        * Stability: ${input.currentSession.aggregatedMetrics.avgStabilityScore ? (input.currentSession.aggregatedMetrics.avgStabilityScore * 100).toFixed(0) + '%' : 'N/A'}
        * Completion Rate: ${input.currentSession.aggregatedMetrics.completionRate ? (input.currentSession.aggregatedMetrics.completionRate * 100).toFixed(0) + '%' : 'N/A'}
        * Error Count: ${input.currentSession.aggregatedMetrics.errorCount || 'N/A'}
        * Frustration: ${input.currentSession.aggregatedMetrics.frustrationIndicators ? (input.currentSession.aggregatedMetrics.frustrationIndicators * 100).toFixed(0) + '%' : 'N/A'}
        * Engagement Trend: ${input.currentSession.aggregatedMetrics.engagementTrend || 'N/A'}
      ${vrContext}

      MATHEMATICAL CORRELATION ANALYSIS (Rule-Based Detection):
      ${vrAnalytics?.correlations?.detectedPatterns.length ? `
      Detected Behavioral Patterns:
      ${vrAnalytics.correlations.detectedPatterns.map((p, i) => `${i + 1}. ${p}`).join('\n      ')}
      
      Pattern Flags:
      - Sensory Overload: ${vrAnalytics.correlations.sensoryOverload ? 'YES' : 'NO'}
      - Task Boredom: ${vrAnalytics.correlations.boredom ? 'YES' : 'NO'}
      - Cognitive Fatigue: ${vrAnalytics.correlations.fatigue ? 'YES' : 'NO'}
      - Motor Control Issues: ${vrAnalytics.correlations.motorControl ? 'YES' : 'NO'}
      ` : 'No significant correlation patterns detected.'}

      ANALYSIS REQUIREMENTS:
      Based on the VR telemetry data, threshold comparisons, and mathematical correlation patterns above, provide:
      1. Detailed analysis of attention patterns based on head gaze data
      2. Motor skill assessment from hand movement and body position data
      3. Frustration and fatigue evaluation with recommended interventions
      4. Progress assessment comparing metrics against thresholds
      5. Specific game parameter adjustments for the next session
      6. Address any detected correlation patterns (Sensory Overload, Boredom, Fatigue, Motor Issues)

      OUTPUT REQUIREMENTS:
      Generate a JSON response matching the AIAgentOutput interface with:
      1. Confidence score (0.0-1.0) - higher if VR data confirms patterns
      2. Reasoning string explaining the analysis of VR metrics AND correlation patterns
      3. Priority level based on threshold violations and detected patterns
      4. Game Parameters:
         - Prompting methods (voice, visual, etc) based on attention patterns
         - Voice settings (tone, speed) based on engagement level
         - Environment settings (clutter, lighting) based on sensory needs and overload detection
         - Gameplay tolerance (snap distance based on placement accuracy, error tolerance based on frustration)
      5. Actions if immediate intervention needed (suggest_break if fatigue high, reduce_difficulty if boredom, etc)
      6. List of insights with categories: attention, motor_skills, comprehension, emotional, progress

      Respond ONLY with valid JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean code fences if present
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(cleanJson) as AIAgentOutput;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return mockAIResponse(vrAnalytics);
  }
}

function mockAIResponse(vrAnalytics?: VRAnalyzedMetrics): AIAgentOutput {
  const insights: AIAgentOutput['insights'] = [];
  let confidence = 0.85;
  let reasoning = "Simulated AI Analysis: Based on typical sensory profiles, reduced clutter and gentle voice prompting are recommended.";

  // Generate insights from VR analytics if available
  if (vrAnalytics) {
    confidence = 0.92; // Higher confidence with VR data
    reasoning = `VR Analytics Analysis: Session score ${vrAnalytics.overallMetrics.sessionScore.toFixed(0)}/100. `;

    if (vrAnalytics.headGaze.thresholdStatus === 'exceeded') {
      insights.push({
        category: 'attention',
        observation: `Head gaze deviation (${vrAnalytics.headGaze.averageDegreeDeviation.toFixed(1)}°) exceeds threshold - visual environment may be too complex`,
        severity: 'concern'
      });
      reasoning += `Attention challenges detected (${vrAnalytics.headGaze.timeInFocus.toFixed(0)}% focus time). `;
    } else if (vrAnalytics.headGaze.attentionScore >= 0.7) {
      insights.push({
        category: 'attention',
        observation: `Excellent focus maintained with ${vrAnalytics.headGaze.timeInFocus.toFixed(0)}% time on target`,
        severity: 'info'
      });
    }

    if (vrAnalytics.bodyPosition.movementPattern === 'restless') {
      insights.push({
        category: 'motor_skills',
        observation: 'Restless body movement detected - consider movement breaks or shorter sessions',
        severity: 'note'
      });
    }

    if (vrAnalytics.handMovement.coordinationScore < 0.5) {
      insights.push({
        category: 'motor_skills',
        observation: `Hand coordination score low (${(vrAnalytics.handMovement.coordinationScore * 100).toFixed(0)}%) - may benefit from larger targets`,
        severity: 'note'
      });
    }

    if (vrAnalytics.objectInteraction.accuracyScore >= 0.8) {
      insights.push({
        category: 'progress',
        observation: `High placement accuracy (${(vrAnalytics.objectInteraction.accuracyScore * 100).toFixed(0)}%) - task difficulty can be increased`,
        severity: 'info'
      });
    } else if (vrAnalytics.objectInteraction.accuracyScore < 0.5) {
      insights.push({
        category: 'motor_skills',
        observation: `Low placement accuracy (${(vrAnalytics.objectInteraction.accuracyScore * 100).toFixed(0)}%) - increase snap tolerance`,
        severity: 'concern'
      });
    }

    if (vrAnalytics.overallMetrics.frustrationIndicators > 0.6) {
      insights.push({
        category: 'emotional',
        observation: `High frustration indicators (${(vrAnalytics.overallMetrics.frustrationIndicators * 100).toFixed(0)}%) - recommend break or difficulty reduction`,
        severity: 'concern'
      });
      reasoning += `Frustration level elevated. `;
    }

    if (vrAnalytics.overallMetrics.fatigueIndicators > 0.6) {
      insights.push({
        category: 'emotional',
        observation: `Fatigue indicators present (${(vrAnalytics.overallMetrics.fatigueIndicators * 100).toFixed(0)}%) - session may be too long`,
        severity: 'note'
      });
    }

    // Add correlation pattern insights
    if (vrAnalytics.correlations?.detectedPatterns.length > 0) {
      vrAnalytics.correlations.detectedPatterns.forEach(pattern => {
        insights.push({
          category: 'progress',
          observation: `Mathematical Pattern Detected: ${pattern}`,
          severity: 'info'
        });
      });
      reasoning += `Detected ${vrAnalytics.correlations.detectedPatterns.length} behavioral pattern(s). `;
    }

    insights.push({
      category: 'progress',
      observation: `Overall session trend: ${vrAnalytics.overallMetrics.progressTrend}`,
      severity: 'info'
    });
  } else {
    insights.push({
      category: 'attention',
      observation: 'Visual prompting appears effective.',
      severity: 'info'
    });
    insights.push({
      category: 'emotional',
      observation: 'Maintained calm state during simulated evaluation.',
      severity: 'info'
    });
  }

  // Adjust parameters based on VR analytics
  const snapTolerance = vrAnalytics && vrAnalytics.objectInteraction.accuracyScore < 0.6 ? 0.25 : 0.15;
  const voiceSpeed = vrAnalytics && vrAnalytics.overallMetrics.frustrationIndicators > 0.5 ? 0.8 : 0.9;
  const clutterLevel = vrAnalytics && vrAnalytics.headGaze.thresholdStatus === 'exceeded' ? 1 : 2;

  return {
    timestamp: Date.now(),
    confidence,
    reasoning,
    priority: vrAnalytics && (vrAnalytics.overallMetrics.frustrationIndicators > 0.7 || vrAnalytics.headGaze.thresholdStatus === 'exceeded') ? 'high' : 'medium',
    parameters: {
      prompting: {
        method: ['image', 'voice'],
        voice: {
          enabled: true,
          nature: 'simple',
          tone: 2,
          type: 'directive',
          gender: 'female',
          language: 'en',
          voiceProfile: 'calm',
          speed: voiceSpeed
        }
      },
      environment: {
        clutterLevel,
        lighting: { brightness: 1.0, warmth: 0.6 },
        ambient: {
          type: 'nature',
          volume: 0.2
        }
      },
      gameplay: {
        snapTolerance,
        errorTolerance: 3,
        hintDelay: vrAnalytics && vrAnalytics.headGaze.attentionScore < 0.5 ? 4000 : 5000,
        highlightTarget: true,
        highlightIntensity: 0.8
      }
    },
    actions: vrAnalytics && vrAnalytics.overallMetrics.frustrationIndicators > 0.7
      ? [{ type: 'suggest_break', payload: { duration: 120000 } }]
      : [],
    insights
  };
}
