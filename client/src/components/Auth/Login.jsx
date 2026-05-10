import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { login, forgotOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { saveAuth } = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();

  // If user was redirected here from a protected route, redirect back after login
  const from = location.state?.from?.pathname || '/dashboard';

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await login(form);
      saveAuth(data.accessToken, data.refreshToken, data.user);
      // ← Redirect back to the room link (or dashboard if no redirect)
      navigate(from, { replace: true });
    } catch (err) {
      const status  = err.response?.status;
      const message = err.response?.data?.message || 'Login failed. Please try again.';

      if (status === 403) {
        try {
          const { data } = await forgotOTP({ email: form.email });
          navigate('/verify-otp', {
            state: { userId: data.userId, email: form.email },
          });
        } catch {
          setError('Email not verified. Please register again.');
        }
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Sign in to your SyncSpace account</p>
      </div>

      {/* Show hint if redirected from a room link */}
      {from !== '/dashboard' && (
        <div className="bg-brand-50 border border-brand-200 text-brand-700
                        text-sm px-4 py-3 rounded-lg">
          Sign in to join the room you were invited to.
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700
                        text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email" name="email" required
            value={form.email} onChange={handleChange}
            placeholder="you@example.com"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                       focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password" name="password" required
            value={form.password} onChange={handleChange}
            placeholder="••••••••"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                       focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
          />
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-brand-400 hover:bg-brand-600 text-white font-medium
                     py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50
                     disabled:cursor-not-allowed"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="text-center space-y-2">
        <Link to="/forgot-password"
              className="block text-sm text-brand-600 hover:underline">
          Forgot password?
        </Link>
        <p className="text-sm text-gray-500">
          No account?{' '}
          <Link to="/register"
                className="text-brand-600 font-medium hover:underline">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}