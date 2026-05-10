import { useState, useRef } from 'react';

/**
 * ChatInput — text + audio input bar.
 *
 * Props:
 *   onSend      : (content: string) => void
 *   onTyping    : (isTyping: boolean) => void
 *   onAudioSend : (audioBlob: Blob) => void
 */
export default function ChatInput({ onSend, onTyping, onAudioSend }) {
  const [text,        setText]        = useState('');
  const [recording,   setRecording]   = useState(false);
  const [recordSecs,  setRecordSecs]  = useState(0);

  const typingTimer   = useRef(null);
  const mediaRef      = useRef(null);
  const chunksRef     = useRef([]);
  const timerRef      = useRef(null);

  // ── Text handlers ──────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setText(e.target.value);
    onTyping?.(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => onTyping?.(false), 1500);
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    onTyping?.(false);
    clearTimeout(typingTimer.current);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Audio recording ────────────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onAudioSend?.(blob);
        stream.getTracks().forEach((t) => t.stop());
        setRecordSecs(0);
      };

      mr.start();
      mediaRef.current = mr;
      setRecording(true);

      // Count seconds
      let s = 0;
      timerRef.current = setInterval(() => {
        s += 1;
        setRecordSecs(s);
        if (s >= 120) stopRecording(); // max 2 min
      }, 1000);
    } catch (err) {
      alert('Microphone permission denied.');
    }
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    setRecording(false);
    clearInterval(timerRef.current);
  };

  const formatSecs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="border-t border-gray-100 shrink-0">

      {/* Recording indicator */}
      {recording && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border-b border-red-100">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-xs text-red-600 font-medium flex-1">
            Recording… {formatSecs(recordSecs)}
          </span>
          <button
            onClick={stopRecording}
            className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-lg hover:bg-red-600"
          >
            Stop & Send
          </button>
          <button
            onClick={() => {
              mediaRef.current?.stream?.getTracks().forEach(t => t.stop());
              mediaRef.current = null;
              setRecording(false);
              clearInterval(timerRef.current);
              setRecordSecs(0);
              chunksRef.current = [];
            }}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2 p-3">
        {/* Mic button */}
        <button
          onClick={recording ? stopRecording : startRecording}
          title={recording ? 'Stop recording' : 'Send audio message'}
          className={`w-8 h-8 rounded-xl flex items-center justify-center
                      transition-colors shrink-0 ${
            recording
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'text-gray-400 hover:bg-gray-100 hover:text-brand-400'
          }`}
        >
          {recording ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"
                 fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          )}
        </button>

        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={recording}
          placeholder={recording ? 'Recording audio…' : 'Message (end-to-end encrypted)…'}
          className="flex-1 resize-none text-sm border border-gray-200 rounded-xl
                     px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400
                     max-h-28 scrollbar-thin bg-white leading-relaxed
                     disabled:bg-gray-50 disabled:text-gray-400"
        />

        <button
          onClick={handleSend}
          disabled={!text.trim() || recording}
          className="w-8 h-8 bg-brand-400 hover:bg-brand-600 disabled:opacity-40
                     disabled:cursor-not-allowed text-white rounded-xl flex items-center
                     justify-center transition-colors shrink-0"
          title="Send message"
        >
          ↑
        </button>
      </div>
    </div>
  );
}