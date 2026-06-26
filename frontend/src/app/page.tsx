'use client';
import { useAuth } from '@/context/AuthContext';
import AuthScreen from '@/components/AuthScreen';
import LifeShieldApp from '@/components/LifeShieldApp';

export default function Page() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center mx-auto mb-3 animate-pulse">
            <span className="text-white font-black text-lg">LS</span>
          </div>
          <p className="text-gray-400 text-sm">Loading LifeShield…</p>
        </div>
      </div>
    );
  }

  return user ? <LifeShieldApp /> : <AuthScreen />;
}
