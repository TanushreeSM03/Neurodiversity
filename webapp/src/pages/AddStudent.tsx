import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { createStudent } from '../services/students';
import { StudentProfile, NeurodiversityType, TherapyType } from '../types/student';
import Layout from '../components/layout/Layout';
import {
  ArrowLeft, ArrowRight, Save, User, Brain, Heart,
  AlertTriangle, Target, CheckCircle, Plus, X,
  Sparkles, Star, Trophy, Zap, Rocket, Gift
} from 'lucide-react';

const NEURODIVERSITY_OPTIONS: { value: NeurodiversityType; label: string; emoji: string }[] = [
  { value: 'autism_spectrum', label: 'Autism Spectrum', emoji: '🧩' },
  { value: 'adhd', label: 'ADHD', emoji: '⚡' },
  { value: 'dyslexia', label: 'Dyslexia', emoji: '📚' },
  { value: 'dyspraxia', label: 'Dyspraxia', emoji: '🏃' },
  { value: 'dyscalculia', label: 'Dyscalculia', emoji: '🔢' },
  { value: 'tourette', label: 'Tourette Syndrome', emoji: '💪' },
  { value: 'ocd', label: 'OCD', emoji: '🔄' },
  { value: 'anxiety', label: 'Anxiety Disorder', emoji: '🌈' },
  { value: 'sensory_processing', label: 'Sensory Processing Disorder', emoji: '🎨' },
  { value: 'intellectual_disability', label: 'Intellectual Disability', emoji: '💎' },
  { value: 'multiple', label: 'Multiple Conditions', emoji: '🌟' },
  { value: 'other', label: 'Other', emoji: '✨' },
];

const THERAPY_OPTIONS: { value: TherapyType; emoji: string }[] = [
  { value: 'ABA', emoji: '🎯' },
  { value: 'speech', emoji: '🗣️' },
  { value: 'occupational', emoji: '🖐️' },
  { value: 'physical', emoji: '🏋️' },
  { value: 'behavioral', emoji: '🧠' },
  { value: 'play', emoji: '🎮' },
  { value: 'other', emoji: '✨' },
];

const LEARNING_STYLES = [
  { value: 'visual', label: 'Visual Learner', emoji: '👁️' },
  { value: 'auditory', label: 'Auditory Learner', emoji: '👂' },
  { value: 'kinesthetic', label: 'Kinesthetic Learner', emoji: '🖐️' },
  { value: 'reading_writing', label: 'Reading/Writing', emoji: '📖' },
];

export default function AddStudent() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [newLike, setNewLike] = useState('');
  const [newDislike, setNewDislike] = useState('');
  const [newCalming, setNewCalming] = useState('');

  const [formData, setFormData] = useState<Partial<StudentProfile>>({
    name: '',
    age: 12,
    neurodiversityType: 'autism_spectrum',
    neurodiversityDetails: '',
    modalities: {
      learningStyle: [],
      communicationPreference: 'verbal',
      routinePreference: 'moderate',
      sensorySensitivity: {
        visual: 'typical',
        auditory: 'typical',
        tactile: 'typical',
      },
      attentionSpan: 'moderate',
      motorSkills: {
        grossMotor: 'typical',
        fineMotor: 'typical',
      },
      socialMotivation: 'moderate',
    },
    likes: [],
    dislikes: [],
    triggers: [],
    calmingStrategies: [],
    reinforcementPreferences: {
      preferredType: 'verbal_praise',
      specificRewards: [],
    },
    dominantHand: 'right',
    languagePreference: 'en',
    currentTherapies: [],
    goals: [],
    notes: '',
  });

  const updateFormData = (field: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateModalities = (field: string, value: unknown) => {
    setFormData(prev => ({
      ...prev,
      modalities: { ...prev.modalities!, [field]: value }
    }));
  };

  const addItem = (field: 'likes' | 'dislikes' | 'calmingStrategies', item: string) => {
    if (!item.trim()) return;
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), item.trim()]
    }));
  };

  const removeItem = (field: 'likes' | 'dislikes' | 'calmingStrategies', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index)
    }));
  };

  const toggleLearningStyle = (style: string) => {
    const current = formData.modalities?.learningStyle || [];
    const updated = current.includes(style as never)
      ? current.filter(s => s !== style)
      : [...current, style as never];
    updateModalities('learningStyle', updated);
  };

  const toggleTherapy = (therapy: TherapyType) => {
    const current = formData.currentTherapies || [];
    const updated = current.includes(therapy)
      ? current.filter(t => t !== therapy)
      : [...current, therapy];
    updateFormData('currentTherapies', updated);
  };

  const handleSubmit = async () => {
    if (!user || !profile) {
      alert("Authentication error: User profile not loaded. Please try refreshing the page.");
      return;
    }

    setSaving(true);
    try {
      // Sanitize input to remove undefined/empty values which Firestore dislikes
      const studentPayload: any = { ...formData };

      // Ensure required objects exist
      if (!studentPayload.modalities) studentPayload.modalities = {};
      if (!studentPayload.modalities.sensorySensitivity) studentPayload.modalities.sensorySensitivity = { visual: 'typical', auditory: 'typical', tactile: 'typical' };
      if (!studentPayload.modalities.motorSkills) studentPayload.modalities.motorSkills = { grossMotor: 'typical', fineMotor: 'typical' };

      await createStudent({
        ...studentPayload,
        assignedTo: user.uid,
        createdBy: {
          id: user.uid,
          role: profile.role as 'parent' | 'therapist' | 'admin',
          name: profile.name || 'Unknown User',
        },
      });

      // Navigate on success
      navigate('/students');
    } catch (error: any) {
      console.error('Error creating student:', error);
      alert(`Failed to save student: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <span className="text-3xl">👤</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">Basic Information</h2>
                <p className="text-gray-400">Let's get to know this amazing learner! 🌟</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">👤 Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateFormData('name', e.target.value)}
                  className="input-field"
                  placeholder="What's their name?"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">🎂 Age *</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => updateFormData('age', parseInt(e.target.value))}
                  className="input-field"
                  min={10}
                  max={25}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">🧩 Neurodiversity Type *</label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {NEURODIVERSITY_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateFormData('neurodiversityType', opt.value)}
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 text-left
                      ${formData.neurodiversityType === opt.value
                        ? 'border-primary-500 bg-primary-500/20 shadow-lg shadow-primary-500/20'
                        : 'border-[#2d2d4a] hover:border-primary-500/50 hover:bg-white/5'
                      }`}
                  >
                    <span className="text-2xl block mb-2">{opt.emoji}</span>
                    <span className={`text-sm font-bold ${formData.neurodiversityType === opt.value ? 'text-primary-300' : 'text-gray-300'}`}>
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">📝 Additional Details</label>
              <textarea
                value={formData.neurodiversityDetails}
                onChange={(e) => updateFormData('neurodiversityDetails', e.target.value)}
                className="input-field"
                rows={3}
                placeholder="Any special notes about their condition..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">✋ Dominant Hand</label>
                <div className="flex gap-3">
                  {['right', 'left', 'ambidextrous'].map(hand => (
                    <button
                      key={hand}
                      type="button"
                      onClick={() => updateFormData('dominantHand', hand)}
                      className={`flex-1 p-4 rounded-2xl border-2 transition-all capitalize font-bold
                        ${formData.dominantHand === hand
                          ? 'border-green-500 bg-green-500/20 text-green-300'
                          : 'border-[#2d2d4a] text-gray-400 hover:border-green-500/50'
                        }`}
                    >
                      {hand === 'right' ? '👉' : hand === 'left' ? '👈' : '🤲'} {hand}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">🌍 Language</label>
                <select
                  value={formData.languagePreference}
                  onChange={(e) => updateFormData('languagePreference', e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="en">🇬🇧 English</option>
                  <option value="es">🇪🇸 Spanish</option>
                  <option value="hi">🇮🇳 Hindi</option>
                  <option value="ta">🇮🇳 Tamil</option>
                </select>
              </div>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                <span className="text-3xl">🧠</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">Learning Profile</h2>
                <p className="text-gray-400">How does this superstar learn best? 🌈</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">📚 Learning Style</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {LEARNING_STYLES.map(style => (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => toggleLearningStyle(style.value)}
                    className={`p-5 rounded-2xl border-2 transition-all duration-300 text-center
                      ${formData.modalities?.learningStyle?.includes(style.value as never)
                        ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/20'
                        : 'border-[#2d2d4a] hover:border-purple-500/50 hover:bg-white/5'
                      }`}
                  >
                    <span className="text-3xl block mb-2">{style.emoji}</span>
                    <span className={`text-sm font-bold ${formData.modalities?.learningStyle?.includes(style.value as never) ? 'text-purple-300' : 'text-gray-300'}`}>
                      {style.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">🗣️ Communication</label>
                <select
                  value={formData.modalities?.communicationPreference}
                  onChange={(e) => updateModalities('communicationPreference', e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="verbal">💬 Verbal</option>
                  <option value="nonverbal">🤫 Nonverbal</option>
                  <option value="mixed">🔀 Mixed</option>
                  <option value="aac_device">📱 AAC Device</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">📅 Routine Preference</label>
                <select
                  value={formData.modalities?.routinePreference}
                  onChange={(e) => updateModalities('routinePreference', e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="strict">📋 Strict Routine</option>
                  <option value="moderate">⚖️ Moderate</option>
                  <option value="flexible">🌊 Flexible</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">🎨 Sensory Sensitivity</label>
              <div className="grid grid-cols-3 gap-4">
                {(['visual', 'auditory', 'tactile'] as const).map(sense => (
                  <div key={sense} className="bg-white/5 rounded-2xl p-4 border border-[#2d2d4a]">
                    <label className="block text-xs text-gray-400 mb-2 capitalize font-bold">
                      {sense === 'visual' ? '👁️' : sense === 'auditory' ? '👂' : '🖐️'} {sense}
                    </label>
                    <select
                      value={formData.modalities?.sensorySensitivity?.[sense]}
                      onChange={(e) => updateModalities('sensorySensitivity', {
                        ...formData.modalities?.sensorySensitivity,
                        [sense]: e.target.value
                      })}
                      className="input-field text-sm cursor-pointer"
                    >
                      <option value="hypo">📉 Under-sensitive</option>
                      <option value="typical">➖ Typical</option>
                      <option value="hyper">📈 Over-sensitive</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">⏱️ Attention Span</label>
                <select
                  value={formData.modalities?.attentionSpan}
                  onChange={(e) => updateModalities('attentionSpan', e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="very_short">⚡ Very Short (&lt;5 min)</option>
                  <option value="short">🏃 Short (5-10 min)</option>
                  <option value="moderate">⚖️ Moderate (10-20 min)</option>
                  <option value="typical">🎯 Typical (20+ min)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">👥 Social Motivation</label>
                <select
                  value={formData.modalities?.socialMotivation}
                  onChange={(e) => updateModalities('socialMotivation', e.target.value)}
                  className="input-field cursor-pointer"
                >
                  <option value="low">🏠 Low</option>
                  <option value="moderate">⚖️ Moderate</option>
                  <option value="high">🎉 High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">💪 Motor Skills</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-2xl p-4 border border-[#2d2d4a]">
                  <label className="block text-xs text-gray-400 mb-2 font-bold">🏃 Gross Motor</label>
                  <select
                    value={formData.modalities?.motorSkills?.grossMotor}
                    onChange={(e) => updateModalities('motorSkills', {
                      ...formData.modalities?.motorSkills,
                      grossMotor: e.target.value
                    })}
                    className="input-field text-sm cursor-pointer"
                  >
                    <option value="challenged">🔴 Challenged</option>
                    <option value="developing">🟡 Developing</option>
                    <option value="typical">🟢 Typical</option>
                  </select>
                </div>
                <div className="bg-white/5 rounded-2xl p-4 border border-[#2d2d4a]">
                  <label className="block text-xs text-gray-400 mb-2 font-bold">✍️ Fine Motor</label>
                  <select
                    value={formData.modalities?.motorSkills?.fineMotor}
                    onChange={(e) => updateModalities('motorSkills', {
                      ...formData.modalities?.motorSkills,
                      fineMotor: e.target.value
                    })}
                    className="input-field text-sm cursor-pointer"
                  >
                    <option value="challenged">🔴 Challenged</option>
                    <option value="developing">🟡 Developing</option>
                    <option value="typical">🟢 Typical</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30">
                <span className="text-3xl">💚</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">Preferences & Triggers</h2>
                <p className="text-gray-400">What makes them happy and calm? 🌈</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">
                💚 Likes <span className="text-gray-500 font-normal">(things that motivate or calm)</span>
              </label>
              <div className="flex gap-3 mb-3">
                <input
                  type="text"
                  value={newLike}
                  onChange={(e) => setNewLike(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItem('likes', newLike);
                      setNewLike('');
                    }
                  }}
                  className="input-field flex-1"
                  placeholder="e.g., Music 🎵, Animals 🐱, Bright colors 🌈..."
                />
                <button
                  type="button"
                  onClick={() => {
                    addItem('likes', newLike);
                    setNewLike('');
                  }}
                  className="btn-accent px-6"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.likes?.map((like, i) => (
                  <motion.span 
                    key={i} 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-300 rounded-xl text-sm font-bold border border-green-500/30"
                  >
                    💚 {like}
                    <button onClick={() => removeItem('likes', i)} className="hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </motion.span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">
                💔 Dislikes <span className="text-gray-500 font-normal">(things to avoid)</span>
              </label>
              <div className="flex gap-3 mb-3">
                <input
                  type="text"
                  value={newDislike}
                  onChange={(e) => setNewDislike(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItem('dislikes', newDislike);
                      setNewDislike('');
                    }
                  }}
                  className="input-field flex-1"
                  placeholder="e.g., Loud noises 🔊, Flashing lights ⚡..."
                />
                <button
                  type="button"
                  onClick={() => {
                    addItem('dislikes', newDislike);
                    setNewDislike('');
                  }}
                  className="btn-primary px-6"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.dislikes?.map((dislike, i) => (
                  <motion.span 
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500/30 to-pink-500/30 text-red-300 rounded-xl text-sm font-bold border border-red-500/30"
                  >
                    💔 {dislike}
                    <button onClick={() => removeItem('dislikes', i)} className="hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </motion.span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">
                🧘 Calming Strategies <span className="text-gray-500 font-normal">(what helps when overwhelmed)</span>
              </label>
              <div className="flex gap-3 mb-3">
                <input
                  type="text"
                  value={newCalming}
                  onChange={(e) => setNewCalming(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItem('calmingStrategies', newCalming);
                      setNewCalming('');
                    }
                  }}
                  className="input-field flex-1"
                  placeholder="e.g., Deep breathing 🧘, Taking a break ☕..."
                />
                <button
                  type="button"
                  onClick={() => {
                    addItem('calmingStrategies', newCalming);
                    setNewCalming('');
                  }}
                  className="btn-ocean px-6"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.calmingStrategies?.map((strategy, i) => (
                  <motion.span 
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-300 rounded-xl text-sm font-bold border border-blue-500/30"
                  >
                    🧘 {strategy}
                    <button onClick={() => removeItem('calmingStrategies', i)} className="hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </motion.span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">🎁 Reinforcement Type</label>
              <select
                value={formData.reinforcementPreferences?.preferredType}
                onChange={(e) => updateFormData('reinforcementPreferences', {
                  ...formData.reinforcementPreferences,
                  preferredType: e.target.value
                })}
                className="input-field cursor-pointer"
              >
                <option value="verbal_praise">🗣️ Verbal Praise</option>
                <option value="visual_rewards">🏆 Visual Rewards</option>
                <option value="token_system">🪙 Token System</option>
                <option value="activity_based">🎮 Activity Based</option>
                <option value="social">👥 Social Rewards</option>
              </select>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                <span className="text-3xl">🎯</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">Therapy & Goals</h2>
                <p className="text-gray-400">Current support and training goals 🚀</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-3">💊 Current Therapies</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {THERAPY_OPTIONS.map(therapy => (
                  <button
                    key={therapy.value}
                    type="button"
                    onClick={() => toggleTherapy(therapy.value)}
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 text-center capitalize font-bold
                      ${formData.currentTherapies?.includes(therapy.value)
                        ? 'border-orange-500 bg-orange-500/20 text-orange-300 shadow-lg shadow-orange-500/20'
                        : 'border-[#2d2d4a] text-gray-400 hover:border-orange-500/50 hover:bg-white/5'
                      }`}
                  >
                    <span className="text-2xl block mb-2">{therapy.emoji}</span>
                    {therapy.value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">📝 Notes for VR Training</label>
              <textarea
                value={formData.notes}
                onChange={(e) => updateFormData('notes', e.target.value)}
                className="input-field"
                rows={4}
                placeholder="Any tips to make the VR experience better for this learner... ✨"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">🆘 Emergency Protocol</label>
              <textarea
                value={formData.emergencyProtocol}
                onChange={(e) => updateFormData('emergencyProtocol', e.target.value)}
                className="input-field"
                rows={3}
                placeholder="What to do if they become distressed during a session... 🤗"
              />
            </div>

            {/* Summary Preview */}
            <div className="bg-gradient-to-br from-primary-500/10 to-pink-500/10 rounded-2xl p-6 border border-primary-500/30">
              <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                Profile Summary
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Name</p>
                  <p className="font-bold text-white">{formData.name || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Age</p>
                  <p className="font-bold text-white">{formData.age} years</p>
                </div>
                <div>
                  <p className="text-gray-500">Type</p>
                  <p className="font-bold text-white">
                    {NEURODIVERSITY_OPTIONS.find(o => o.value === formData.neurodiversityType)?.emoji}{' '}
                    {NEURODIVERSITY_OPTIONS.find(o => o.value === formData.neurodiversityType)?.label}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Therapies</p>
                  <p className="font-bold text-white">{formData.currentTherapies?.length || 0} active</p>
                </div>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    if (step === 1) return formData.name && formData.age;
    return true;
  };

  const stepInfo = [
    { emoji: '👤', label: 'Basic Info', color: 'from-blue-500 to-cyan-500' },
    { emoji: '🧠', label: 'Learning', color: 'from-purple-500 to-pink-500' },
    { emoji: '💚', label: 'Preferences', color: 'from-green-500 to-emerald-500' },
    { emoji: '🎯', label: 'Goals', color: 'from-orange-500 to-yellow-500' },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-5 mb-8"
        >
          <button 
            onClick={() => navigate('/students')} 
            className="p-3 hover:bg-white/10 rounded-2xl text-gray-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <span className="text-3xl">✨</span> Add New Student
            </h1>
            <p className="text-gray-400 text-lg">Let's create an amazing profile! Step {step} of 4</p>
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500/20 to-pink-500/20 rounded-xl border border-primary-500/30">
            <Rocket className="w-5 h-5 text-primary-400" />
            <span className="text-primary-300 font-bold">{Math.round((step / 4) * 100)}% Complete</span>
          </div>
        </motion.div>

        {/* Progress */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-3 mb-10"
        >
          {stepInfo.map((info, i) => {
            const s = i + 1;
            const isCompleted = s < step;
            const isCurrent = s === step;
            return (
              <React.Fragment key={s}>
                <button
                  onClick={() => s < step && setStep(s)}
                  disabled={s > step}
                  className={`flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 flex-1
                    ${isCurrent 
                      ? `bg-gradient-to-r ${info.color} shadow-lg` 
                      : isCompleted 
                        ? 'bg-green-500/20 border-2 border-green-500/50 cursor-pointer hover:bg-green-500/30' 
                        : 'bg-white/5 border-2 border-[#2d2d4a] opacity-50'
                    }`}
                >
                  <span className="text-2xl">{isCompleted ? '✅' : info.emoji}</span>
                  <div className="hidden md:block text-left">
                    <p className={`text-xs ${isCurrent ? 'text-white/70' : 'text-gray-500'}`}>Step {s}</p>
                    <p className={`font-bold ${isCurrent ? 'text-white' : isCompleted ? 'text-green-300' : 'text-gray-400'}`}>
                      {info.label}
                    </p>
                  </div>
                </button>
                {s < 4 && (
                  <div className={`hidden md:block w-8 h-1 rounded-full ${s < step ? 'bg-green-500' : 'bg-[#2d2d4a]'}`} />
                )}
              </React.Fragment>
            );
          })}
        </motion.div>

        {/* Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card-glow"
        >
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between mt-10 pt-8 border-t-2 border-[#2d2d4a]">
            {step > 1 ? (
              <button 
                onClick={() => setStep(step - 1)} 
                className="btn-secondary flex items-center gap-3 text-lg"
              >
                <ArrowLeft className="w-5 h-5" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="btn-primary flex items-center gap-3 text-lg"
              >
                Continue <ArrowRight className="w-5 h-5" /> 🚀
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={saving || !canProceed()}
                className="btn-accent flex items-center gap-3 text-lg"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Student 🎉
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
