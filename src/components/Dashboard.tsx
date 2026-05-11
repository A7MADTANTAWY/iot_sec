import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Shield, Wifi, BookOpen, ChevronDown, ChevronUp, LogOut, Info } from 'lucide-react';
import type { DeviceState, Message, EncryptionMethod } from '../types';
import DevicePanel from './DevicePanel';
import TransmissionAnimation from './TransmissionAnimation';
import LearningPanel from './LearningPanel';

const initialDeviceState = (name: string): DeviceState => ({
  name,
  messages: [],
  inputText: '',
  selectedMethod: 'aes' as EncryptionMethod,
  aesKey: 'my-secret-key',
  caesarShift: 3,
  rsaKeys: null,
});

interface DashboardProps {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [deviceA, setDeviceA] = useState<DeviceState>(initialDeviceState('Device A'));
  const [deviceB, setDeviceB] = useState<DeviceState>(initialDeviceState('Device B'));
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmissionFrom, setTransmissionFrom] = useState<'A' | 'B' | null>(null);
  const [transmissionData, setTransmissionData] = useState('');
  const [transmissionMethod, setTransmissionMethod] = useState<EncryptionMethod | null>(null);
  const [showLearning, setShowLearning] = useState(false);
  const [lastSentMessage, setLastSentMessage] = useState<Message | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const handleSend = useCallback(
    (from: 'A' | 'B', message: Message) => {
      // Start transmission animation
      setIsTransmitting(true);
      setTransmissionFrom(from);
      setTransmissionData(message.encrypted);
      setTransmissionMethod(message.method);

      // After animation, add messages
      setTimeout(() => {
        if (from === 'A') {
          setDeviceA((prev) => ({
            ...prev,
            messages: [...prev.messages, message],
          }));
        } else {
          setDeviceB((prev) => ({
            ...prev,
            messages: [...prev.messages, message],
          }));
        }
        setLastSentMessage(message);
        setIsTransmitting(false);
      }, 1800);
    },
    []
  );

  const totalMessages = deviceA.messages.length + deviceB.messages.length;
  const verifiedCount = [...deviceA.messages, ...deviceB.messages].filter((m) => m.verified).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(99,179,237,0.4) 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Header */}
      <header className="relative border-b border-white/5 bg-white/[0.02] backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">IoT Secure Comm Simulator</h1>
                <p className="text-xs text-slate-400">
                  End-to-End Encrypted Device Communication
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Stats */}
              <div className="hidden sm:flex items-center gap-4 mr-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Wifi className="w-3.5 h-3.5" />
                  <span>{totalMessages} packets</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-green-400">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{verifiedCount} verified</span>
                </div>
              </div>

              <button
                onClick={() => setShowInfo(!showInfo)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
              >
                <Info className="w-4 h-4" />
              </button>

              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white px-3 py-2 rounded-lg text-sm transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Info Banner */}
      {showInfo && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="border-b border-blue-500/10 bg-blue-500/5"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="bg-white/5 rounded-xl p-3">
                <h4 className="text-blue-300 font-medium mb-1">🔐 RSA (Asymmetric)</h4>
                <p className="text-xs text-slate-400">
                  Uses public/private key pairs. Each device generates its own keys. Sender encrypts
                  with receiver's public key.
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <h4 className="text-blue-300 font-medium mb-1">🔑 AES (Symmetric)</h4>
                <p className="text-xs text-slate-400">
                  Uses a shared secret key. Both devices must have the same key. Fast and efficient
                  for bulk data.
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <h4 className="text-blue-300 font-medium mb-1">🔄 Caesar Cipher</h4>
                <p className="text-xs text-slate-400">
                  Shifts characters by a fixed number. Simple but educational. Both devices must use
                  the same shift.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Transmission Animation */}
        <TransmissionAnimation
          isTransmitting={isTransmitting}
          from={transmissionFrom}
          encryptedData={transmissionData}
          method={transmissionMethod}
        />

        {/* Device Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DevicePanel
            device="A"
            deviceState={deviceA}
            setDeviceState={setDeviceA}
            otherDevice={deviceB}
            setOtherDeviceState={setDeviceB}
            onSend={handleSend}
            disabled={isTransmitting}
          />
          <DevicePanel
            device="B"
            deviceState={deviceB}
            setDeviceState={setDeviceB}
            otherDevice={deviceA}
            setOtherDeviceState={setDeviceA}
            onSend={handleSend}
            disabled={isTransmitting}
          />
        </div>

        {/* Message Flow Diagram */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-white/[0.02] border border-white/5 rounded-2xl p-5"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Wifi className="w-4 h-4 text-blue-400" />
            Secure Message Flow
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs">
            {[
              { label: '1. Write Message', color: 'bg-blue-500/10 text-blue-300 border-blue-500/20' },
              { label: '→', color: 'text-slate-600' },
              { label: '2. Encrypt Locally', color: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
              { label: '→', color: 'text-slate-600' },
              { label: '3. Transmit Encrypted', color: 'bg-red-500/10 text-red-300 border-red-500/20' },
              { label: '→', color: 'text-slate-600' },
              { label: '4. Decrypt at Receiver', color: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
              { label: '→', color: 'text-slate-600' },
              { label: '5. Verify Integrity', color: 'bg-green-500/10 text-green-300 border-green-500/20' },
            ].map((step, i) => (
              <span
                key={i}
                className={`${step.color} ${step.label === '→' ? '' : 'border px-3 py-1.5 rounded-lg'} font-medium`}
              >
                {step.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Learning Panel Toggle */}
        <div className="mt-6">
          <button
            onClick={() => setShowLearning(!showLearning)}
            className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Interactive Learning
            {showLearning ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showLearning && (
            <div className="mt-4">
              <LearningPanel
                originalText={lastSentMessage?.original || ''}
                method={lastSentMessage?.method || 'aes'}
                aesKey={deviceA.aesKey}
                caesarShift={deviceA.caesarShift}
                rsaPublicKey={deviceA.rsaKeys?.publicKey || ''}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 pb-6 text-center">
          <p className="text-xs text-slate-600">
            IoT Security Simulator • Educational Purpose • AES-256-CBC • RSA-1024 • Caesar Cipher
          </p>
          <p className="text-xs text-slate-700 mt-1">
            All encryption performed client-side using crypto-js & jsencrypt libraries
          </p>
        </footer>
      </main>
    </div>
  );
}
