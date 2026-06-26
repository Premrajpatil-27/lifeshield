'use client';
import { useState, useEffect } from 'react';
import { MapPin, Bell, Phone, Navigation, ChevronDown, GraduationCap, Stethoscope } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { emergency as emergencyApi } from '@/lib/api';

const SOS_NUMBERS = [
  { key: 'ambulance', number: '108', emoji: '🚑', color: 'bg-red-600', pulse: true },
  { key: 'police', number: '100', emoji: '🚔', color: 'bg-blue-700' },
  { key: 'fireBrigade', number: '101', emoji: '🚒', color: 'bg-orange-600' },
  { key: 'womenHelpline', number: '1091', emoji: '👩', color: 'bg-purple-600' },
  { key: 'childHelpline', number: '1098', emoji: '👶', color: 'bg-pink-500' },
  { key: 'disasterResponse', number: '1078', emoji: '🆘', color: 'bg-yellow-600' },
];

// Fallback hospital data shown instantly while the real list loads from the backend
const FALLBACK_HOSPITALS = [
  { id: 1, name: 'Civil Hospital Nashik', dist: '1.2 km', type: 'Government', ayushman: true, phone: '0253-2579455', doctors: [] },
  { id: 2, name: 'Wockhardt Hospital', dist: '2.8 km', type: 'Cardiac', ayushman: false, phone: '0253-6644000', doctors: [] },
  { id: 3, name: 'Lifeline Hospital', dist: '3.5 km', type: 'Trauma Center', ayushman: true, phone: '0253-2312345', doctors: [] },
  { id: 4, name: 'Zen Multi Specialty', dist: '4.1 km', type: 'Best Rated', ayushman: false, phone: '0253-2510100', doctors: [] },
];

export default function EmergencyScreen() {
  const { t } = useLang();
  const [locationShared, setLocationShared] = useState(false);
  const [familyNotified, setFamilyNotified] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [hospitals, setHospitals] = useState<any[]>(FALLBACK_HOSPITALS);
  const [expandedHospital, setExpandedHospital] = useState<number | null>(null);
  const [colleges, setColleges] = useState<any[]>([]);
  const [showColleges, setShowColleges] = useState(false);

  useEffect(() => {
    emergencyApi.hospitals()
      .then(res => { if (res.success) setHospitals(res.hospitals); })
      .catch(() => { /* keep fallback data */ });
    emergencyApi.medicalColleges()
      .then(res => { if (res.success) setColleges(res.colleges); })
      .catch(() => {});
  }, []);

  const handleCall = (number: string, label: string) => {
    if (confirm(`Call ${label} (${number})?`)) {
      window.location.href = `tel:${number}`;
    }
  };

  const filters = ['all', 'nearest', 'government', 'cardiac', 'trauma'];
  const filteredHospitals = activeFilter === 'all'
    ? hospitals
    : activeFilter === 'nearest'
      ? [...hospitals].sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist))
      : hospitals.filter(h => h.type.toLowerCase().includes(activeFilter));

  return (
    <div className="px-4 py-5 space-y-6">
      {/* SOS Header */}
      <div className="bg-red-600 rounded-3xl p-5 text-white text-center">
        <div className="text-4xl mb-2">🆘</div>
        <h1 className="text-2xl font-black">{t('sosTitle')}</h1>
        <p className="text-red-100 text-sm mt-1">{t('sosSubtitle')}</p>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => setLocationShared(true)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${locationShared ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
        >
          <MapPin size={16} />
          {locationShared ? '✓ Location Shared' : t('shareLocation')}
        </button>
        <button
          onClick={() => setFamilyNotified(true)}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${familyNotified ? 'bg-green-600 text-white' : 'bg-orange-500 text-white hover:bg-orange-600'}`}
        >
          <Bell size={16} />
          {familyNotified ? '✓ Family Notified' : t('notifyFamily')}
        </button>
      </div>

      {/* Emergency Buttons */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">Emergency Numbers</h2>
        <div className="grid grid-cols-2 gap-3">
          {SOS_NUMBERS.map((s) => (
            <button
              key={s.key}
              onClick={() => handleCall(s.number, t(s.key))}
              className={`sos-btn ${s.color} relative ${s.pulse ? 'sos-pulse' : ''}`}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className="text-base font-black">{t(s.key)}</span>
              <span className="flex items-center gap-1 text-white/80 text-sm font-bold">
                <Phone size={13} /> {s.number}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Hospital Finder */}
      <div>
        <h2 className="section-title">{t('hospitalTitle')}</h2>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3 scrollbar-hide">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${activeFilter === f ? 'bg-red-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {filteredHospitals.map((h) => {
            const isExpanded = expandedHospital === h.id;
            const hasDoctors = h.doctors && h.doctors.length > 0;
            return (
              <div key={h.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="doc-card border-0 shadow-none rounded-none">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🏥</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{h.name}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-gray-500 flex items-center gap-1"><Navigation size={10}/>{h.dist}</span>
                      <span className="pill bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-[10px]">{h.type}</span>
                      {h.ayushman && <span className="pill bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-[10px]">Ayushman ✓</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCall(h.phone, h.name)}
                    className="bg-green-600 text-white rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1 flex-shrink-0"
                  >
                    <Phone size={12} /> {t('call')}
                  </button>
                </div>
                {hasDoctors && (
                  <button
                    onClick={() => setExpandedHospital(isExpanded ? null : h.id)}
                    className="w-full flex items-center justify-center gap-1 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 border-t border-gray-100 dark:border-gray-700"
                  >
                    <Stethoscope size={12} />
                    {isExpanded ? 'Hide Doctors' : `View Doctors (${h.doctors.length})`}
                    <ChevronDown size={12} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                )}
                {isExpanded && hasDoctors && (
                  <div className="px-4 pb-3 space-y-2 bg-gray-50 dark:bg-gray-900/40">
                    {h.doctors.map((d: any) => (
                      <div key={d.id} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{d.name}</p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">{d.specialty}</p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{d.qualification}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">🕒 {d.availableDays}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Medical Colleges */}
      <div>
        <button
          onClick={() => setShowColleges(!showColleges)}
          className="w-full flex items-center justify-between mb-3"
        >
          <h2 className="section-title mb-0">Medical Colleges Near You</h2>
          <ChevronDown size={18} className={`text-gray-400 transition-transform ${showColleges ? 'rotate-180' : ''}`} />
        </button>
        {showColleges && (
          <div className="space-y-3">
            {colleges.map((c) => (
              <div key={c.id} className="doc-card">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <GraduationCap size={18} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{c.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.type} • {c.dist}</p>
                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                    {c.courses.map((course: string) => (
                      <span key={course} className="pill bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-[10px]">{course}</span>
                    ))}
                  </div>
                </div>
                <a href={`tel:${c.phone}`} className="bg-green-600 text-white rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-1 flex-shrink-0">
                  <Phone size={12} />
                </a>
              </div>
            ))}
            {colleges.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Loading medical colleges...</p>
            )}
          </div>
        )}
      </div>

      {/* Insurance Quick Access */}
      <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 border border-green-100 dark:border-green-800">
        <h3 className="font-bold text-green-800 dark:text-green-300 mb-2">🛡️ Insurance Quick Access</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500">Policy No.</p>
            <p className="font-bold text-gray-900 dark:text-gray-100">LIC-2024-XXXX</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500">Claim No.</p>
            <p className="font-bold text-gray-900 dark:text-gray-100">CLM-XXXX-YY</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500">Helpline</p>
            <p className="font-bold text-red-600">1860-266-2666</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500">Coverage</p>
            <p className="font-bold text-green-600">₹5,00,000</p>
          </div>
        </div>
      </div>
    </div>
  );
}
