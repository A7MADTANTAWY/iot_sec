import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Lock, Wifi } from 'lucide-react';
import type { EncryptionMethod } from '../types';
import { METHOD_LABELS } from '../utils/encryption';

interface TransmissionAnimationProps {
  isTransmitting: boolean;
  from: 'A' | 'B' | null;
  encryptedData: string;
  method: EncryptionMethod | null;
}

export default function TransmissionAnimation({
  isTransmitting,
  from,
  encryptedData,
  method,
}: TransmissionAnimationProps) {
  return (
    <AnimatePresence>
      {isTransmitting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col items-center justify-center py-6 px-4"
        >
          {/* Transmission Label */}
          <div className="flex items-center gap-2 mb-4 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5">
            <Wifi className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs text-amber-300 font-medium">Encrypted Packet In Transit</span>
          </div>

          {/* Animation Track */}
          <div className="relative w-full max-w-md h-20 flex items-center">
            {/* Device A */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                <span className="text-blue-400 font-bold text-sm">A</span>
              </div>
            </div>

            {/* Track Line */}
            <div className="absolute left-14 right-14 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-blue-500/30 via-amber-500/30 to-violet-500/30 rounded-full" />

            {/* Dashed animated line */}
            <div className="absolute left-14 right-14 top-1/2 -translate-y-1/2 h-0.5 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-400 via-amber-400 to-violet-400"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                style={{ width: '30%' }}
              />
            </div>

            {/* Moving Packet */}
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 z-10"
              initial={{ left: from === 'A' ? '56px' : 'calc(100% - 104px)' }}
              animate={{
                left: from === 'A' ? 'calc(100% - 104px)' : '56px',
              }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            >
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="bg-amber-500/20 border border-amber-500/40 rounded-lg px-3 py-2 flex items-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs text-amber-300 font-mono max-w-[100px] truncate">
                    {encryptedData.substring(0, 16)}...
                  </span>
                </motion.div>
                {from === 'A' ? (
                  <ArrowRight className="w-4 h-4 text-amber-400 mt-1" />
                ) : (
                  <ArrowLeft className="w-4 h-4 text-amber-400 mt-1" />
                )}
              </div>
            </motion.div>

            {/* Device B */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                <span className="text-violet-400 font-bold text-sm">B</span>
              </div>
            </div>
          </div>

          {/* Method Label */}
          {method && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-xs text-slate-400"
            >
              Using: <span className="text-amber-300">{METHOD_LABELS[method]}</span>
            </motion.div>
          )}

          {/* Security Note */}
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="w-3 h-3" />
            <span>Only encrypted data is visible during transmission</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
