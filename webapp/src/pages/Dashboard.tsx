import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Activity, Calendar, Trophy, ArrowUp, Star,
  Brain, Zap, Clock, Target, Play, FileText, Sparkles,
  Heart, Award, Rocket, Gift, TrendingUp, Medal, Crown
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { getStudentsByUser, startSession } from '../services/students';
import { StudentProfile } from '../types/student';
import { useGameTelemetry } from '../hooks/useGameTelemetry';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Connect to real-time (mocked) telemetry
  const { telemetry } = useGameTelemetry(activeSessionId);

  useEffect(() => {
    async function loadData() {
      if (user) {
        try {
          const userStudents = await getStudentsByUser(user.uid);
          setStudents(userStudents);
        } catch (error) {
          console.error('Failed to load students:', error);
        } finally {
          setLoading(false);
        }
      }
    }
    loadData();
  }, [user]);

  const handleStartSession = async (studentId: string) => {
    try {
      const id = await startSession(studentId);
      setActiveSessionId(id);
    } catch (err) {
      console.error("Failed to start session", err);
      alert("Could not start session.");
    }
  };

  // Mock data for charts
  const performanceData = [
    { day: 'Mon', attention: 65, stability: 40, fun: 80 },
    { day: 'Tue', attention: 59, stability: 55, fun: 75 },
    { day: 'Wed', attention: 80, stability: 60, fun: 90 },
    { day: 'Thu', attention: 81, stability: 75, fun: 85 },
    { day: 'Fri', attention: 76, stability: 85, fun: 95 },
    { day: 'Sat', attention: 85, stability: 90, fun: 88 },
    { day: 'Sun', attention: 90, stability: 88, fun: 92 },
  ];

  // Achievement badges mock data
  const achievements = [
    { id: 1, name: 'First Steps', emoji: '👶', unlocked: true, color: 'from-green-400 to-emerald-500' },
    { id: 2, name: 'Quick Learner', emoji: '⚡', unlocked: true, color: 'from-yellow-400 to-orange-500' },
    { id: 3, name: 'Pizza Master', emoji: '🍕', unlocked: true, color: 'from-red-400 to-pink-500' },
    { id: 4, name: 'Burger Pro', emoji: '🍔', unlocked: false, color: 'from-orange-400 to-amber-500' },
    { id: 5, name: 'Sandwich Star', emoji: '🥪', unlocked: false, color: 'from-blue-400 to-cyan-500' },
    { id: 6, name: 'Super Focus', emoji: '🎯', unlocked: true, color: 'from-purple-400 to-pink-500' },
  ];

  const StatCard = ({ icon: Icon, label, value, trend, emoji, gradient, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 100 }}
      whileHover={{ scale: 1.05, y: -5 }}
      className={`stat-card bg-gradient-to-br ${gradient} relative group cursor-pointer`}
    >
      <div className="absolute inset-0 bg-black/20 rounded-3xl" />
      <div className="absolute top-0 right-0 text-6xl opacity-20 -mt-2 -mr-2 group-hover:scale-125 transition-transform duration-500">
        {emoji}
      </div>
      <div className="relative z-10">
        <div className="mb-4 inline-flex p-3 rounded-2xl bg-white/20 backdrop-blur-sm">
          <Icon className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-4xl font-black text-white mb-1 drop-shadow-lg">{value}</h3>
        <p className="text-white/80 font-semibold mb-2">{label}</p>
        {trend && (
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-white/20 rounded-full text-white text-sm font-bold">
            <ArrowUp className="w-4 h-4" />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="absolute inset-0 rounded-3xl shimmer opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
  );

  return (
    <Layout>
      <div className="space-y-10">
        {/* Welcome Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 p-8 shadow-2xl"
        >
          <div className="absolute inset-0 confetti-bg opacity-50" />
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="inline-block mb-4"
              >
                <span className="text-6xl emoji-bounce inline-block">👋</span>
              </motion.div>
              <h1 className="text-4xl lg:text-5xl font-black text-white mb-3 drop-shadow-lg">
                Welcome back, {profile?.name?.split(' ')[0]}! 
              </h1>
              <p className="text-xl text-white/90 font-medium">
                Your students are showing <span className="font-black text-yellow-300 text-glow-yellow">+12% improvement</span> this week! 🚀
              </p>
              <div className="flex flex-wrap gap-3 mt-4 justify-center lg:justify-start">
                <span className="badge badge-gold">
                  <Crown className="w-4 h-4" /> Top Performer
                </span>
                <span className="badge badge-purple">
                  <Zap className="w-4 h-4" /> 5 Day Streak
                </span>
                <span className="badge badge-green">
                  <Heart className="w-4 h-4" /> Caring Coach
                </span>
              </div>
            </div>
            <div className="flex gap-4">
              <Link to="/students/new" className="btn-secondary flex items-center gap-2 text-lg">
                <Users className="w-5 h-5" />
                Add Student ➕
              </Link>
              <button
                className="btn-sunny flex items-center gap-2 text-lg"
                onClick={() => students.length > 0 && handleStartSession(students[0].id)}
                disabled={students.length === 0}
              >
                <Play className="w-5 h-5" />
                Start Practice 🎮
              </button>
            </div>
          </div>
        </motion.div>

        {/* Live Telemetry Banner */}
        {activeSessionId && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="card-rainbow border-2 border-green-500/50 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 via-emerald-400 to-green-500 animate-pulse" />
            <div className="flex items-center justify-between mb-6 pt-2">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-ping absolute inset-0" />
                  <div className="w-4 h-4 bg-red-500 rounded-full relative shadow-lg shadow-red-500/50" />
                </div>
                <h3 className="text-2xl font-black text-white flex items-center gap-2">
                  🎮 Live Session Active
                  <span className="badge badge-green text-sm">Recording</span>
                </h3>
              </div>
              <span className="font-mono text-2xl text-green-400 font-bold">
                {telemetry ? `${(telemetry.timestamp / 1000).toFixed(1)}s` : 'Connecting...'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-5 border border-purple-500/30">
                <div className="flex items-center gap-2 text-purple-300 mb-2">
                  <Brain className="w-5 h-5" />
                  <span className="font-bold">Attention</span>
                </div>
                <div className="text-4xl font-black text-white mb-2">
                  {telemetry ? Math.round(telemetry.metrics.attentionScore * 100) : 0}%
                </div>
                <div className="progress-bar">
                  <motion.div
                    animate={{ width: `${(telemetry?.metrics.attentionScore || 0) * 100}%` }}
                    className="progress-fill bg-gradient-to-r from-purple-500 to-pink-500"
                  />
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-5 border border-green-500/30">
                <div className="flex items-center gap-2 text-green-300 mb-2">
                  <Target className="w-5 h-5" />
                  <span className="font-bold">Stability</span>
                </div>
                <div className="text-4xl font-black text-white mb-2">
                  {telemetry ? Math.round(telemetry.metrics.stabilityScore * 100) : 0}%
                </div>
                <div className="progress-bar">
                  <motion.div
                    animate={{ width: `${(telemetry?.metrics.stabilityScore || 0) * 100}%` }}
                    className="progress-fill bg-gradient-to-r from-green-500 to-emerald-500"
                  />
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-5 border border-blue-500/30">
                <div className="flex items-center gap-2 text-blue-300 mb-2">
                  <Rocket className="w-5 h-5" />
                  <span className="font-bold">Current Task</span>
                </div>
                <div className="text-xl font-bold text-white truncate">
                  {telemetry?.gameState.stepName || 'Initializing...'}
                </div>
                <p className="text-blue-300 text-sm mt-2">Step {telemetry?.gameState.currentStepIndex || 0} of {telemetry?.gameState.totalSteps || 6}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            icon={Users} 
            label="Total Students" 
            value={students.length} 
            trend="+2 new" 
            emoji="👨‍🎓" 
            gradient="from-blue-500 via-blue-600 to-cyan-500"
            delay={0.1} 
          />
          <StatCard 
            icon={Activity} 
            label="Sessions This Week" 
            value="24" 
            trend="+5 more" 
            emoji="🎯" 
            gradient="from-green-500 via-emerald-500 to-teal-500"
            delay={0.2} 
          />
          <StatCard 
            icon={Clock} 
            label="Training Hours" 
            value="12.5h" 
            trend="Top 10%" 
            emoji="⏱️" 
            gradient="from-purple-500 via-violet-500 to-pink-500"
            delay={0.3} 
          />
          <StatCard 
            icon={Trophy} 
            label="Goals Reached" 
            value="8" 
            trend="Amazing!" 
            emoji="🏆" 
            gradient="from-yellow-500 via-orange-500 to-red-500"
            delay={0.4} 
          />
        </div>

        {/* Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card-glow"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-black text-white flex items-center gap-3">
              <span className="text-3xl">🏅</span> Achievements Unlocked
            </h3>
            <span className="badge badge-gold">
              <Medal className="w-4 h-4" /> 4 / 6 Earned
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {achievements.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.6 + i * 0.1, type: "spring" }}
                whileHover={{ scale: 1.1, rotate: 5 }}
                className={`relative p-4 rounded-2xl text-center transition-all duration-300 cursor-pointer
                  ${achievement.unlocked 
                    ? `bg-gradient-to-br ${achievement.color} shadow-lg` 
                    : 'bg-gray-700/50 grayscale opacity-50'
                  }`}
              >
                <span className="text-4xl block mb-2">{achievement.emoji}</span>
                <p className="text-sm font-bold text-white">{achievement.name}</p>
                {achievement.unlocked && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                    <Star className="w-4 h-4 text-yellow-900 fill-yellow-900" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Charts & Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2 card-glow min-h-[450px]"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3">
                <span className="text-2xl">📈</span> Weekly Progress
              </h3>
              <select className="bg-white/10 border-2 border-white/20 text-sm rounded-xl px-4 py-2 text-white font-bold outline-none hover:bg-white/20 transition-colors cursor-pointer">
                <option>Last 7 Days</option>
                <option>Last Month</option>
              </select>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorAttention" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e117ff" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#e117ff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorStability" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFun" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4a" vertical={false} />
                  <XAxis dataKey="day" stroke="#6B7280" tick={{ fill: '#9CA3AF', fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#6B7280" tick={{ fill: '#9CA3AF', fontWeight: 'bold' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      borderColor: '#2d2d4a', 
                      borderRadius: '16px', 
                      color: '#fff',
                      fontWeight: 'bold',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
                    }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="attention" stroke="#e117ff" strokeWidth={3} fillOpacity={1} fill="url(#colorAttention)" name="🧠 Attention" />
                  <Area type="monotone" dataKey="stability" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorStability)" name="🎯 Stability" />
                  <Area type="monotone" dataKey="fun" stroke="#fbbf24" strokeWidth={3} fillOpacity={1} fill="url(#colorFun)" name="😊 Engagement" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
                <span className="text-sm font-bold text-gray-300">🧠 Attention</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-500" />
                <span className="text-sm font-bold text-gray-300">🎯 Stability</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500" />
                <span className="text-sm font-bold text-gray-300">😊 Engagement</span>
              </div>
            </div>
          </motion.div>

          {/* Recent Students List */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="space-y-6"
          >
            <div className="card-glow h-full">
              <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                <span className="text-2xl">⭐</span> Recent Students
              </h3>

              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">Loading...</p>
                  </div>
                ) : students.slice(0, 4).map((student, i) => (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/20 transition-all cursor-pointer group border border-white/10"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:shadow-purple-500/30 transition-shadow">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-white group-hover:text-primary-300 transition-colors">{student.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-medium">
                          Age {student.age}
                        </span>
                        <span className="text-xs text-gray-500">•</span>
                        <span className="text-xs text-gray-400">Student</span>
                      </div>
                    </div>
                    <Link 
                      to={`/students/${student.id}/reports`} 
                      className="p-3 hover:bg-white/20 rounded-xl text-gray-400 hover:text-white transition-all"
                    >
                      <FileText className="w-5 h-5" />
                    </Link>
                  </motion.div>
                ))}

                {students.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <span className="text-6xl block mb-4">📚</span>
                    <p className="text-gray-400 font-medium mb-4">No students yet!</p>
                    <Link to="/students/new" className="btn-primary inline-flex items-center gap-2">
                      Add Your First Student ✨
                    </Link>
                  </div>
                )}
              </div>

              {students.length > 0 && (
                <Link 
                  to="/students" 
                  className="block mt-6 text-center py-3 rounded-xl bg-white/5 hover:bg-white/10 text-primary-400 font-bold transition-all"
                >
                  View All Students →
                </Link>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Link to="/students/new" className="card-glow p-8 text-center hover:scale-105 transition-transform group">
            <span className="text-5xl block mb-4 group-hover:scale-125 transition-transform">➕</span>
            <h3 className="text-xl font-black text-white mb-2">Add New Student</h3>
            <p className="text-gray-400">Register a new learner</p>
          </Link>
          <Link to="/reports" className="card-glow p-8 text-center hover:scale-105 transition-transform group">
            <span className="text-5xl block mb-4 group-hover:scale-125 transition-transform">📊</span>
            <h3 className="text-xl font-black text-white mb-2">View Reports</h3>
            <p className="text-gray-400">Check detailed analytics</p>
          </Link>
          <Link to="/sessions/live" className="card-glow p-8 text-center hover:scale-105 transition-transform group">
            <span className="text-5xl block mb-4 group-hover:scale-125 transition-transform">🎮</span>
            <h3 className="text-xl font-black text-white mb-2">Live Sessions</h3>
            <p className="text-gray-400">Monitor active training</p>
          </Link>
        </motion.div>
      </div>
    </Layout>
  );
}
