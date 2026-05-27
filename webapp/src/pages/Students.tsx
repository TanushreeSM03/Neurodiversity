import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getStudentsByUser, getAllStudents, deleteStudent } from '../services/students';
import { StudentProfile } from '../types/student';
import {
  Plus, Search, Filter, MoreVertical, User, Brain,
  Calendar, Trash2, Edit, Eye, FileText, ChevronDown,
  Star, Trophy, Zap, Heart, Sparkles, Medal, Target,
  Gamepad2
} from 'lucide-react';
import Layout from '../components/layout/Layout';

export default function Students() {
  const { profile, user } = useAuth();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, [profile, user]);

  const loadStudents = async () => {
    if (!profile || !user) return;
    setLoading(true);
    try {
      // Use user.uid for consistent querying
      const data = profile.role === 'admin'
        ? await getAllStudents()
        : await getStudentsByUser(user.uid);
      setStudents(data);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteStudent(id);
      setStudents(students.filter(s => s.id !== id));
      setShowDeleteModal(null);
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || student.neurodiversityType === filterType;
    return matchesSearch && matchesFilter;
  });

  const getNeurodiversityLabel = (type: string) => {
    const labels: Record<string, string> = {
      autism_spectrum: 'Autism Spectrum',
      adhd: 'ADHD',
      dyslexia: 'Dyslexia',
      dyspraxia: 'Dyspraxia',
      dyscalculia: 'Dyscalculia',
      tourette: 'Tourette',
      ocd: 'OCD',
      anxiety: 'Anxiety',
      sensory_processing: 'Sensory Processing',
      intellectual_disability: 'Intellectual Disability',
      multiple: 'Multiple',
      other: 'Other'
    };
    return labels[type] || type;
  };

  const getNeurodiversityEmoji = (type: string) => {
    const emojis: Record<string, string> = {
      autism_spectrum: '🧩',
      adhd: '⚡',
      dyslexia: '📚',
      dyspraxia: '🏃',
      dyscalculia: '🔢',
      tourette: '💪',
      ocd: '🔄',
      anxiety: '🌈',
      sensory_processing: '🎨',
      intellectual_disability: '💎',
      multiple: '🌟',
      other: '✨'
    };
    return emojis[type] || '✨';
  };

  const getNeurodiversityGradient = (type: string) => {
    const gradients: Record<string, string> = {
      autism_spectrum: 'from-blue-500 to-cyan-500',
      adhd: 'from-orange-500 to-yellow-500',
      dyslexia: 'from-purple-500 to-pink-500',
      dyspraxia: 'from-green-500 to-emerald-500',
      dyscalculia: 'from-red-500 to-orange-500',
      tourette: 'from-indigo-500 to-purple-500',
      ocd: 'from-teal-500 to-cyan-500',
      anxiety: 'from-yellow-500 to-amber-500',
      sensory_processing: 'from-pink-500 to-rose-500',
      intellectual_disability: 'from-violet-500 to-purple-500',
      multiple: 'from-gray-500 to-gray-600',
      other: 'from-slate-500 to-gray-500'
    };
    return gradients[type] || 'from-gray-500 to-gray-600';
  };

  // Mock level for students
  const getStudentLevel = (student: StudentProfile) => Math.floor(Math.random() * 10) + 1;
  const getStudentXP = (student: StudentProfile) => Math.floor(Math.random() * 500) + 100;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <div>
            <h1 className="text-4xl font-black text-white flex items-center gap-3">
              <span className="text-4xl">👨‍🎓</span> My Students
            </h1>
            <p className="text-gray-400 text-lg mt-2">Manage your amazing learners! 🌟</p>
          </div>
          <Link to="/students/new" className="btn-primary flex items-center gap-3 text-lg">
            <Plus className="w-6 h-6" />
            Add Student ✨
          </Link>
        </motion.div>

        {/* Stats Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-5 text-white">
            <div className="text-3xl font-black">{students.length}</div>
            <div className="text-blue-100 font-medium">Total Students 📚</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-5 text-white">
            <div className="text-3xl font-black">{students.filter(s => s.neurodiversityType === 'autism_spectrum').length}</div>
            <div className="text-green-100 font-medium">Active Today 🎮</div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-5 text-white">
            <div className="text-3xl font-black">85%</div>
            <div className="text-purple-100 font-medium">Avg Progress 📈</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-5 text-white">
            <div className="text-3xl font-black">12</div>
            <div className="text-yellow-100 font-medium">Goals Reached 🏆</div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card-glow"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="🔍 Search students..."
                className="input-field pl-14 text-lg"
              />
            </div>
            <div className="relative">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="appearance-none input-field pr-12 min-w-[220px] text-lg cursor-pointer"
              >
                <option value="all">🌈 All Types</option>
                <option value="autism_spectrum">🧩 Autism Spectrum</option>
                <option value="adhd">⚡ ADHD</option>
                <option value="dyslexia">📚 Dyslexia</option>
                <option value="dyspraxia">🏃 Dyspraxia</option>
                <option value="anxiety">🌈 Anxiety</option>
                <option value="sensory_processing">🎨 Sensory Processing</option>
                <option value="intellectual_disability">💎 Intellectual Disability</option>
                <option value="multiple">🌟 Multiple</option>
                <option value="other">✨ Other</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </motion.div>

        {/* Students Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <p className="text-gray-400 text-lg font-medium">Loading your students... 🚀</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-glow text-center py-16"
          >
            <span className="text-8xl block mb-6">📚</span>
            <h3 className="text-2xl font-black text-white mb-3">No students found!</h3>
            <p className="text-gray-400 text-lg mb-6">
              {searchTerm || filterType !== 'all'
                ? 'Try adjusting your search or filters 🔍'
                : "Let's add your first amazing learner! 🌟"}
            </p>
            {!searchTerm && filterType === 'all' && (
              <Link to="/students/new" className="btn-primary inline-flex items-center gap-3 text-lg">
                <Plus className="w-6 h-6" />
                Add Your First Student ✨
              </Link>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.map((student, index) => (
              <motion.div 
                key={student.id} 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="card-glow hover:shadow-2xl transition-all duration-300 relative overflow-hidden group"
              >
                {/* Background gradient based on type */}
                <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${getNeurodiversityGradient(student.neurodiversityType)}`} />
                
                <div className="flex items-start justify-between mb-5 pt-2">
                  <div className="flex items-center gap-4">
                    <div className={`relative`}>
                      <div className={`w-16 h-16 bg-gradient-to-br ${getNeurodiversityGradient(student.neurodiversityType)} rounded-2xl flex items-center justify-center shadow-lg`}>
                        <span className="text-white font-black text-2xl">
                          {student.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-xs font-black text-white border-2 border-[#1a1a2e]">
                        {getStudentLevel(student)}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-black text-xl text-white group-hover:text-primary-300 transition-colors">{student.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-400">Age {student.age}</span>
                        <span className="badge badge-purple text-xs">
                          <Zap className="w-3 h-3" />
                          {getStudentXP(student)} XP
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <button className="p-2 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    <div className="absolute right-0 top-10 bg-[#1a1a2e] rounded-2xl shadow-2xl border-2 border-[#2d2d4a] py-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
                      <Link
                        to={`/students/${student.id}`}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Eye className="w-4 h-4" /> View Details 👁️
                      </Link>
                      <Link
                        to={`/students/${student.id}/edit`}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <Edit className="w-4 h-4" /> Edit Profile ✏️
                      </Link>
                      <Link
                        to={`/students/${student.id}/reports`}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <FileText className="w-4 h-4" /> Reports 📊
                      </Link>
                      <button
                        onClick={() => setShowDeleteModal(student.id)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/20 hover:text-red-300 w-full transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Delete 🗑️
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Neurodiversity Badge */}
                  <div>
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r ${getNeurodiversityGradient(student.neurodiversityType)} text-white shadow-lg`}>
                      <span className="text-lg">{getNeurodiversityEmoji(student.neurodiversityType)}</span>
                      {getNeurodiversityLabel(student.neurodiversityType)}
                    </span>
                  </div>

                  {/* Likes */}
                  {student.likes?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-2 font-bold uppercase tracking-wider">💚 Likes</p>
                      <div className="flex flex-wrap gap-2">
                        {student.likes.slice(0, 3).map((like, i) => (
                          <span key={i} className="text-xs bg-green-500/20 text-green-300 px-3 py-1.5 rounded-lg font-medium border border-green-500/30">
                            {like}
                          </span>
                        ))}
                        {student.likes.length > 3 && (
                          <span className="text-xs text-gray-500 px-2 py-1.5">+{student.likes.length - 3} more</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Dislikes */}
                  {student.dislikes?.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-2 font-bold uppercase tracking-wider">💔 Dislikes</p>
                      <div className="flex flex-wrap gap-2">
                        {student.dislikes.slice(0, 3).map((dislike, i) => (
                          <span key={i} className="text-xs bg-red-500/20 text-red-300 px-3 py-1.5 rounded-lg font-medium border border-red-500/30">
                            {dislike}
                          </span>
                        ))}
                        {student.dislikes.length > 3 && (
                          <span className="text-xs text-gray-500 px-2 py-1.5">+{student.dislikes.length - 3} more</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="mt-6 pt-4 border-t border-[#2d2d4a] flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    {new Date(student.createdAt).toLocaleDateString()}
                  </span>
                  <Link
                    to={`/students/${student.id}/reports`}
                    className="btn-ocean py-2 px-4 text-sm flex items-center gap-2"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    Start Session
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-[#1a1a2e] to-[#16162a] rounded-3xl p-8 max-w-md w-full mx-4 border-2 border-red-500/30 shadow-2xl"
            >
              <div className="text-center mb-6">
                <span className="text-6xl block mb-4">⚠️</span>
                <h3 className="text-2xl font-black text-white mb-2">Delete Student?</h3>
                <p className="text-gray-400">
                  This action cannot be undone. All data will be permanently removed.
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="btn-secondary flex-1"
                >
                  Cancel ✋
                </button>
                <button
                  onClick={() => handleDelete(showDeleteModal)}
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-bold hover:from-red-400 hover:to-pink-400 transition-all"
                >
                  Delete 🗑️
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </Layout>
  );
}
