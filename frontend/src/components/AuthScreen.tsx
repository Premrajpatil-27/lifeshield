'use client';
import { useState } from 'react';
import { Shield, Phone, Lock, User, Droplets } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', phone: '', password: '', bloodGroup: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const handleSubmit = async () => {
    setError('');
    if (!form.phone || !form.password) { setError('Phone and password are required'); return; }
    if (mode === 'register' && !form.name) { setError('Name is required'); return; }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.phone, form.password);
      } else {
        await register({ name: form.name, phone: form.phone, password: form.password, bloodGroup: form.bloodGroup });
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-red-600">LifeShield</h1>
          <p className="text-gray-500 text-sm mt-1">Emergency Ready</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>

          <div className="space-y-4">
            {mode === 'register' && (
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-400"
                />
              </div>
            )}

            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-400"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-400"
              />
            </div>

            {mode === 'register' && (
              <div className="relative">
                <Droplets size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={form.bloodGroup}
                  onChange={e => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-400 bg-white"
                >
                  <option value="">Blood Group (optional)</option>
                  {bloodGroups.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-red-600 text-white font-bold py-3 rounded-xl text-sm hover:bg-red-700 transition-colors disabled:opacity-60"
            >
              {loading ? (mode === 'login' ? 'Signing in…' : 'Creating account…') : (mode === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </div>

          <div className="text-center mt-5 pt-5 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
              <button
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
                className="text-red-600 font-semibold"
              >
                {mode === 'login' ? 'Register' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>

        {/* Demo hint */}
        <div className="mt-4 bg-blue-50 rounded-2xl p-4 text-center border border-blue-100">
          <p className="text-xs text-blue-700 font-medium">Demo Account</p>
          <p className="text-xs text-blue-600 mt-0.5">Phone: 9876543210 · Password: password123</p>
          <p className="text-xs text-blue-500 mt-0.5">(After running: npm run seed)</p>
        </div>
      </div>
    </div>
  );
}
