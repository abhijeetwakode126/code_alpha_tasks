import { formatTime } from '../../utils/formatters';
import { useAuth }    from '../../context/AuthContext';

/**
 * MessageBubble — renders a single chat message.
 *
 * Supports three variants:
 *   system  → centered italic system notice (e.g. "Arjun joined")
 *   own     → right-aligned green bubble (current user)
 *   other   → left-aligned gray bubble with sender avatar + name
 *
 * Props:
 *   message : { _id, content, sender: { _id, name, avatar }, type, createdAt }
 */
export default function MessageBubble({ message }) {
  const { user } = useAuth();
  const isOwn    = message.sender?._id === user?._id;

  // ── System message ─────────────────────────────────────────────────────────
  if (message.type === 'system') {
    return (
      <div className="text-center py-1">
        <span className="text-[11px] text-gray-400 bg-gray-50 px-3 py-0.5 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  // ── Own or other message ───────────────────────────────────────────────────
  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>

      {/* Sender avatar — only shown for others */}
      {!isOwn && (
        <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-800 text-[10px]
                        flex items-center justify-center font-medium shrink-0 mt-0.5
                        overflow-hidden">
          {message.sender?.avatar
            ? <img
                src={message.sender.avatar}
                alt=""
                className="w-full h-full object-cover"
              />
            : message.sender?.name?.[0]?.toUpperCase()}
        </div>
      )}

      {/* Bubble + meta */}
      <div className={`flex flex-col gap-0.5 max-w-[80%]
                       ${isOwn ? 'items-end' : 'items-start'}`}>

        {/* Sender name — only shown for others */}
        {!isOwn && (
          <span className="text-[10px] text-gray-400 px-1">
            {message.sender?.name}
          </span>
        )}

        {/* Message bubble */}
        <div
          className={`px-3 py-2 text-sm leading-relaxed rounded-2xl
                      ${isOwn
                        ? 'bg-brand-400 text-white rounded-tr-sm'
                        : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}
        >
          {message.content}
        </div>

        {/* Timestamp */}
        <span className="text-[10px] text-gray-400 px-1">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
}