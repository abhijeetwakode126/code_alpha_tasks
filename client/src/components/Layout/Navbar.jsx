import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { logout } from '../../services/authService';
import { getInitials } from '../../utils/formatters';

/**
 * Navbar — top navigation bar shown on the Dashboard.
 * Displays the app logo, current user's name, connection status,
 * and a sign-out button.
 */
export default function Navbar() {
  const { user, clearAuth } = useAuth();
  const { connected }       = useSocket();

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    await logout(refreshToken).catch(() => {});
    clearAuth();
  };

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center
                       px-6 shrink-0 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-brand-400 rounded-lg flex items-center justify-center">
          <span className="text-white text-xs font-bold">S</span>
        </div>
        <span className="font-semibold text-gray-900 text-base">SyncSpace</span>
      </div>

      {/* Connection status badge */}
      <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border
                       ${connected
                         ? 'bg-green-50 border-green-200 text-green-700'
                         : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-gray-300'}`} />
        {connected ? 'Connected' : 'Offline'}
      </div>

      {/* Right side — user info + logout */}
      <div className="ml-auto flex items-center gap-3">
        <span className="text-sm text-gray-500 hidden sm:block">{user?.name}</span>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200
                        flex items-center justify-center text-brand-800 text-xs
                        font-medium overflow-hidden shrink-0">
          {user?.avatar
            ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            : getInitials(user?.name)}
        </div>

        <button
          onClick={handleLogout}
          className="text-xs text-gray-400 hover:text-gray-700 transition-colors
                     px-2 py-1 rounded-lg hover:bg-gray-100"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}