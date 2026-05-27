import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signIn } from '../../services/auth';
import { Mail, Lock, Eye, EyeOff, Brain, AlertCircle, Sparkles, Rocket, Star, Zap } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email');
      } else if (err.code === 'auth/wrong-password') {
        setError('Incorrect password');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email address');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password');
      } else {
        setError('Failed to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogin = () => {
    setEmail('admin@neurovr.test');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/2 -left-1/2 w-[1000px] h-[1000px] rounded-full bg-gradient-to-r from-purple-600/10 to-pink-600/10 blur-3xl"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/2 -right-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-green-600/10 to-blue-600/10 blur-3xl"
        />
        {/* Floating emojis */}
        <motion.div 
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-20 left-20 text-4xl opacity-30"
        >🧠</motion.div>
        <motion.div 
          animate={{ y: [20, -20, 20] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-40 right-20 text-4xl opacity-30"
        >🎮</motion.div>
        <motion.div 
          animate={{ y: [-15, 15, -15] }}
          transition={{ duration: 3.5, repeat: Infinity }}
          className="absolute bottom-40 left-40 text-4xl opacity-30"
        >⭐</motion.div>
        <motion.div 
          animate={{ y: [15, -15, 15] }}
          transition={{ duration: 4.5, repeat: Infinity }}
          className="absolute bottom-20 right-40 text-4xl opacity-30"
        >🚀</motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-3xl mb-6 shadow-2xl shadow-purple-500/40 relative group"
          >
            <Brain className="w-12 h-12 text-white relative z-10" />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-white/20 rounded-3xl"
            />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </motion.div>

          <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-3">
            NeuroVR
          </h1>
          <p className="text-gray-400 text-lg flex items-center justify-center gap-2">
            <span>✨</span> Learning Adventures Await! <span>✨</span>
          </p>
        </div>

        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-[#1a1a2e] to-[#16162a] backdrop-blur-xl border-2 border-[#2d2d4a] rounded-3xl p-8 shadow-2xl relative overflow-hidden"
        >
          {/* Rainbow border animation */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 opacity-0 group-hover:opacity-20 transition-opacity" />

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-4 bg-red-500/20 border-2 border-red-500/50 rounded-2xl text-red-300"
              >
                <span className="text-2xl">😅</span>
                {error}
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-300 ml-1 flex items-center gap-2">
                <Mail className="w-4 h-4 text-purple-400" /> Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-5"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-300 ml-1 flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" /> Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-5 pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center cursor-pointer group/check">
                <input type="checkbox" className="w-5 h-5 rounded border-2 border-purple-500 bg-transparent checked:bg-purple-500 transition-all cursor-pointer" />
                <span className="ml-3 text-sm text-gray-400 group-hover/check:text-gray-300 transition-colors">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-purple-400 hover:text-purple-300 font-bold transition-colors">
                Forgot Password? 🔑
              </Link>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 hover:from-purple-400 hover:via-pink-400 hover:to-purple-400 text-white rounded-2xl font-black text-lg shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  Let's Go! <Rocket className="w-5 h-5" /> 🎉
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-400">
              New here?{' '}
              <Link to="/signup" className="text-pink-400 hover:text-pink-300 font-black transition-colors">
                Create Account ✨
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t-2 border-[#2d2d4a]">
            <button
              type="button"
              onClick={handleTestLogin}
              className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm text-gray-400 hover:text-white transition-all flex items-center justify-center gap-2 border border-white/10"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              Quick Demo Login 🎮
            </button>
          </div>
        </motion.div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Made with 💜 for amazing learners
        </p>
      </motion.div>
    </div>
  );
}
