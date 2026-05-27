import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getStudent, getStudentReports, saveTrainingReport } from '../services/students';
import { generateReportSummary, parseTrainingData, exportReportAsJSON, exportForUnity } from '../services/reportGenerator';
import { generateAIReportWithGemini } from '../services/geminiAI';
import {
  parseVRSessionData,
  analyzeVRSessionData,
  generateVRInsights,
  convertToAIAgentInput,
  VRSessionData,
  VRAnalyzedMetrics
} from '../services/vrDataAnalytics';
import { StudentProfile, TrainingReport, AIAgentInput, AIAgentOutput } from '../types/student';
import Layout from '../components/layout/Layout';
import {
  ArrowLeft, Download, FileText, Brain,
  AlertCircle, TrendingUp, Clock, Target,
  Zap, ChevronDown, ChevronUp, RefreshCw,
  Trophy, Gamepad2
} from 'lucide-react';

export default function StudentReports() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [reports, setReports] = useState<TrainingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [uploadedData, setUploadedData] = useState<AIAgentInput | null>(null);
  const [generatedOutput, setGeneratedOutput] = useState<AIAgentOutput | null>(null);
  const [generatedReport, setGeneratedReport] = useState<TrainingReport | null>(null);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [vrSessionData, setVrSessionData] = useState<VRSessionData | null>(null);
  const [vrAnalytics, setVrAnalytics] = useState<VRAnalyzedMetrics | null>(null);
  const [vrInsights, setVrInsights] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, [studentId]);

  const loadData = async () => {
    if (!studentId) return;
    setLoading(true);
    try {
      const [studentData, reportsData] = await Promise.all([
        getStudent(studentId),
        getStudentReports(studentId)
      ]);
      setStudent(studentData);
      setReports(reportsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setVrSessionData(null);
    setVrAnalytics(null);
    setVrInsights([]);

    try {
      const text = await file.text();
      const json = JSON.parse(text);

      // 1. Check if it's a comprehensive Training Report (re-importing a report)
      if (json.input && json.output && json.summary) {
        // It looks like a TrainingReport
        setUploadedData(json.input);
        setGeneratedReport(json);
        // If the report has cached analytics, we could ideally restore them, 
        // but for now we load the report state required for viewing.
        return;
      }

      // 2. Try parsing as VR session data (New Telemetry Format)
      const vrData = parseVRSessionData(json);
      if (vrData) {
        setVrSessionData(vrData);

        // Analyze VR data with threshold comparisons
        const analytics = analyzeVRSessionData(vrData, student?.dominantHand || 'right');
        setVrAnalytics(analytics);

        // Generate insights from analytics
        const insights = generateVRInsights(analytics);
        setVrInsights(insights);

        // Convert to AI Agent input format
        const aiInput = convertToAIAgentInput(
          vrData,
          analytics,
          student?.id || '',
          student?.neurodiversityType || 'autism_spectrum'
        );
        setUploadedData(aiInput);
        setGeneratedOutput(null);
        setGeneratedReport(null);
        return;
      }

      // 3. Fall back to legacy Training Data format (AIAgentInput)
      const parsed = parseTrainingData(json);

      if (!parsed) {
        console.error('JSON Check Failed:', {
          isReport: !!(json.input && json.output),
          isVRData: !!(json.telemetryFrames),
          isTrainingData: !!(json.currentSession)
        });
        setError('Invalid file format. Please upload a VR Session JSON or a previously generated Report JSON.');
        return;
      }

      setUploadedData(parsed);
      setGeneratedOutput(null);
      setGeneratedReport(null);
    } catch (err) {
      console.error('Error parsing file:', err);
      setError('Failed to parse JSON file. Please ensure it is valid JSON.');
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGenerateReport = async () => {
    if (!uploadedData || !student) return;

    setGenerating(true);
    setError(null);

    try {
      // Merge student profile with uploaded data
      const enrichedInput: AIAgentInput = {
        ...uploadedData,
        student: {
          id: student.id,
          profile: {
            neurodiversityType: student.neurodiversityType,
            modalities: student.modalities?.learningStyle?.map(s =>
              s === 'visual' ? 'visual_learner' :
                s === 'auditory' ? 'auditory_learner' :
                  s === 'kinesthetic' ? 'kinesthetic_learner' : s
            ),
            likes: student.likes,
            dislikes: student.dislikes,
            age: student.age,
            previousSessions: reports.length,
            therapistNotes: student.notes
          }
        }
      };

      // Generate AI recommendations using Gemini with VR analytics
      const output = await generateAIReportWithGemini(enrichedInput, student, vrAnalytics || undefined);
      setGeneratedOutput(output);

      // Generate report summary
      const summary = generateReportSummary(enrichedInput, output);

      // Create full report
      const report: TrainingReport = {
        id: crypto.randomUUID(),
        studentId: student.id,
        sessionId: uploadedData.currentSession.sessionId || crypto.randomUUID(),
        generatedAt: new Date(),
        input: enrichedInput,
        output,
        summary
      };

      setGeneratedReport(report);

      // Save to Firestore
      await saveTrainingReport(report);

      // Refresh reports list
      const updatedReports = await getStudentReports(student.id);
      setReports(updatedReports);

    } catch (err) {
      console.error('Error generating report:', err);
      setError('Failed to generate report. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateBaseline = async () => {
    if (!student) return;
    setGenerating(true);
    setError(null);
    setUploadedData(null); // Clear manual upload if any

    try {
      // Create a baseline "Assessment" input structure
      const baselineInput: AIAgentInput = {
        student: {
          id: student.id,
          profile: {
            neurodiversityType: student.neurodiversityType,
            modalities: student.modalities?.learningStyle?.map(s =>
              s === 'visual' ? 'visual_learner' :
                s === 'auditory' ? 'auditory_learner' :
                  s === 'kinesthetic' ? 'kinesthetic_learner' : s
            ),
            likes: student.likes,
            dislikes: student.dislikes,
            age: student.age,
            previousSessions: 0,
            therapistNotes: student.notes
          }
        },
        currentSession: {
          sessionId: crypto.randomUUID(),
          duration: 0,
          currentTask: 'burger_assembly', // Default task for baseline
          currentStep: 0,
          totalSteps: 6,
          aggregatedMetrics: {
            completionRate: 0,
            engagementTrend: 'steady'
          }
        },
        currentParams: {}
      };

      // Generate AI recommendations from profile using Gemini
      const output = await generateAIReportWithGemini(baselineInput, student);
      setGeneratedOutput(output);

      // Generate summary
      const summary = generateReportSummary(baselineInput, output);
      summary.overallPerformance = 'fair'; // Default for baseline
      summary.keyObservations = ['Baseline assessment generated from student profile', 'No active session data recorded yet'];

      const report: TrainingReport = {
        id: crypto.randomUUID(),
        studentId: student.id,
        sessionId: baselineInput.currentSession.sessionId || crypto.randomUUID(),
        generatedAt: new Date(),
        input: baselineInput,
        output,
        summary
      };

      setGeneratedReport(report);
      await saveTrainingReport(report);

      // Update reports list
      const updatedReports = await getStudentReports(student.id);
      setReports(updatedReports);

    } catch (err) {
      console.error('Error generating baseline:', err);
      setError('Failed to generate baseline plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportReport = (report: TrainingReport) => {
    const json = exportReportAsJSON(report);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${report.studentId}-${new Date(report.generatedAt).toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportForUnity = (output: AIAgentOutput) => {
    const json = exportForUnity(output);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unity-params-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'excellent': return 'bg-green-100 text-green-700 border border-green-200';
      case 'good': return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'fair': return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'needs_support': return 'bg-red-100 text-red-700 border border-red-200';
      default: return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const getPerformanceEmoji = (performance: string) => {
    switch (performance) {
      case 'excellent': return '🏆';
      case 'good': return '⭐';
      case 'fair': return '👍';
      case 'needs_support': return '💪';
      default: return '📊';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-500 text-base">Loading reports...</p>
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-slate-500 text-lg mb-4">Student not found</p>
          <Link to="/students" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" /> Back to Students
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <button
            onClick={() => navigate('/students')}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-800">
              {student.name}'s Reports
            </h1>
            <p className="text-slate-500">Training reports and AI recommendations</p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <span className="badge badge-primary">
              <Trophy className="w-4 h-4" /> {reports.length} Reports
            </span>
          </div>
        </motion.div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Generate New Report
          </h2>

          <div className="space-y-4">
            {/* Actions Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Manual Upload - Glassmorphic */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center h-full group"
                style={{
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 197, 253, 0.12) 100%)',
                  border: '2px dashed rgba(59, 130, 246, 0.3)',
                  backdropFilter: 'blur(8px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(147, 197, 253, 0.2) 100%)';
                  e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 197, 253, 0.12) 100%)';
                  e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)';
                }}
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors"
                     style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(96, 165, 250, 0.15) 100%)' }}>
                  <Download className="w-6 h-6 text-primary-600" />
                </div>
                <p className="text-slate-800 font-medium mb-1">
                  {uploadedData
                    ? <span className="text-green-600">✓ Data Loaded</span>
                    : 'Upload Session JSON'
                  }
                </p>
                <p className="text-sm text-slate-500">VR session or report file</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </motion.div>

              {/* Auto Generate Baseline - Glassmorphic Green */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                onClick={handleGenerateBaseline}
                disabled={generating || !!uploadedData}
                className="rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center h-full group disabled:opacity-50"
                style={{
                  background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(74, 222, 128, 0.12) 100%)',
                  border: '2px dashed rgba(34, 197, 94, 0.3)',
                  backdropFilter: 'blur(8px)'
                }}
                onMouseEnter={(e) => {
                  if (!generating && !uploadedData) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.18) 0%, rgba(74, 222, 128, 0.2) 100%)';
                    e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(74, 222, 128, 0.12) 100%)';
                  e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                }}
              >
                {generating ? (
                  <RefreshCw className="w-6 h-6 text-green-600 animate-spin mb-3" />
                ) : (
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors"
                       style={{ background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(74, 222, 128, 0.15) 100%)' }}>
                    <Brain className="w-6 h-6 text-green-600" />
                  </div>
                )}
                <p className="text-slate-800 font-medium mb-1">
                  {generating ? 'Analyzing...' : 'Create Initial Plan'}
                </p>
                <p className="text-sm text-slate-500">Generate AI baseline from profile</p>
              </motion.button>
            </div>

            {/* Download Sample Links */}
            <div className="text-center space-x-4">
              <a
                href="/sample-vr-session.json"
                download="sample-vr-session.json"
                className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-all"
              >
                <Download className="w-4 h-4" />
                Download VR session sample
              </a>
              <span className="text-slate-300">|</span>
              <a
                href="/sample-training-data.json"
                download="sample-training-data.json"
                className="text-sm text-slate-600 hover:text-slate-700 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-all"
              >
                <Download className="w-4 h-4" />
                Download legacy sample
              </a>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </motion.div>
            )}

            {/* Uploaded Data Preview */}
            {uploadedData && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-50 rounded-xl p-4 border border-slate-200"
              >
                <h3 className="font-medium text-slate-800 mb-3">
                  Session Data Loaded
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="metric-card-blue">
                    <p className="text-slate-500 text-xs mb-1">Task</p>
                    <p className="font-medium text-slate-800 capitalize">{uploadedData.currentSession.currentTask.replace('_', ' ')}</p>
                  </div>
                  <div className="metric-card-blue">
                    <p className="text-slate-500 text-xs mb-1">Duration</p>
                    <p className="font-medium text-slate-800">{Math.round(uploadedData.currentSession.duration / 60000)} min</p>
                  </div>
                  <div className="metric-card-blue">
                    <p className="text-slate-500 text-xs mb-1">Step</p>
                    <p className="font-medium text-slate-800">{uploadedData.currentSession.currentStep} / {uploadedData.currentSession.totalSteps || '?'}</p>
                  </div>
                  <div className="metric-card-blue">
                    <p className="text-slate-500 text-xs mb-1">Attention</p>
                    <p className="font-medium text-slate-800">{uploadedData.currentSession.aggregatedMetrics.avgAttentionScore
                      ? `${(uploadedData.currentSession.aggregatedMetrics.avgAttentionScore * 100).toFixed(0)}%`
                      : 'N/A'}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* VR Analytics Dashboard - Glassmorphic */}
            {vrAnalytics && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
              >
                <h3 className="font-semibold text-slate-800 mb-4">
                  VR Analytics Dashboard
                </h3>

                {/* Overall Score - Glassmorphic */}
                <div className="mb-4 rounded-xl p-4 text-center"
                     style={{
                       background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.15) 100%)',
                       border: '1px solid rgba(59, 130, 246, 0.2)',
                       backdropFilter: 'blur(8px)'
                     }}>
                  <p className="text-slate-500 text-sm mb-1">Session Score</p>
                  <p className="text-4xl font-bold text-primary-600">{vrAnalytics.overallMetrics.sessionScore.toFixed(0)}<span className="text-xl text-slate-400">/100</span></p>
                  <p className={`text-sm mt-1 font-medium ${vrAnalytics.overallMetrics.engagementLevel === 'high' ? 'text-green-600' :
                    vrAnalytics.overallMetrics.engagementLevel === 'moderate' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                    {vrAnalytics.overallMetrics.engagementLevel.toUpperCase()} Engagement
                  </p>
                </div>

                {/* VR Metrics Grid - Glassmorphic */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
                  {/* Head Gaze */}
                  <div className={`rounded-lg p-3 ${vrAnalytics.headGaze.thresholdStatus === 'within' ? 'metric-card-success' :
                    vrAnalytics.headGaze.thresholdStatus === 'warning' ? 'metric-card-warning' : 'metric-card-danger'
                    }`}>
                    <p className="text-slate-500 text-xs mb-1">Head Gaze</p>
                    <p className="font-semibold text-slate-800">{vrAnalytics.headGaze.averageDegreeDeviation.toFixed(1)}°</p>
                    <p className="text-xs text-slate-500">Focus: {vrAnalytics.headGaze.timeInFocus.toFixed(0)}%</p>
                    <p className={`text-xs mt-1 font-medium ${vrAnalytics.headGaze.trend === 'improving' ? 'text-green-600' :
                      vrAnalytics.headGaze.trend === 'declining' ? 'text-red-600' : 'text-slate-500'
                      }`}>{vrAnalytics.headGaze.trend}</p>
                  </div>

                  {/* Body Position */}
                  <div className={`rounded-lg p-3 ${vrAnalytics.bodyPosition.thresholdStatus === 'within' ? 'metric-card-success' :
                    vrAnalytics.bodyPosition.thresholdStatus === 'warning' ? 'metric-card-warning' : 'metric-card-danger'
                    }`}>
                    <p className="text-slate-500 text-xs mb-1">Body Position</p>
                    <p className="font-semibold text-slate-800">{vrAnalytics.bodyPosition.averageDistance.toFixed(2)}m</p>
                    <p className="text-xs text-slate-500">Stability: {(vrAnalytics.bodyPosition.stabilityScore * 100).toFixed(0)}%</p>
                    <p className={`text-xs mt-1 font-medium ${vrAnalytics.bodyPosition.movementPattern === 'stable' ? 'text-green-600' :
                      vrAnalytics.bodyPosition.movementPattern === 'restless' ? 'text-red-600' : 'text-yellow-600'
                      }`}>{vrAnalytics.bodyPosition.movementPattern}</p>
                  </div>

                  {/* Hand Movement */}
                  <div className={`rounded-lg p-3 ${vrAnalytics.handMovement.thresholdStatus === 'within' ? 'metric-card-success' :
                    vrAnalytics.handMovement.thresholdStatus === 'warning' ? 'metric-card-warning' : 'metric-card-danger'
                    }`}>
                    <p className="text-slate-500 text-xs mb-1">Hand Movement</p>
                    <p className="font-semibold text-slate-800 capitalize">{vrAnalytics.handMovement.dominantHand}</p>
                    <p className="text-xs text-slate-500">Usage: {vrAnalytics.handMovement.dominantHandUsage.toFixed(0)}%</p>
                    <p className="text-xs text-slate-500">Coord: {(vrAnalytics.handMovement.coordinationScore * 100).toFixed(0)}%</p>
                  </div>

                  {/* Object Interaction */}
                  <div className={`rounded-lg p-3 ${vrAnalytics.objectInteraction.thresholdStatus === 'within' ? 'metric-card-success' :
                    vrAnalytics.objectInteraction.thresholdStatus === 'warning' ? 'metric-card-warning' : 'metric-card-danger'
                    }`}>
                    <p className="text-slate-500 text-xs mb-1">Object Accuracy</p>
                    <p className="font-semibold text-slate-800">{(vrAnalytics.objectInteraction.accuracyScore * 100).toFixed(0)}%</p>
                    <p className="text-xs text-slate-500">{vrAnalytics.objectInteraction.successfulPlacements}/{vrAnalytics.objectInteraction.totalAttempts} placed</p>
                    <p className="text-xs text-slate-500">Avg: {vrAnalytics.objectInteraction.averageDistanceToTarget.toFixed(2)}m</p>
                  </div>

                  {/* Task Timing */}
                  <div className={`rounded-lg p-3 ${vrAnalytics.taskTiming.thresholdStatus === 'within' ? 'metric-card-success' :
                    vrAnalytics.taskTiming.thresholdStatus === 'warning' ? 'metric-card-warning' : 'metric-card-danger'
                    }`}>
                    <p className="text-slate-500 text-xs mb-1">Task Timing</p>
                    <p className="font-semibold text-slate-800">{(vrAnalytics.taskTiming.averageStepTime / 1000).toFixed(1)}s</p>
                    <p className="text-xs text-slate-500">per step avg</p>
                    <p className={`text-xs mt-1 font-medium ${vrAnalytics.taskTiming.pacing === 'optimal' ? 'text-green-600' :
                      vrAnalytics.taskTiming.pacing === 'variable' ? 'text-yellow-600' : 'text-orange-600'
                      }`}>{vrAnalytics.taskTiming.pacing}</p>
                  </div>
                </div>

                {/* Frustration & Fatigue Indicators - Glassmorphic */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="glass-card-light">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-600 text-sm">Frustration Level</span>
                      <span className={`text-sm font-medium ${vrAnalytics.overallMetrics.frustrationIndicators > 0.6 ? 'text-red-600' :
                        vrAnalytics.overallMetrics.frustrationIndicators > 0.3 ? 'text-yellow-600' : 'text-green-600'
                        }`}>{(vrAnalytics.overallMetrics.frustrationIndicators * 100).toFixed(0)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${vrAnalytics.overallMetrics.frustrationIndicators * 100}%`,
                          background: vrAnalytics.overallMetrics.frustrationIndicators > 0.6 ? 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)' :
                            vrAnalytics.overallMetrics.frustrationIndicators > 0.3 ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)' : 
                            'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)'
                        }}
                      />
                    </div>
                  </div>
                  <div className="glass-card-light">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-600 text-sm">Fatigue Level</span>
                      <span className={`text-sm font-medium ${vrAnalytics.overallMetrics.fatigueIndicators > 0.6 ? 'text-red-600' :
                        vrAnalytics.overallMetrics.fatigueIndicators > 0.3 ? 'text-yellow-600' : 'text-green-600'
                        }`}>{(vrAnalytics.overallMetrics.fatigueIndicators * 100).toFixed(0)}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ 
                          width: `${vrAnalytics.overallMetrics.fatigueIndicators * 100}%`,
                          background: vrAnalytics.overallMetrics.fatigueIndicators > 0.6 ? 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)' :
                            vrAnalytics.overallMetrics.fatigueIndicators > 0.3 ? 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)' : 
                            'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Algorithmic Correlation Analysis - Glassmorphic */}
                {vrAnalytics.correlations && vrAnalytics.correlations.detectedPatterns.length > 0 && (
                  <div className="mb-4 glass-card-light">
                    <h4 className="text-sm font-medium text-primary-700 mb-2">
                      Algorithmic Pattern Detection
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {vrAnalytics.correlations.detectedPatterns.map((pattern: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 rounded p-2"
                             style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.08) 100%)' }}>
                          <div className="w-2 h-2 rounded-full bg-primary-500" />
                          <span className="text-slate-700 text-sm">{pattern}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* VR Insights - Glassmorphic */}
                {vrInsights.length > 0 && (
                  <div className="glass-card-light">
                    <h4 className="text-sm font-medium text-slate-700 mb-2">
                      VR Analytics Insights
                    </h4>
                    <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                      {vrInsights.map((insight, i) => (
                        <li key={i} className="text-slate-600 text-sm flex items-start gap-2">
                          <span className="text-primary-500 mt-0.5">•</span> {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {/* Generate Button */}
            {uploadedData && !generatedReport && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleGenerateReport}
                disabled={generating}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Generate AI Report
                  </>
                )}
              </motion.button>
            )}

            {/* Generated Report Preview */}
            {generatedReport && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-50 border border-green-200 rounded-xl p-5"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-800">Report Generated Successfully</h3>
                    <p className="text-green-600 text-sm">AI analysis complete</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <p className="text-sm text-slate-500 mb-1">Overall Performance</p>
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium capitalize ${getPerformanceColor(generatedReport.summary.overallPerformance)}`}>
                      {getPerformanceEmoji(generatedReport.summary.overallPerformance)} {generatedReport.summary.overallPerformance.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <p className="text-sm text-slate-500 mb-1">AI Confidence</p>
                    <p className="text-2xl font-bold text-slate-800">
                      {(generatedReport.output.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 mb-4 border border-slate-200">
                  <p className="text-sm text-slate-500 mb-2">AI Reasoning</p>
                  <p className="text-slate-700 text-sm">{generatedReport.output.reasoning}</p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleExportReport(generatedReport)}
                    className="btn-secondary flex items-center gap-2 flex-1"
                  >
                    <Download className="w-4 h-4" />
                    Export Report
                  </button>
                  <button
                    onClick={() => handleExportForUnity(generatedReport.output)}
                    className="btn-primary flex items-center gap-2 flex-1"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    Export for Unity
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Previous Reports - Glassmorphic */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card"
        >
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Previous Reports
          </h2>

          {reports.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-2">No reports yet</p>
              <p className="text-slate-400 text-sm">Upload training data to generate your first report</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * index }}
                  className="glass-card-light overflow-hidden hover:shadow-lg transition-all"
                >
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer transition-colors"
                    onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(96, 165, 250, 0.15) 100%)' }}>
                        <FileText className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 capitalize">
                          {report.input.currentSession.currentTask.replace('_', ' ')}
                        </p>
                        <p className="text-sm text-slate-500">
                          {new Date(report.generatedAt).toLocaleDateString()} at {new Date(report.generatedAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getPerformanceColor(report.summary.overallPerformance)}`}>
                        {report.summary.overallPerformance.replace('_', ' ')}
                      </span>
                      {expandedReport === report.id ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>

                  {expandedReport === report.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="border-t border-blue-100/50 p-4"
                      style={{ background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(239, 246, 255, 0.5) 100%)' }}
                    >
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                        <div className="metric-card-blue">
                          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                            <Clock className="w-3 h-3" />
                            Duration
                          </div>
                          <p className="font-semibold text-slate-800">{Math.round(report.summary.sessionDuration / 60000)} min</p>
                        </div>
                        <div className="metric-card-blue">
                          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                            <Target className="w-3 h-3" />
                            Steps
                          </div>
                          <p className="font-semibold text-slate-800">{report.summary.stepsCompleted} / {report.summary.totalSteps}</p>
                        </div>
                        <div className="metric-card-blue">
                          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                            <Zap className="w-3 h-3" />
                            Confidence
                          </div>
                          <p className="font-semibold text-slate-800">{(report.output.confidence * 100).toFixed(0)}%</p>
                        </div>
                        <div className="metric-card-blue">
                          <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                            <TrendingUp className="w-3 h-3" />
                            Completed
                          </div>
                          <p className="font-semibold text-slate-800">{report.summary.taskCompleted ? 'Yes' : 'No'}</p>
                        </div>
                      </div>

                      {report.summary.keyObservations.length > 0 && (
                        <div className="mb-4 glass-card-light">
                          <h4 className="text-sm font-medium text-slate-700 mb-2">
                            Key Observations
                          </h4>
                          <ul className="space-y-1">
                            {report.summary.keyObservations.map((obs, i) => (
                              <li key={i} className="text-slate-600 text-sm flex items-start gap-2">
                                <span className="text-primary-500">•</span> {obs}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {report.summary.recommendations.length > 0 && (
                        <div className="mb-4 glass-card-light">
                          <h4 className="text-sm font-medium text-slate-700 mb-2">
                            Recommendations
                          </h4>
                          <ul className="space-y-1">
                            {report.summary.recommendations.map((rec, i) => (
                              <li key={i} className="text-slate-600 text-sm flex items-start gap-2">
                                <span className="text-green-500">✓</span> {rec}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex gap-3 pt-3 border-t border-blue-100/50">
                        <button
                          onClick={() => handleExportReport(report)}
                          className="btn-secondary flex items-center gap-2 text-sm"
                        >
                          <Download className="w-4 h-4" />
                          Export Report
                        </button>
                        <button
                          onClick={() => handleExportForUnity(report.output)}
                          className="btn-primary flex items-center gap-2 text-sm"
                        >
                          <Gamepad2 className="w-4 h-4" />
                          Export for Unity
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}
