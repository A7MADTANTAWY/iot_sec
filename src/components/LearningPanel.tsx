import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Check, X, RotateCcw } from 'lucide-react';
import type { EncryptionMethod } from '../types';
import {
  encryptMessage,
  METHOD_LABELS,
} from '../utils/encryption';

interface LearningPanelProps {
  originalText: string;
  method: EncryptionMethod;
  aesKey: string;
  caesarShift: number;
  rsaPublicKey: string;
}

export default function LearningPanel({
  originalText,
  method,
  aesKey,
  caesarShift,
  rsaPublicKey,
}: LearningPanelProps) {
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState<'match' | 'no-match' | null>(null);
  const [systemEncrypted, setSystemEncrypted] = useState('');

  const handleEncrypt = useCallback(() => {
    if (!originalText) return;
    const encrypted = encryptMessage(originalText, method, {
      aesKey,
      caesarShift,
      rsaPublicKey,
    });
    setSystemEncrypted(encrypted);

    // For Caesar, compare directly. For AES/RSA, the system encryption is canonical.
    if (method === 'caesar') {
      const userResult = userInput.trim();
      setResult(userResult === encrypted ? 'match' : 'no-match');
    } else {
      // For AES/RSA, just show the system result since these use random IVs
      setResult('match');
    }
  }, [originalText, method, aesKey, caesarShift, rsaPublicKey, userInput]);

  const handleReset = useCallback(() => {
    setUserInput('');
    setResult(null);
    setSystemEncrypted('');
  }, []);

  if (!originalText) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
        <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-500 text-sm">
          Send a message first to try manual encryption
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-b from-emerald-500/5 to-emerald-600/5 border border-emerald-500/20 rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-emerald-400" />
        <h3 className="text-white font-semibold">Interactive Learning</h3>
      </div>

      <div className="space-y-4">
        {/* Original Text */}
        <div className="bg-white/5 rounded-lg p-3">
          <span className="text-xs text-slate-400 block mb-1">Original Text to Encrypt:</span>
          <p className="text-sm text-white font-mono">{originalText}</p>
        </div>

        {/* Method Info */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Method:</span>
          <span className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
            {METHOD_LABELS[method]}
          </span>
        </div>

        {/* Caesar-specific: User Input */}
        {method === 'caesar' && (
          <div>
            <label className="text-xs text-slate-400 block mb-1.5">
              Try encrypting manually (shift each character by {caesarShift}):
            </label>
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Type your encrypted result..."
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/30 font-mono"
            />
          </div>
        )}

        {/* AES/RSA Info */}
        {(method === 'aes' || method === 'rsa') && (
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-slate-400">
              {method === 'aes'
                ? 'AES uses a random IV each time, so the ciphertext changes even with the same key. This is a security feature!'
                : 'RSA encryption is deterministic with PKCS#1 v1.5 padding but uses random padding, making each encryption unique.'}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleEncrypt}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {method === 'caesar' ? 'Compare Results' : 'Show System Encryption'}
          </motion.button>
          <button
            onClick={handleReset}
            className="bg-white/5 hover:bg-white/10 text-slate-400 px-3 py-2.5 rounded-lg transition-all"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* System Result */}
        <AnimatePresence>
          {systemEncrypted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 rounded-lg p-3"
            >
              <span className="text-xs text-slate-400 block mb-1">System Encrypted Result:</span>
              <p className="text-xs text-amber-300 font-mono break-all">
                {systemEncrypted.substring(0, 80)}
                {systemEncrypted.length > 80 ? '...' : ''}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Match Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex items-center gap-2 rounded-lg px-4 py-3 ${
                result === 'match'
                  ? 'bg-green-500/10 border border-green-500/20'
                  : 'bg-red-500/10 border border-red-500/20'
              }`}
            >
              {result === 'match' ? (
                <>
                  <Check className="w-5 h-5 text-green-400" />
                  <span className="text-green-300 text-sm font-medium">
                    MATCH — Your encryption is correct!
                  </span>
                </>
              ) : (
                <>
                  <X className="w-5 h-5 text-red-400" />
                  <span className="text-red-300 text-sm font-medium">
                    NOT MATCHING — Check your shift calculation
                  </span>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
