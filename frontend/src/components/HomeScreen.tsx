'use client';
import { useState, useEffect } from 'react';
import { Shield, Folder, User, FileText, Hospital, Pill, ActivitySquare, Droplets, BookOpen, Users, Heart, LifeBuoy } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { notices as noticesApi } from '@/lib/api';

type Tab = 'home' | 'emergency' | 'family' | 'health' | 'community' | 'admin';

export default function HomeScreen({ setTab }: { setTab: (t: Tab) => void }) {
  const { t } = useLang();
  const [urgentNotices, setUrgentNotices] = useState<any[]>([]);

  useEffect(() => {
    noticesApi.list()
      .then(res => {
        if (res.success) {
          // Show water and road notices first on the home banner — most disruptive to daily life
          const relevant = res.notices.filter((n: any) => n.type === 'water' || n.type === 'road' || n.severity === 'high');
          setUrgentNotices(relevant.slice(0, 3));
        }
      })
      .catch(() => { /* network error — skip banner */ });
  }, []);

  const score = 45;
  const scoreColor = score < 40 ? 'bg-red-500' : score < 70 ? 'bg-orange-500' : 'bg-green-500';

  const features = [
    { icon: Folder, label: t('emergencyFolder'), desc: t('emergencyFolderDesc'), color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20', tab: 'family' as Tab },
    { icon: User, label: t('medicalProfile'), desc: t('medicalProfileDesc'), color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', tab: 'family' as Tab },
    { icon: FileText, label: t('insuranceAssist'), desc: t('insuranceAssistDesc'), color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', tab: 'health' as Tab },
    { icon: Hospital, label: t('hospitalFinder'), desc: t('hospitalFinderDesc'), color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', tab: 'emergency' as Tab },
    { icon: Pill, label: t('medicineAssist'), desc: t('medicineAssistDesc'), color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20', tab: 'health' as Tab },
    { icon: ActivitySquare, label: t('reportAnalyzer'), desc: t('reportAnalyzerDesc'), color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20', tab: 'health' as Tab },
    { icon: Droplets, label: t('bloodNetwork'), desc: t('bloodNetworkDesc'), color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', tab: 'community' as Tab },
    { icon: LifeBuoy, label: t('firstAid'), desc: t('firstAidDesc'), color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20', tab: 'health' as Tab },
    { icon: BookOpen, label: t('safetyCenter'), desc: t('safetyCenterDesc'), color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20', tab: 'health' as Tab },
    { icon: Heart, label: t('socialHelp'), desc: t('socialHelpDesc'), color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-900/20', tab: 'community' as Tab },
    { icon: Users, label: t('community'), desc: t('communityDesc'), color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-900/20', tab: 'community' as Tab },
    { icon: Shield, label: t('secondOpinion'), desc: t('secondOpinionDesc'), color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20', tab: 'health' as Tab },
  ];

  const readinessItems = [
    { label: t('aadhaar'), done: true },
    { label: t('insurance'), done: false },
    { label: t('bloodGroup'), done: true },
    { label: t('conditions'), done: false },
    { label: t('emergencyFolder'), done: false },
  ];

  return (
    <div className="px-4 py-5 space-y-6">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-600 to-red-800 rounded-3xl p-6 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-10 translate-x-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-8 -translate-x-8" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={20} className="text-red-200" />
            <span className="text-red-200 text-xs font-medium uppercase tracking-wide">LifeShield</span>
          </div>
          <h1 className="text-3xl font-black leading-tight mb-3 whitespace-pre-line">{t('heroTitle')}</h1>
          <p className="text-red-100 text-sm leading-relaxed mb-5">{t('heroSubtitle')}</p>
          <div className="flex gap-3">
            <button
              onClick={() => setTab('family')}
              className="flex-1 bg-white text-red-600 font-bold py-3 px-4 rounded-xl text-sm hover:bg-red-50 transition-colors"
            >
              {t('getStarted')}
            </button>
            <button
              onClick={() => setTab('emergency')}
              className="bg-red-500 text-white font-bold py-3 px-4 rounded-xl text-sm border border-red-400 hover:bg-red-400 transition-colors"
            >
              🆘 SOS
            </button>
          </div>
        </div>
      </div>

      {/* Municipal Notices Banner (Nashik Mahanagar Palika) */}
      {urgentNotices.length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl border border-orange-100 dark:border-orange-800 overflow-hidden">
          <div className="px-4 py-2.5 bg-orange-100 dark:bg-orange-900/40 flex items-center justify-between">
            <p className="text-xs font-bold text-orange-800 dark:text-orange-300">📢 NMC Notices</p>
            <button onClick={() => setTab('community')} className="text-[10px] font-semibold text-orange-700 dark:text-orange-400">View all →</button>
          </div>
          <div className="divide-y divide-orange-100 dark:divide-orange-800">
            {urgentNotices.map((n) => (
              <div key={n._id} className="px-4 py-2.5 flex items-start gap-2">
                <span className="text-base flex-shrink-0">{n.type === 'water' ? '💧' : n.type === 'road' ? '🚧' : '⚠️'}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 leading-tight">{n.title}</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">{n.area}{n.ward ? ` • ${n.ward}` : ''} · {new Date(n.startDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Readiness Score */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-bold text-gray-900 dark:text-gray-100">{t('readinessScore')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('readinessScoreDesc')}</p>
          </div>
          <div className="text-right">
            <span className={`text-3xl font-black ${score < 40 ? 'text-red-600' : score < 70 ? 'text-orange-600' : 'text-green-600'}`}>{score}</span>
            <p className="text-xs text-gray-400">/100</p>
          </div>
        </div>
        <div className="readiness-bar mb-4">
          <div className={`readiness-fill ${scoreColor}`} style={{ width: `${score}%` }} />
        </div>
        <div className="space-y-2">
          {readinessItems.map((item, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">{item.label}</span>
              <span className={`pill text-xs ${item.done ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                {item.done ? `✓ ${t('complete')}` : `⏳ ${t('pending')}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="section-title">{t('features')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {features.map((f, i) => (
            <button key={i} onClick={() => setTab(f.tab)} className="feature-card text-left">
              <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center mb-3`}>
                <f.icon size={20} className={f.color} />
              </div>
              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 leading-tight">{f.label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight">{f.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Offline Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-center gap-3 border border-blue-100 dark:border-blue-800">
        <span className="text-2xl">📱</span>
        <div>
          <p className="font-semibold text-blue-800 dark:text-blue-300 text-sm">{t('offlineMode')}</p>
          <p className="text-xs text-blue-600 dark:text-blue-400">Critical info available without internet</p>
        </div>
      </div>
    </div>
  );
}
