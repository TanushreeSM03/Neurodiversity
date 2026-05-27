import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { completeOnboarding, UserRole } from '../services/auth';
import { 
  Brain, User, Building, Phone, ChevronRight, ChevronLeft, 
  Users, Heart, Stethoscope, CheckCircle 
} from 'lucide-react';

interface OnboardingData {
  name: string;
  role: UserRole;
  organization: string;
  phone: string;
}

const roles = [
  { 
    value: 'therapist' as UserRole, 
    label: 'Therapist', 
    icon: Stethoscope,
    description: 'I work with neurodiverse students professionally'
  },
  { 
    value: 'parent' as UserRole, 
    label: 'Parent/Guardian', 
    icon: Heart,
    description: 'I am a parent or guardian of a neurodiverse student'
  },
  { 
    value: 'admin' as UserRole, 
    label: 'Administrator', 
    icon: Users,
    description: 'I manage the training program'
  },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    name: '',
    role: 'parent',
    organization: '',
    phone: '',
  });

  const handleSubmit = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      await completeOnboarding(user.uid, data);
      await refreshProfile();
      navigate('/dashboard');
    } catch (error) {
      console.error('Onboarding error:', error);
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return data.name.trim().length >= 2;
    if (step === 2) return data.role;
    if (step === 3) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome to NeuroVR</h1>
          <p className="text-gray-600 mt-1">Let's set up your profile</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s < step ? 'bg-primary-600 text-white' :
                s === step ? 'bg-primary-600 text-white' :
                'bg-gray-200 text-gray-500'
              }`}>
                {s < step ? <CheckCircle className="w-5 h-5" /> : s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-1 mx-1 ${s < step ? 'bg-primary-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="card">
          {/* Step 1: Name */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900">What's your name?</h2>
                <p className="text-gray-600 mt-1">This will be displayed on your profile</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={data.name}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                    className="input-field pl-10"
                    placeholder="John Doe"
                    autoFocus
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Role Selection */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900">What's your role?</h2>
                <p className="text-gray-600 mt-1">This helps us personalize your experience</p>
              </div>
              
              <div className="space-y-3">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    onClick={() => setData({ ...data, role: role.value })}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      data.role === role.value
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        data.role === role.value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
                      }`}>
                        <role.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{role.label}</h3>
                        <p className="text-sm text-gray-500">{role.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Additional Info */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900">Almost done!</h2>
                <p className="text-gray-600 mt-1">Add optional details to complete your profile</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization (Optional)
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={data.organization}
                      onChange={(e) => setData({ ...data, organization: e.target.value })}
                      className="input-field pl-10"
                      placeholder="School, clinic, or organization"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      value={data.phone}
                      onChange={(e) => setData({ ...data, phone: e.target.value })}
                      className="input-field pl-10"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Profile Summary</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-gray-500">Name:</span> {data.name}</p>
                  <p><span className="text-gray-500">Role:</span> {roles.find(r => r.value === data.role)?.label}</p>
                  {data.organization && (
                    <p><span className="text-gray-500">Organization:</span> {data.organization}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="btn-secondary flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="btn-primary flex items-center gap-2"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary flex items-center gap-2"
              >
                {loading ? 'Completing...' : 'Complete Setup'}
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
