import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Sidebar — left navigation panel on the Dashboard.
 * Shows the list of user's rooms and a "New Room" button.
 *
 * Props:
 *   rooms        : array of room objects
 *   onCreateRoom : callback to open the create-room modal
 */
export default function Sidebar({ rooms, onCreateRoom }) {
  const navigate  = useNavigate();
  const location  = useLocation();

  return (
    <aside className="w-56 bg-gray-50 border-r border-gray-100 flex flex-col shrink-0">

      {/* New room button */}
      <div className="p-3 border-b border-gray-100">
        <button
          onClick={onCreateRoom}
          className="w-full bg-brand-400 hover:bg-brand-600 text-white text-sm
                     font-medium py-2 rounded-xl transition-colors"
        >
          + New Room
        </button>
      </div>

      {/* Room list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-2">
        <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider
                      px-4 pt-2 pb-1">
          Your rooms
        </p>

        {rooms.length === 0 && (
          <p className="text-xs text-gray-400 px-4 py-2">No rooms yet</p>
        )}

        {rooms.map((room) => {
          const isActive = location.pathname.includes(room.roomId);

          return (
            <button
              key={room._id}
              onClick={() => navigate(`/room/${room.roomId}`)}
              className={`w-full text-left px-4 py-2.5 transition-colors group
                          ${isActive
                            ? 'bg-brand-50 border-r-2 border-brand-400'
                            : 'hover:bg-gray-100'}`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0
                                  ${isActive ? 'bg-brand-400' : 'bg-gray-300'}`} />
                <span className={`text-sm truncate
                                  ${isActive
                                    ? 'text-brand-700 font-medium'
                                    : 'text-gray-600 group-hover:text-gray-900'}`}>
                  {room.name}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5 pl-4">
                {room.participants?.length || 0} participants
              </p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}