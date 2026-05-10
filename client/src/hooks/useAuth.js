/**
 * useAuth — re-exports the useAuth hook from AuthContext.
 *
 * This file exists so components can import from hooks/ consistently:
 *   import useAuth from '../hooks/useAuth';
 * instead of reaching into context/ directly.
 */
import { useAuth } from '../context/AuthContext';

export default useAuth;