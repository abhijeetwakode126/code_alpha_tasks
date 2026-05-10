/**
 * useSocket — re-exports the useSocket hook from SocketContext.
 *
 * Allows clean imports from hooks/:
 *   import useSocket from '../hooks/useSocket';
 *
 * Returns { socket, connected }
 */
import { useSocket } from '../context/SocketContext';

export default useSocket;