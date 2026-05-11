import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Shield, AlertTriangle, KeyRound, Eye, EyeOff } from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: () => void;
}

const CORRECT_PASSWORD = 'iot-secure-2024';
const MAX_ATTEMPTS = 5;

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const handleAuthenticate = useCallback(() => {
    if (isBlocked) return;
    setIsAuthenticating(true);
    setError('');

    setTimeout(() => {
      if (password === CORRECT_PASSWORD) {
        setIsLocked(false);
        setTimeout(() => {
          onAuthenticated();
        }, 1200);
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        if (newAttempts >= MAX_ATTEMPTS) {
          setIsBlocked(true);
          setError(`ACCESS DENIED — Too many failed attempts. System locked.`);
        } else {
          setError(`Authentication failed. ${MAX_ATTEMPTS - newAttempts} attempt(s) remaining.`);
        }
        setPassword('');
      }
      setIsAuthenticating(false);
    }, 800);
  }, [password, attempts, isBlocked, onAuthenticated]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(99,179,237,0.3) 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Lock Icon */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={isAuthenticating ? { rotate: [0, -10, 10, -10, 0] } : {}}
              transition={{ duration: 0.5 }}
            >
              <AnimatePresence mode="wait">
                {isLocked ? (
                  <motion.div
                    key="locked"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-400/50 flex items-center justify-center"
                  >
                    <Lock className="w-10 h-10 text-red-400" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="unlocked"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-400/50 flex items-center justify-center"
                  >
                    <Unlock className="w-10 h-10 text-green-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">IoT Secure Gateway</h1>
            </div>
            <p className="text-slate-400 text-sm">
              Encrypted Device Communication Simulator
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-1">
              <KeyRound className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs text-blue-300">Authentication Required</span>
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleAuthenticate()}
                placeholder="Enter Access Password"
                disabled={isBlocked || isAuthenticating}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 pr-12 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Hint */}
            <p className="text-xs text-slate-500 text-center">
              Hint: <code className="bg-white/5 px-1.5 py-0.5 rounded text-slate-400">iot-secure-2024</code>
            </p>

            {/* Login Button */}
            <motion.button
              whileHover={!isBlocked ? { scale: 1.02 } : {}}
              whileTap={!isBlocked ? { scale: 0.98 } : {}}
              onClick={handleAuthenticate}
              disabled={isBlocked || isAuthenticating || !password}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isAuthenticating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Authenticate Device
                </>
              )}
            </motion.button>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
              >
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span className="text-red-300 text-sm">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Message */}
          <AnimatePresence>
            {!isLocked && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-center"
              >
                <span className="text-green-300 font-semibold">✓ Authentication Successful</span>
                <p className="text-green-400/70 text-xs mt-1">Granting access to secure channel...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Failed Attempts Counter */}
          {attempts > 0 && !isBlocked && (
            <div className="mt-4 flex justify-center gap-1.5">
              {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i < attempts ? 'bg-red-500' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-white/5 text-center">
            <p className="text-xs text-slate-600">
              Session: Encrypted • TLS 1.3 Simulated • IoT Protocol v2.1
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
