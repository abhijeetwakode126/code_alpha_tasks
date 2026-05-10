import { useState, useEffect, useRef } from 'react';
import { useSocket }   from '../../context/SocketContext';
import { useRoom }     from '../../context/RoomContext';
import { useAuth }     from '../../context/AuthContext';
import { getMessages } from '../../services/roomService';
import MessageBubble   from './MessageBubble';
import ChatInput       from './ChatInput';

export default function ChatPanel() {
  const { socket }     = useSocket();
  const { room }       = useRoom();
  const { user }       = useAuth();

  const [messages,      setMessages]      = useState([]);
  const [typingUsers,   setTypingUsers]   = useState([]);
  const [loadError,     setLoadError]     = useState('');
  const [handRaised,    setHandRaised]    = useState(false);
  const [raisedHands,   setRaisedHands]   = useState([]);
  const [notification,  setNotification]  = useState('');
  const [aiLoading,     setAiLoading]     = useState(false);
  const [activeTab,     setActiveTab]     = useState('chat');
  const [aiMessages,    setAiMessages]    = useState([
    { role: 'assistant', content: "Hi! I'm your AI assistant. Ask me anything during the meeting!" }
  ]);
  const [aiInput,       setAiInput]       = useState('');

  const bottomRef    = useRef(null);
  const aiBottomRef  = useRef(null);
  const notifTimer   = useRef(null);

  // ── Show in-call toast notification ─────────────────────────────────────
  const showNotif = (msg) => {
    setNotification(msg);
    clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotification(''), 3500);
  };

  // ── Load message history ─────────────────────────────────────────────────
  useEffect(() => {
    if (!room) return;
    getMessages(room.roomId)
      .then(({ data }) => setMessages(data.messages))
      .catch(() => setLoadError('Could not load message history.'));
  }, [room]);

  // ── Socket listeners ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
      if (msg.sender?._id !== user?._id) {
        showNotif(`💬 ${msg.sender?.name}: ${
          msg.type === 'audio' ? '🎙 Audio message' : msg.content?.slice(0, 40)
        }`);
      }
    };

    const handleTyping = ({ name, isTyping }) => {
      setTypingUsers((prev) =>
        isTyping ? [...new Set([...prev, name])] : prev.filter((n) => n !== name)
      );
    };

    const handleHandRaised = ({ userId, name, raised }) => {
      setRaisedHands((prev) =>
        raised
          ? [...prev.filter((h) => h.userId !== userId), { userId, name }]
          : prev.filter((h) => h.userId !== userId)
      );
      if (raised && userId !== user?._id) {
        showNotif(`✋ ${name} raised their hand`);
      }
    };

    socket.on('chat:message',     handleMessage);
    socket.on('chat:typing',      handleTyping);
    socket.on('room:hand-raised', handleHandRaised);

    return () => {
      socket.off('chat:message',     handleMessage);
      socket.off('chat:typing',      handleTyping);
      socket.off('room:hand-raised', handleHandRaised);
    };
  }, [socket, user]);

  // ── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  useEffect(() => {
    aiBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  // ── Send text message ────────────────────────────────────────────────────
  const handleSend = (content) => {
    if (!socket || !room) return;
    socket.emit('chat:message', { roomId: room.roomId, content, type: 'text' });
  };

  // ── Send audio message ───────────────────────────────────────────────────
  const handleAudioSend = (audioBlob) => {
    if (!socket || !room) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      socket.emit('chat:message', {
        roomId:    room.roomId,
        content:   '[Audio message]',
        type:      'audio',
        audioData: reader.result,
      });
    };
    reader.readAsDataURL(audioBlob);
  };

  // ── Typing indicator ─────────────────────────────────────────────────────
  const handleTyping = (isTyping) => {
    if (!socket || !room) return;
    socket.emit('chat:typing', { roomId: room.roomId, isTyping });
  };

  // ── Raise / lower hand ───────────────────────────────────────────────────
  const handleRaiseHand = () => {
    if (!socket || !room) return;
    const newState = !handRaised;
    setHandRaised(newState);
    socket.emit('room:raise-hand', { roomId: room.roomId, raised: newState });
  };

  // ── AI assistant ─────────────────────────────────────────────────────────
  const handleAiSend = async () => {
    const q = aiInput.trim();
    if (!q || aiLoading) return;

    const userMsg = { role: 'user', content: q };
    const updatedMessages = [...aiMessages, userMsg];
    setAiMessages(updatedMessages);
    setAiInput('');
    setAiLoading(true);

    try {
      // ✅ Call your own backend — no CORS issues, API key stays safe
      const response = await fetch('/api/ai', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.filter(
            (m, i) => !(m.role === 'assistant' && i === 0) // skip the greeting
          ),
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "Sorry, I couldn't process that.";
      setAiMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setAiMessages((prev) => [...prev, {
        role:    'assistant',
        content: "Sorry, I'm having trouble connecting right now. Try again!",
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="w-72 flex flex-col border-l border-gray-100 bg-white shrink-0 relative">

      {/* ── In-call toast notification ───────────────────────────────────── */}
      {notification && (
        <div className="absolute top-14 left-2 right-2 z-50 bg-gray-900 text-white
                        text-xs px-3 py-2 rounded-xl shadow-lg animate-fade-in
                        flex items-center gap-2">
          <span className="flex-1 truncate">{notification}</span>
          <button onClick={() => setNotification('')} className="text-gray-400 hover:text-white">✕</button>
        </div>
      )}

      {/* ── Raised hands bar ─────────────────────────────────────────────── */}
      {raisedHands.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-100 px-3 py-1.5 flex items-center gap-2">
          <span className="text-sm">✋</span>
          <span className="text-xs text-amber-700 font-medium truncate">
            {raisedHands.map(h => h.name).join(', ')} raised hand
          </span>
        </div>
      )}

      {/* ── Header with tabs + raise hand ────────────────────────────────── */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-gray-100 shrink-0">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 text-xs font-medium py-1 rounded-lg transition-colors ${
            activeTab === 'chat'
              ? 'bg-brand-400 text-white'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          💬 Chat
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 text-xs font-medium py-1 rounded-lg transition-colors ${
            activeTab === 'ai'
              ? 'bg-brand-400 text-white'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          🤖 AI
        </button>
        <button
          onClick={handleRaiseHand}
          title={handRaised ? 'Lower hand' : 'Raise hand'}
          className={`ml-1 px-2 py-1 rounded-lg text-sm transition-colors ${
            handRaised
              ? 'bg-amber-400 text-white animate-pulse'
              : 'text-gray-400 hover:bg-gray-100'
          }`}
        >
          ✋
        </button>
        <span className="text-[9px] bg-green-50 text-green-700 border border-green-200
                         px-1.5 py-0.5 rounded-full font-medium ml-1">
          🔒
        </span>
      </div>

      {/* ── Chat tab ─────────────────────────────────────────────────────── */}
      {activeTab === 'chat' && (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {loadError && (
              <p className="text-xs text-red-400 text-center py-2">{loadError}</p>
            )}
            {messages.length === 0 && !loadError && (
              <p className="text-xs text-gray-400 text-center pt-6">
                No messages yet. Say hello!
              </p>
            )}
            {messages.map((msg, i) => (
              <MessageBubble key={msg._id || i} message={msg} />
            ))}
            {typingUsers.length > 0 && (
              <div className="flex items-center gap-1.5 px-1">
                <div className="flex gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <p className="text-[11px] text-gray-400 italic">
                  {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing…
                </p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <ChatInput
            onSend={handleSend}
            onTyping={handleTyping}
            onAudioSend={handleAudioSend}
          />
        </>
      )}

      {/* ── AI tab ───────────────────────────────────────────────────────── */}
      {activeTab === 'ai' && (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {aiMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center
                                  justify-center text-xs mr-2 mt-0.5 shrink-0">
                    🤖
                  </div>
                )}
                <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-brand-400 text-white rounded-tr-sm'
                    : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-xs shrink-0">🤖</div>
                <div className="flex gap-0.5 bg-gray-100 px-3 py-2 rounded-2xl rounded-tl-sm">
                  {[0, 1, 2].map(i => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={aiBottomRef} />
          </div>

          {/* AI input */}
          <div className="flex items-end gap-2 p-3 border-t border-gray-100 shrink-0">
            <textarea
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAiSend();
                }
              }}
              rows={1}
              placeholder="Ask AI anything…"
              className="flex-1 resize-none text-sm border border-gray-200 rounded-xl
                         px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400
                         max-h-28 bg-white leading-relaxed"
            />
            <button
              onClick={handleAiSend}
              disabled={!aiInput.trim() || aiLoading}
              className="w-8 h-8 bg-brand-400 hover:bg-brand-600 disabled:opacity-40
                         disabled:cursor-not-allowed text-white rounded-xl flex items-center
                         justify-center transition-colors shrink-0"
            >
              ↑
            </button>
          </div>
        </>
      )}
    </div>
  );
}