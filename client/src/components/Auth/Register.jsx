import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/authService';

export default function Register() {
  const navigate = useNavigate();

  const [form,    setForm]    = useState({ name: '', email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await register(form);
      navigate('/verify-otp', {
        state: { userId: data.userId, email: form.email },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { label: 'Full name', name: 'name',     type: 'text',     placeholder: 'Your full name' },
    { label: 'Email',     name: 'email',    type: 'email',    placeholder: 'you@example.com' },
    { label: 'Password',  name: 'password', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Create your account</h1>
        <p className="text-sm text-gray-500 mt-1">Start collaborating in minutes — it's free</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        {fields.map(({ label, name, type, placeholder }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
              type={type} name={name} required
              value={form[name]} onChange={handleChange}
              placeholder={placeholder}
              minLength={name === 'password' ? 8 : undefined}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
            />
          </div>
        ))}

        <button
          type="submit" disabled={loading}
          className="w-full bg-brand-400 hover:bg-brand-600 text-white font-medium
                     py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50
                     disabled:cursor-not-allowed"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-sm text-center text-gray-500">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}