import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyOTP, resendOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function VerifyOTP() {
  const { saveAuth } = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();

  const { userId, email } = location.state || {};

  const [otp,     setOtp]     = useState('');
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!userId) {
    navigate('/register');
    return null;
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await verifyOTP({ userId, otp });
      saveAuth(data.accessToken, data.refreshToken, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    try {
      await resendOTP({ userId });
      setSuccess('A new OTP has been sent to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Check your email</h1>
        <p className="text-sm text-gray-500 mt-1">
          We sent a 6-digit code to{' '}
          <span className="font-medium text-gray-700">{email ?? 'your email'}</span>
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-4">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          placeholder="000000"
          className="w-full px-4 py-4 text-center text-3xl font-semibold
                     tracking-[0.5em] border border-gray-200 rounded-xl
                     focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
        />
        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full bg-brand-400 hover:bg-brand-600 text-white font-medium
                     py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50
                     disabled:cursor-not-allowed"
        >
          {loading ? 'Verifying…' : 'Verify & continue'}
        </button>
      </form>

      <button
        onClick={handleResend}
        className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors"
      >
        Didn't receive a code? Resend
      </button>

      <button
        onClick={() => navigate('/register')}
        className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors"
      >
        ← Go back and change email
      </button>
    </div>
  );
}