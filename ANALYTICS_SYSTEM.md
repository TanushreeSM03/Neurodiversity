# VR Data Analytics System - Mathematical Correlation Analysis

## Overview
The system now performs **pure mathematical analysis** on VR telemetry data BEFORE involving any AI. This ensures consistent, deterministic pattern detection based on hard data.

## Two-Stage Analysis Pipeline

### Stage 1: Mathematical Analytics (No AI)
**Location:** `webapp/src/services/vrDataAnalytics.ts`

#### Basic Metrics Calculated:
1. **Head Gaze Analysis**
   - Average degree deviation from expected gaze
   - Time in focus percentage
   - Attention score (0-1)
   - Trend detection (improving/stable/declining)

2. **Body Position Analysis**
   - Average distance from expected position
   - Stability score
   - Movement pattern classification

3. **Hand Movement Analysis**
   - Dominant hand detection
   - Coordination score
   - Velocity analysis

4. **Object Interaction Analysis**
   - Placement accuracy score
   - Success rate
   - Average distance to target

5. **Task Timing Analysis**
   - Step duration consistency
   - Pacing classification (too_fast/optimal/slow/variable)

#### Advanced Correlation Detection:
The system uses **mathematical rules** to detect complex behavioral patterns:

```typescript
// 1. Sensory Overload Detection
Rule: (Restless Body Movement OR Excessive Hand Movement) AND Low Focus
Result: Suggests reducing environmental stimuli

// 2. Task Boredom Detection  
Rule: High Accuracy (>90%) AND Fast Pacing (<5s per step)
Result: Suggests increasing difficulty

// 3. Cognitive Fatigue Detection
Rule: Declining Focus Trend AND (Slow Pacing OR Declining Accuracy)
Result: Suggests break or session end

// 4. Motor Control Issues Detection
Rule: High Focus (>70%) AND Low Precision (<50%)
Result: Identifies pure motor challenges (not cognitive)
```

### Stage 2: AI Agent Enhancement (Optional)
**Location:** `webapp/src/services/geminiAI.ts`

The AI receives:
- All basic metrics
- Detected correlation patterns
- Threshold violation flags

The AI then provides:
- Contextual interpretation
- Personalized recommendations
- Game parameter adjustments

## Benefits of This Approach

### 1. **Consistency**
- Same JSON file always produces same mathematical patterns
- No randomness in core analytics

### 2. **Transparency**
- Every detected pattern has a clear mathematical formula
- Therapists can verify the logic

### 3. **Speed**
- Mathematical analysis is instant
- No API calls needed for basic insights

### 4. **AI Enhancement (Not Dependency)**
- AI adds context and personalization
- System works even without AI/API key
- AI recommendations are informed by hard data

## Example Flow

```
1. Upload VR Session JSON
   ↓
2. Mathematical Analysis (Instant)
   - Calculate all 5 basic metrics
   - Apply 4 correlation rules
   - Generate threshold comparisons
   ↓
3. Display Analytics Dashboard
   - Show metrics with color-coded thresholds
   - Display detected patterns (e.g., "Sensory Overload")
   ↓
4. User Clicks "Generate AI Report"
   ↓
5. AI Agent Receives:
   - All mathematical metrics
   - Detected patterns
   - Student profile
   ↓
6. AI Provides:
   - Personalized interpretation
   - Specific parameter recommendations
   - Therapeutic insights
```

## UI Display

### Algorithmic Pattern Detection Section
Shows detected patterns with checkmarks:
- ✓ Sensory Overload (Restlessness + Low Focus)
- ✓ Cognitive Fatigue (Declining Attention + Performance)

### VR Analytics Insights Section
Shows metric-specific observations:
- "Head gaze deviation exceeds threshold"
- "High placement accuracy - task difficulty can be increased"

### AI Report Section (After Generation)
Shows AI-enhanced recommendations:
- Personalized game parameter adjustments
- Therapeutic strategies
- Progress assessment

## Key Difference from Before

**Before:**
- Upload JSON → AI analyzes everything → Get report
- Same input could produce different outputs
- Required AI for all insights

**Now:**
- Upload JSON → Math analysis (instant, consistent) → Display patterns
- User decides if they want AI enhancement
- AI receives pre-analyzed data for better recommendations
- Same input ALWAYS produces same mathematical patterns

## Testing

Upload `sample-vr-session.json` to see:
1. Instant mathematical analysis
2. Detected correlation patterns
3. Threshold-based color coding
4. Option to enhance with AI

The mathematical patterns will be identical every time you upload the same file.
