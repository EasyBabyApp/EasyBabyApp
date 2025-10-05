import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Shield, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PrivacyModeProps {
  onUnlock: () => void;
}

export default function PrivacyMode({ onUnlock }: PrivacyModeProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 5;

  useEffect(() => {
    document.body.style.filter = 'blur(20px)';
    return () => {
      document.body.style.filter = '';
    };
  }, []);

  const hashPin = async (pin: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pin);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const verifyPin = async () => {
    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    try {
      const { data: settings } = await supabase
        .from('user_privacy_settings')
        .select('pin_code_hash')
        .maybeSingle();

      if (!settings?.pin_code_hash) {
        setError('No PIN configured');
        return;
      }

      const pinHash = await hashPin(pin);

      if (pinHash === settings.pin_code_hash) {
        onUnlock();
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        if (newAttempts >= maxAttempts) {
          setError('Too many failed attempts. Please sign out and back in.');
        } else {
          setError(`Incorrect PIN (${maxAttempts - newAttempts} attempts remaining)`);
        }
        setPin('');
      }
    } catch (err) {
      console.error('PIN verification error:', err);
      setError('Failed to verify PIN');
    }
  };

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError('');

      if (newPin.length === 4) {
        setTimeout(() => {
          verifyPin();
        }, 200);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const locked = attempts >= maxAttempts;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 z-[100]">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-md w-full border border-gray-700/50 shadow-2xl">
        <div className="p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full">
                <Lock className="w-12 h-12 text-cyan-400" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white">Privacy Mode</h2>
            <p className="text-gray-400">Enter your 4-digit PIN to continue</p>
          </div>

          {locked ? (
            <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <p className="font-semibold">Account Locked</p>
              </div>
              <p className="text-sm text-gray-300">
                Too many failed attempts. Please sign out and sign back in to reset.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="relative">
                  <div className="flex justify-center gap-3 mb-2">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-300 ${
                          pin.length > i
                            ? 'border-cyan-500 bg-cyan-500/20 text-cyan-400'
                            : 'border-gray-700 bg-gray-800/50 text-gray-600'
                        }`}
                      >
                        {pin.length > i && (showPin ? pin[i] : '•')}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={() => setShowPin(!showPin)}
                      className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-2 text-sm"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      {showPin ? 'Hide' : 'Show'} PIN
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 text-sm text-red-400 text-center">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handlePinInput(digit.toString())}
                      disabled={locked}
                      className="py-4 text-2xl font-semibold rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-white border border-gray-700/50 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {digit}
                    </button>
                  ))}
                  <div></div>
                  <button
                    onClick={() => handlePinInput('0')}
                    disabled={locked}
                    className="py-4 text-2xl font-semibold rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-white border border-gray-700/50 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    0
                  </button>
                  <button
                    onClick={handleBackspace}
                    disabled={locked || pin.length === 0}
                    className="py-4 text-xl font-semibold rounded-xl bg-gray-800/50 hover:bg-gray-700/50 text-gray-400 border border-gray-700/50 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ←
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-lg p-3 text-xs text-gray-400 space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <p>Privacy mode protects your sensitive data</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
