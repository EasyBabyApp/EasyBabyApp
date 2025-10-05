import { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Play, BarChart3, Crown, Shield } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    icon: Play,
    title: 'Track Feedings Easily',
    description: 'Start and stop feeding sessions with a single tap. Add notes and track duration automatically.',
    image: '📱',
  },
  {
    icon: BarChart3,
    title: 'View Analytics',
    description: 'Get insights into feeding patterns, durations, and intervals. Understand your baby\'s needs better.',
    image: '📊',
  },
  {
    icon: Crown,
    title: 'Unlock Premium Features',
    description: 'Upgrade to premium for advanced analytics, PDF exports, feeding reminders, and more.',
    image: '👑',
  },
  {
    icon: Shield,
    title: 'Your Privacy Matters',
    description: 'All your data is encrypted and private. We never see your feeding records. You have complete control.',
    image: '🔒',
  },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('onboarding_completed', 'true');
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('onboarding_completed', 'true');
    onComplete();
  };

  const step = steps[currentStep];
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-lg w-full border border-cyan-500/30 shadow-2xl animate-fadeIn">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? 'w-8 bg-cyan-500'
                    : index < currentStep
                    ? 'w-2 bg-cyan-500/50'
                    : 'w-2 bg-gray-700'
                }`}
                role="progressbar"
                aria-valuenow={currentStep + 1}
                aria-valuemin={1}
                aria-valuemax={steps.length}
                aria-label={`Step ${currentStep + 1} of ${steps.length}`}
              />
            ))}
          </div>
          <button
            onClick={handleSkip}
            className="text-gray-400 hover:text-cyan-400 transition-colors text-sm"
            aria-label="Skip onboarding"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-6 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full">
                <Icon className="w-16 h-16 text-cyan-400" aria-hidden="true" />
              </div>
            </div>

            <div className="text-6xl" aria-hidden="true">
              {step.image}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-3">{step.title}</h2>
              <p className="text-gray-300 leading-relaxed">{step.description}</p>
            </div>
          </div>

          <div className="flex gap-3">
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                className="flex-1 py-3 bg-gray-800/50 text-white font-medium rounded-xl hover:bg-gray-700/50 transition-all duration-300 flex items-center justify-center gap-2"
                aria-label="Previous step"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className={`py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] ${
                currentStep === 0 ? 'flex-1' : 'flex-1'
              }`}
              aria-label={currentStep === steps.length - 1 ? 'Complete onboarding' : 'Next step'}
            >
              {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-500">
              {currentStep + 1} of {steps.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
