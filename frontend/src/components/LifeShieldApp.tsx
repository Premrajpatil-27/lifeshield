'use client';
import { useState } from 'react';
import { Home, AlertTriangle, Users, Heart, Globe, LogOut, ShieldCheck } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { Language } from '@/data/translations';
import HomeScreen from './HomeScreen';
import EmergencyScreen from './EmergencyScreen';
import FamilyScreen from './FamilyScreen';
import HealthScreen from './HealthScreen';
import CommunityScreen from './CommunityScreen';
import AdminScreen from './AdminScreen';

type Tab = 'home' | 'emergency' | 'family' | 'health' | 'community' | 'admin';

export default function LifeShieldApp() {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('home');
  const [darkMode, setDarkMode] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const langs: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
  ];

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col max-w-md mx-auto relative shadow-2xl">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">LS</span>
            </div>
            <div>
              <p className="font-black text-red-600 text-base leading-none">{t('appName')}</p>
              <p className="text-gray-400 text-xs leading-none mt-0.5">Emergency Ready</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Language selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300"
              >
                <Globe size={13} />
                {lang.toUpperCase()}
              </button>
              {showLangMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 min-w-[120px]">
                  {langs.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setShowLangMenu(false); }}
                      className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between ${lang === l.code ? 'text-red-600 font-semibold' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      <span>{l.native}</span>
                      {lang === l.code && <span className="text-red-600">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            {/* Logout */}
            <button
              onClick={logout}
              title="Logout"
              className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto pb-20">
          {tab === 'home' && <HomeScreen setTab={setTab} />}
          {tab === 'emergency' && <EmergencyScreen />}
          {tab === 'family' && <FamilyScreen />}
          {tab === 'health' && <HealthScreen />}
          {tab === 'community' && <CommunityScreen />}
          {tab === 'admin' && <AdminScreen />}
        </main>

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-2 py-1 z-20 flex items-center justify-around">
          {([
            { id: 'home', icon: Home, label: t('home') },
            { id: 'emergency', icon: AlertTriangle, label: t('emergency') },
            { id: 'family', icon: Users, label: t('family') },
            { id: 'health', icon: Heart, label: t('health') },
            { id: 'community', icon: Globe, label: t('community') },
            ...(user?.isAdmin ? [{ id: 'admin' as Tab, icon: ShieldCheck, label: 'Admin' }] : []),
          ] as { id: Tab; icon: React.ElementType; label: string }[]).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`nav-item ${tab === id ? 'active' : ''} flex-1`}
            >
              {id === 'emergency' ? (
                <div className={`p-1.5 rounded-xl ${tab === 'emergency' ? 'bg-red-600' : 'bg-red-50 dark:bg-red-900/20'}`}>
                  <Icon size={18} className={tab === 'emergency' ? 'text-white' : 'text-red-500'} />
                </div>
              ) : (
                <Icon size={18} />
              )}
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </nav>

        {/* Overlay close lang menu */}
        {showLangMenu && (
          <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
        )}
      </div>
    </div>
  );
}
