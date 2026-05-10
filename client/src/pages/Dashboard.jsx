import { useState, useEffect } from 'react';
import { useNavigate }         from 'react-router-dom';
import Navbar   from '../components/Layout/Navbar';
import Sidebar  from '../components/Layout/Sidebar';
import { getRooms, createRoom } from '../services/roomService';

export default function Dashboard() {
  const navigate = useNavigate();

  const [rooms,        setRooms]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showModal,    setShowModal]    = useState(false);
  const [newRoomName,  setNewRoomName]  = useState('');
  const [creating,     setCreating]     = useState(false);
  const [createError,  setCreateError]  = useState('');
  const [copiedId,     setCopiedId]     = useState(null);

  useEffect(() => {
    getRooms()
      .then(({ data }) => setRooms(data.rooms))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    setCreating(true);
    setCreateError('');
    try {
      const { data } = await createRoom({ name: newRoomName.trim() });
      navigate(`/room/${data.room.roomId}`);
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create room.');
    } finally {
      setCreating(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setNewRoomName('');
    setCreateError('');
  };

  // Copy invite link to clipboard
  const handleCopyLink = (e, roomId) => {
    e.stopPropagation(); // prevent navigating into the room
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedId(roomId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar rooms={rooms} onCreateRoom={() => setShowModal(true)} />

        <main className="flex-1 overflow-y-auto p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-semibold text-gray-900">Your rooms</h1>
            <button
              onClick={() => setShowModal(true)}
              className="bg-brand-400 hover:bg-brand-600 text-white text-sm
                         font-medium px-4 py-2 rounded-xl transition-colors"
            >
              + New room
            </button>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="w-7 h-7 border-2 border-brand-400 border-t-transparent
                              rounded-full animate-spin" />
            </div>
          )}

          {!loading && rooms.length === 0 && (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🎥</p>
              <p className="text-gray-500 text-sm mb-1">No rooms yet</p>
              <p className="text-gray-400 text-xs mb-5">
                Create your first room to start collaborating
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="bg-brand-400 hover:bg-brand-600 text-white text-sm
                           font-medium px-5 py-2.5 rounded-xl transition-colors"
              >
                Create your first room
              </button>
            </div>
          )}

          {!loading && rooms.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div
                  key={room._id}
                  onClick={() => navigate(`/room/${room.roomId}`)}
                  className="bg-white rounded-2xl border border-gray-100 p-5
                             cursor-pointer hover:border-brand-300 hover:shadow-sm
                             transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex
                                    items-center justify-center text-lg">
                      🎥
                    </div>
                    <span className="text-xs text-brand-600 bg-brand-50 border
                                     border-brand-100 px-2 py-0.5 rounded-full font-medium">
                      Active
                    </span>
                  </div>

                  <h3 className="font-medium text-gray-900 group-hover:text-brand-600
                                 transition-colors truncate mb-1">
                    {room.name}
                  </h3>
                  <p className="text-xs text-gray-400 mb-3">
                    {room.participants?.length || 0} participant
                    {room.participants?.length !== 1 ? 's' : ''} ·
                    hosted by {room.host?.name}
                  </p>

                  {/* ── Invite link row ── */}
                  <div
                    className="flex items-center gap-2 bg-gray-50 border border-gray-100
                               rounded-xl px-3 py-2 mb-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-xs text-gray-400 truncate flex-1 font-mono">
                      {`${window.location.origin}/room/${room.roomId}`}
                    </span>
                    <button
                      onClick={(e) => handleCopyLink(e, room.roomId)}
                      className="text-xs font-medium text-brand-600 hover:text-brand-800
                                 shrink-0 transition-colors"
                    >
                      {copiedId === room.roomId ? '✅ Copied!' : '📋 Copy'}
                    </button>
                  </div>

                  <button
                    className="w-full text-xs font-medium text-brand-600
                               border border-brand-200 rounded-xl py-2
                               hover:bg-brand-50 transition-colors"
                  >
                    Join room →
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create Room Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Create a new room
            </h2>
            <p className="text-sm text-gray-400 mb-5">
              Give your room a name and start collaborating instantly.
            </p>

            {createError && (
              <div className="bg-red-50 border border-red-200 text-red-600
                              text-sm px-4 py-2.5 rounded-xl mb-4">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                autoFocus
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="e.g. Design Review, Daily Standup…"
                maxLength={80}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl
                           text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 text-sm text-gray-600 border border-gray-200
                             rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newRoomName.trim()}
                  className="flex-1 py-2.5 text-sm font-medium bg-brand-400
                             hover:bg-brand-600 text-white rounded-xl transition-colors
                             disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? 'Creating…' : 'Create & join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}