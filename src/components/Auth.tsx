import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { logAuditEvent } from '../lib/audit';
import { Eye, EyeOff } from 'lucide-react';
import LegalConsent from './LegalConsent';
import PrivacyPolicy from './PrivacyPolicy';
import TermsOfService from './TermsOfService';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const { signUp, signIn, resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isForgotPassword) {
      setLoading(true);
      const { error: resetError } = await resetPassword(email);
      if (resetError) {
        setError(resetError.message);
      } else {
        setSuccess('Password reset email sent! Check your inbox.');
        await logAuditEvent({
          eventType: 'auth',
          eventAction: 'password_reset',
          metadata: { email },
        });
      }
      setLoading(false);
      return;
    }

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (!consentAccepted) {
        setShowConsent(true);
        return;
      }
    }

    setLoading(true);

    const { error: authError } = isSignUp
      ? await signUp(email, password)
      : await signIn(email, password);

    if (authError) {
      setError(authError.message);
    } else {
      await logAuditEvent({
        eventType: 'auth',
        eventAction: isSignUp ? 'signup' : 'login',
        metadata: { email },
      });
    }
    setLoading(false);
  };

  const handleConsentAccept = () => {
    setConsentAccepted(true);
    setShowConsent(false);
  };

  const passwordsMatch = isSignUp ? password === confirmPassword && password.length > 0 : true;

  if (showConsent) {
    return (
      <LegalConsent
        onAccept={handleConsentAccept}
        onViewPrivacy={() => setShowPrivacy(true)}
        onViewTerms={() => setShowTerms(true)}
      />
    );
  }

  return (
    <>
      {showPrivacy && <PrivacyPolicy onClose={() => setShowPrivacy(false)} />}
      {showTerms && <TermsOfService onClose={() => setShowTerms(false)} />}

    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-500/20 via-pink-500/20 to-blue-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-gradient-to-br from-cyan-500/20 via-teal-500/20 to-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img
              src="/Cropped.png"
              alt="EasyBaby"
              className="h-24 w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
            />
          </div>
          <p className="text-gray-400 text-lg">Your private feeding tracker</p>
        </div>

        <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl p-8 border border-gray-700/50 shadow-2xl hover:border-gray-600/50 transition-all duration-300" style={{
          boxShadow: '0 0 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
        }}>
          <div className="bg-gradient-to-r from-orange-500/10 via-cyan-500/10 to-blue-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-4 mb-6 hover:border-cyan-500/40 transition-colors duration-300">
            <p className="text-xs text-gray-300 leading-relaxed">
              <strong className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Privacy Notice:</strong> We do not and cannot view your feeding data.
              All entries are encrypted and stored securely. Exports and analytics remain under your complete control.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-black/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
                placeholder="your@email.com"
                required
              />
            </div>

            {!isForgotPassword && (
              <div className="mb-4">
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 bg-black/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors duration-200 p-1 hover:scale-110 active:scale-95 transform"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {isSignUp && (
              <div className="mb-6">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full px-4 py-3 pr-12 bg-black/50 backdrop-blur-sm border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-all duration-300 ${
                      confirmPassword.length > 0
                        ? passwordsMatch
                          ? 'border-green-500/50 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20'
                          : 'border-red-500/50 focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20'
                        : 'border-gray-700/50 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20'
                    }`}
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors duration-200 p-1 hover:scale-110 active:scale-95 transform"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {confirmPassword.length > 0 && (
                  <p className={`text-xs mt-2 transition-colors duration-200 ${
                    passwordsMatch ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {passwordsMatch ? '✓ Passwords match' : '✗ Passwords do not match'}
                  </p>
                )}
              </div>
            )}

            {!isSignUp && !isForgotPassword && <div className="mb-6" />}

            {error && (
              <div className="mb-4 p-3 bg-red-900/20 backdrop-blur-sm border border-red-500/30 rounded-lg animate-shake">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-900/20 backdrop-blur-sm border border-green-500/30 rounded-lg">
                <p className="text-sm text-green-400">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (isSignUp && !passwordsMatch)}
              className="w-full py-4 bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 text-lg hover:scale-[1.02] active:scale-[0.98] transform relative overflow-hidden group"
            >
              <span className="relative z-10">{loading ? 'Please wait...' : isForgotPassword ? 'Send Reset Link' : isSignUp ? 'Create Account' : 'Sign In'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            {!isForgotPassword && (
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                  setSuccess('');
                  setPassword('');
                  setConfirmPassword('');
                  setShowPassword(false);
                  setShowConfirmPassword(false);
                }}
                className="text-sm text-gray-400 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-400 transition-all duration-300 hover:scale-105 inline-block transform"
              >
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            )}
            <div>
              <button
                onClick={() => {
                  setIsForgotPassword(!isForgotPassword);
                  setIsSignUp(false);
                  setError('');
                  setSuccess('');
                  setPassword('');
                  setConfirmPassword('');
                  setShowPassword(false);
                  setShowConfirmPassword(false);
                }}
                className="text-sm text-gray-400 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-cyan-400 hover:to-blue-400 transition-all duration-300 hover:scale-105 inline-block transform"
              >
                {isForgotPassword ? 'Back to sign in' : 'Forgot password?'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
