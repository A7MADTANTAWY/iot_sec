import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Cpu,
  Lock,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import type { DeviceState, EncryptionMethod, Message } from '../types';
import {
  generateRSAKeyPair,
  encryptMessage,
  decryptMessage,
  METHOD_LABELS,
  METHOD_DESCRIPTIONS,
} from '../utils/encryption';

interface DevicePanelProps {
  device: 'A' | 'B';
  deviceState: DeviceState;
  setDeviceState: (state: DeviceState) => void;
  otherDevice: DeviceState;
  setOtherDeviceState: (state: DeviceState) => void;
  onSend: (from: 'A' | 'B', message: Message) => void;
  disabled: boolean;
}

export default function DevicePanel({
  device,
  deviceState,
  setDeviceState,
  otherDevice,
  setOtherDeviceState,
  onSend,
  disabled,
}: DevicePanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [deviceState.messages]);

  // Generate RSA keys on mount or when switching to RSA
  useEffect(() => {
    if (deviceState.selectedMethod === 'rsa' && !deviceState.rsaKeys) {
      const keys = generateRSAKeyPair();
      setDeviceState({ ...deviceState, rsaKeys: keys });
    }
  }, [deviceState.selectedMethod]);

  const regenerateRSAKeys = useCallback(() => {
    const keys = generateRSAKeyPair();
    setDeviceState({ ...deviceState, rsaKeys: keys });
  }, [deviceState, setDeviceState]);

  const copyToClipboard = useCallback((text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 2000);
  }, []);

  const handleSend = useCallback(() => {
    if (!deviceState.inputText.trim() || isEncrypting || disabled) return;

    setIsEncrypting(true);
    const plaintext = deviceState.inputText.trim();

    // Get encryption options for this device
    const encryptOptions = {
      aesKey: deviceState.aesKey,
      caesarShift: deviceState.caesarShift,
      rsaPublicKey: deviceState.rsaKeys?.publicKey,
    };

    // Encrypt the message
    const encrypted = encryptMessage(plaintext, deviceState.selectedMethod, encryptOptions);

    // Determine keys used description
    let keysUsed = '';
    switch (deviceState.selectedMethod) {
      case 'rsa':
        keysUsed = `Public Key: ${deviceState.rsaKeys?.publicKey.substring(0, 60)}...`;
        break;
      case 'aes':
        keysUsed = `Shared Key: ${deviceState.aesKey}`;
        break;
      case 'caesar':
        keysUsed = `Shift: ${deviceState.caesarShift}`;
        break;
    }

    // Create sent message for sender
    const sentMessage: Message = {
      id: `${Date.now()}-${device}`,
      timestamp: new Date(),
      original: plaintext,
      encrypted,
      decrypted: '',
      method: deviceState.selectedMethod,
      direction: 'sent',
      verified: false,
      keysUsed,
    };

    // After a delay, simulate transmission and decryption on receiver
    setTimeout(() => {
      // Decrypt on receiver side using receiver's keys
      const decryptOptions = {
        aesKey: otherDevice.aesKey,
        caesarShift: otherDevice.caesarShift,
        rsaPrivateKey: otherDevice.rsaKeys?.privateKey,
      };

      // For RSA: sender encrypts with receiver's public key, receiver decrypts with own private key
      // So we need to use the OTHER device's RSA keys for proper RSA flow
      let decrypted: string;
      if (deviceState.selectedMethod === 'rsa') {
        // Re-encrypt with receiver's public key for proper RSA flow
        const reEncrypted = encryptMessage(plaintext, deviceState.selectedMethod, {
          rsaPublicKey: otherDevice.rsaKeys?.publicKey,
        });
        decrypted = decryptMessage(reEncrypted, deviceState.selectedMethod, decryptOptions);
        // Update the sent message with the correct encrypted data
        sentMessage.encrypted = reEncrypted;
      } else {
        decrypted = decryptMessage(encrypted, deviceState.selectedMethod, decryptOptions);
      }

      const verified = decrypted === plaintext;

      const receivedMessage: Message = {
        id: `${Date.now()}-${device}-recv`,
        timestamp: new Date(),
        original: '',
        encrypted: sentMessage.encrypted,
        decrypted,
        method: deviceState.selectedMethod,
        direction: 'received',
        verified,
        keysUsed: keysUsed,
      };

      // Update sent message as verified
      sentMessage.verified = verified;
      sentMessage.decrypted = decrypted;

      // Add to both devices
      onSend(device, sentMessage);

      // Add received message to other device
      const otherMessages = [...otherDevice.messages, receivedMessage];
      setOtherDeviceState({ ...otherDevice, messages: otherMessages });

      setIsEncrypting(false);
      setDeviceState({ ...deviceState, inputText: '' });
    }, 1500);
  }, [deviceState, otherDevice, device, isEncrypting, disabled, onSend, setDeviceState, setOtherDeviceState]);

  const isDeviceA = device === 'A';
  const bgGradient = isDeviceA
    ? 'from-blue-500/5 to-blue-600/5'
    : 'from-violet-500/5 to-violet-600/5';
  const borderColor = isDeviceA ? 'border-blue-500/20' : 'border-violet-500/20';
  const headerBg = isDeviceA ? 'bg-blue-500/10' : 'bg-violet-500/10';
  const btnBg = isDeviceA
    ? 'bg-blue-600 hover:bg-blue-500'
    : 'bg-violet-600 hover:bg-violet-500';
  const textAccent = isDeviceA ? 'text-blue-400' : 'text-violet-400';

  return (
    <motion.div
      initial={{ opacity: 0, x: isDeviceA ? -30 : 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={`bg-gradient-to-b ${bgGradient} border ${borderColor} rounded-2xl overflow-hidden flex flex-col h-full`}
    >
      {/* Header */}
      <div className={`${headerBg} px-5 py-4 border-b ${borderColor}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${isDeviceA ? 'bg-blue-500/20' : 'bg-violet-500/20'} flex items-center justify-center`}>
              <Cpu className={`w-5 h-5 ${textAccent}`} />
            </div>
            <div>
              <h2 className={`font-bold text-white text-lg`}>Device {device}</h2>
              <p className="text-xs text-slate-400">
                IoT Node {isDeviceA ? 'Alpha' : 'Beta'} • Online
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 rounded-full px-2.5 py-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400">Active</span>
          </div>
        </div>
      </div>

      {/* Encryption Method Selector */}
      <div className="px-5 py-3 border-b border-white/5">
        <label className="text-xs text-slate-400 mb-2 block font-medium">Encryption Method</label>
        <div className="grid grid-cols-3 gap-2">
          {(['rsa', 'aes', 'caesar'] as EncryptionMethod[]).map((method) => (
            <button
              key={method}
              onClick={() => {
                const newState = { ...deviceState, selectedMethod: method };
                if (method === 'rsa' && !deviceState.rsaKeys) {
                  newState.rsaKeys = generateRSAKeyPair();
                }
                setDeviceState(newState);
              }}
              className={`text-xs py-2 px-2 rounded-lg border transition-all font-medium ${
                deviceState.selectedMethod === method
                  ? `${isDeviceA ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'bg-violet-500/20 border-violet-500/40 text-violet-300'}`
                  : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {method.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-2">{METHOD_DESCRIPTIONS[deviceState.selectedMethod]}</p>
      </div>

      {/* Key Configuration */}
      <div className="px-5 py-3 border-b border-white/5 space-y-2">
        <label className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
          <Lock className="w-3 h-3" /> Key Configuration
        </label>

        {deviceState.selectedMethod === 'rsa' && deviceState.rsaKeys && (
          <div className="space-y-2">
            <div className="bg-white/5 rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Public Key</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => copyToClipboard(deviceState.rsaKeys!.publicKey, `${device}-pub`)}
                    className="text-slate-500 hover:text-white transition-colors"
                  >
                    {copiedKey === `${device}-pub` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <code className="text-xs text-slate-300 break-all line-clamp-2 font-mono">
                {deviceState.rsaKeys.publicKey.substring(0, 80)}...
              </code>
            </div>
            <div className="bg-white/5 rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">Private Key</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => copyToClipboard(deviceState.rsaKeys!.privateKey, `${device}-priv`)}
                    className="text-slate-500 hover:text-white transition-colors"
                  >
                    {copiedKey === `${device}-priv` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={regenerateRSAKeys}
                    className="text-slate-500 hover:text-white transition-colors"
                    title="Regenerate keys"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <code className="text-xs text-slate-300 break-all line-clamp-2 font-mono">
                {deviceState.rsaKeys.privateKey.substring(0, 80)}...
              </code>
            </div>
          </div>
        )}

        {deviceState.selectedMethod === 'aes' && (
          <div>
            <input
              type="text"
              value={deviceState.aesKey}
              onChange={(e) => setDeviceState({ ...deviceState, aesKey: e.target.value })}
              placeholder="Enter shared secret key..."
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/30"
            />
            <p className="text-xs text-slate-500 mt-1">
              ⚠ Both devices must use the same key
            </p>
          </div>
        )}

        {deviceState.selectedMethod === 'caesar' && (
          <div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-slate-400">Shift:</label>
              <input
                type="number"
                min={1}
                max={25}
                value={deviceState.caesarShift}
                onChange={(e) =>
                  setDeviceState({ ...deviceState, caesarShift: parseInt(e.target.value) || 3 })
                }
                className="w-20 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/30"
              />
              <input
                type="range"
                min={1}
                max={25}
                value={deviceState.caesarShift}
                onChange={(e) =>
                  setDeviceState({ ...deviceState, caesarShift: parseInt(e.target.value) })
                }
                className="flex-1 accent-blue-500"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              ⚠ Both devices must use the same shift value
            </p>
          </div>
        )}
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-[200px] max-h-[300px]">
        <AnimatePresence>
          {deviceState.messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-slate-600 text-sm">
              No messages yet
            </div>
          )}
          {deviceState.messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl p-3 ${
                msg.direction === 'sent'
                  ? `${isDeviceA ? 'bg-blue-500/10 border border-blue-500/15' : 'bg-violet-500/10 border border-violet-500/15'} ml-4`
                  : 'bg-white/5 border border-white/5 mr-4'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-xs font-medium ${msg.direction === 'sent' ? textAccent : 'text-slate-400'}`}>
                  {msg.direction === 'sent' ? `Device ${device} → Sent` : `Device ${device} ← Received`}
                </span>
                <span className="text-xs text-slate-600">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>

              {msg.direction === 'sent' && (
                <div className="space-y-1.5">
                  <div>
                    <span className="text-xs text-slate-500">Original:</span>
                    <p className="text-sm text-white">{msg.original}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Encrypted:</span>
                    <p className="text-xs text-amber-400/80 font-mono break-all">
                      {msg.encrypted.substring(0, 60)}...
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500">Method:</span>
                    <span className="text-xs text-slate-300 bg-white/5 px-1.5 py-0.5 rounded">
                      {METHOD_LABELS[msg.method]}
                    </span>
                  </div>
                </div>
              )}

              {msg.direction === 'received' && (
                <div className="space-y-1.5">
                  <div>
                    <span className="text-xs text-slate-500">Encrypted Payload:</span>
                    <p className="text-xs text-amber-400/80 font-mono break-all">
                      {msg.encrypted.substring(0, 60)}...
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Decrypted:</span>
                    <p className="text-sm text-white">{msg.decrypted}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {msg.verified ? (
                      <div className="flex items-center gap-1 text-green-400">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span className="text-xs">Integrity Verified</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-red-400">
                        <ShieldX className="w-3.5 h-3.5" />
                        <span className="text-xs">Verification Failed</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Message Input */}
      <div className="px-4 py-3 border-t border-white/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={deviceState.inputText}
            onChange={(e) => setDeviceState({ ...deviceState, inputText: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Type message from Device ${device}...`}
            disabled={isEncrypting || disabled}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/30 disabled:opacity-50"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={isEncrypting || disabled || !deviceState.inputText.trim()}
            className={`${btnBg} text-white px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
          >
            {isEncrypting ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
