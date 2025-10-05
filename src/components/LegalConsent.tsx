import { useState } from 'react';
import { Shield, FileText, Heart } from 'lucide-react';

interface LegalConsentProps {
  onAccept: () => void;
  onViewPrivacy: () => void;
  onViewTerms: () => void;
}

export default function LegalConsent({ onAccept, onViewPrivacy, onViewTerms }: LegalConsentProps) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [parentalConsent, setParentalConsent] = useState(false);

  const canProceed = termsAccepted && privacyAccepted && parentalConsent;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-2xl w-full border border-cyan-500/30 shadow-2xl">
        <div className="p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <Shield className="w-16 h-16 text-cyan-400" />
            </div>
            <h2 className="text-3xl font-bold text-white">Welcome to EasyBaby</h2>
            <p className="text-gray-300">
              Before you begin, please review and accept our terms
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-5 space-y-3">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-600 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-gray-900"
                />
                <label htmlFor="terms" className="flex-1 cursor-pointer">
                  <p className="text-white font-medium mb-1">Terms of Service</p>
                  <p className="text-sm text-gray-400">
                    I have read and agree to the{' '}
                    <button
                      onClick={onViewTerms}
                      className="text-cyan-400 hover:text-cyan-300 underline"
                    >
                      Terms of Service
                    </button>
                  </p>
                </label>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-5 space-y-3">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="privacy"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-600 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-900"
                />
                <label htmlFor="privacy" className="flex-1 cursor-pointer">
                  <p className="text-white font-medium mb-1">Privacy Policy</p>
                  <p className="text-sm text-gray-400">
                    I have read and agree to the{' '}
                    <button
                      onClick={onViewPrivacy}
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      Privacy Policy
                    </button>
                  </p>
                </label>
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-xl p-5 space-y-3">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="parental"
                  checked={parentalConsent}
                  onChange={(e) => setParentalConsent(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-gray-600 text-yellow-500 focus:ring-yellow-500 focus:ring-offset-gray-900"
                />
                <label htmlFor="parental" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-5 h-5 text-yellow-400" />
                    <p className="text-white font-medium">Parental Consent (COPPA)</p>
                  </div>
                  <div className="text-sm text-gray-400 space-y-2">
                    <p>
                      I confirm that I am at least 18 years old and am a parent, guardian, or authorized caregiver.
                    </p>
                    <p>
                      I understand that:
                    </p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>This app is for tracking feeding data only</li>
                      <li>Baby identifiers are optional and can be generic</li>
                      <li>I have full control to review, export, and delete all data</li>
                      <li>No personally identifiable information about children is required</li>
                    </ul>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-4 space-y-2">
            <div className="flex items-start gap-2">
              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="text-sm text-gray-400">
                <p className="mb-2">
                  <strong className="text-white">Your Privacy Matters:</strong>
                </p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Your data is encrypted and private</li>
                  <li>We never sell or share your personal information</li>
                  <li>You can export or delete your data anytime</li>
                  <li>GDPR and COPPA compliant</li>
                </ul>
              </div>
            </div>
          </div>

          <button
            onClick={onAccept}
            disabled={!canProceed}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              canProceed
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98]'
                : 'bg-gray-800/50 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Shield className="w-5 h-5" />
            Accept and Continue
          </button>

          <p className="text-xs text-center text-gray-500">
            By clicking "Accept and Continue", you confirm that you have read and agree to all the above terms and policies.
          </p>
        </div>
      </div>
    </div>
  );
}
