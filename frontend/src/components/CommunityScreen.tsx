'use client';
import { useState, useEffect } from 'react';
import { Search, MapPin, Phone, Calendar, Loader2, Droplets, Construction, Zap, Megaphone } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { community as communityApi, notices as noticesApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const BLOOD_DONORS = [
  { name: 'Rahul Deshmukh', blood: 'O+', dist: '0.8 km', last: '3 months ago', available: true },
  { name: 'Priya Joshi', blood: 'A+', dist: '1.2 km', last: '6 months ago', available: true },
  { name: 'Amit Kulkarni', blood: 'B-', dist: '2.1 km', last: '1 month ago', available: false },
  { name: 'Sneha Bagul', blood: 'AB+', dist: '3.0 km', last: '4 months ago', available: true },
  { name: 'Vijay Shinde', blood: 'O-', dist: '3.8 km', last: '2 months ago', available: true },
];

const SOCIAL_RESOURCES = [
  { category: 'freeFood', emoji: '🍱', items: ['Anna Daan Trust – Nashik (10am–1pm daily)', 'Gurudwara Langar – Old Agra Road', 'Iskcon Food Relief – Tidke Colony'] },
  { category: 'freeMedicine', emoji: '💊', items: ['Janaushadhi Kendra – CBS Square', 'Civil Hospital Free OPD – Mon–Sat', 'Rotary Free Medicine Camp – 1st Sunday'] },
  { category: 'bloodCamp', emoji: '🩸', items: ['Red Cross Blood Bank – 0253-2314141', 'Civil Hospital Blood Bank – 108', 'Next camp: July 15, Sarkar Wada'] },
];

const EVENTS = [
  { title: 'Blood Donation Camp', date: 'July 15, 2025', location: 'Sarkar Wada, Nashik', org: 'Red Cross', emoji: '🩸', attending: false },
  { title: 'Free Health Checkup', date: 'July 20, 2025', location: 'Panchvati, Nashik', org: 'Rotary Club', emoji: '❤️', attending: false },
  { title: 'Tree Plantation Drive', date: 'July 22, 2025', location: 'Gangapur Road', org: 'Green Nashik', emoji: '🌱', attending: true },
  { title: 'Road Safety Awareness', date: 'August 1, 2025', location: 'College Road', org: 'Traffic Dept.', emoji: '🛣️', attending: false },
];

export default function CommunityScreen() {
  const { t } = useLang();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'blood' | 'social' | 'events' | 'notices'>('blood');
  const [selectedBlood, setSelectedBlood] = useState('');
  const [events, setEvents] = useState(EVENTS);

  // Blood donor state
  const [donors, setDonors] = useState<any[]>(BLOOD_DONORS);
  const [donorsLoading, setDonorsLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [isRegisteredDonor, setIsRegisteredDonor] = useState(false);
  const [donorForm, setDonorForm] = useState({ blood: user?.bloodGroup || 'O+', city: 'Nashik', area: '' });

  // Municipal notices state
  const [notices, setNotices] = useState<any[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticeFilter, setNoticeFilter] = useState<'all' | 'water' | 'road' | 'power' | 'general' | 'health'>('all');

  const bloodGroups = ['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  // Load real donors from backend (falls back to sample data if it fails / is empty)
  useEffect(() => {
    communityApi.donors()
      .then(res => { if (res.success && res.donors.length > 0) setDonors(res.donors); })
      .catch(() => { /* keep sample fallback data */ })
      .finally(() => setDonorsLoading(false));
  }, []);

  // Load municipal notices
  useEffect(() => {
    noticesApi.list()
      .then(res => { if (res.success) setNotices(res.notices); })
      .catch(() => { /* network error or backend not reachable */ })
      .finally(() => setNoticesLoading(false));
  }, []);

  const filteredDonors = selectedBlood ? donors.filter(d => d.blood === selectedBlood) : donors;
  const filteredNotices = noticeFilter === 'all' ? notices : notices.filter(n => n.type === noticeFilter);

  const handleRegisterDonor = async () => {
    setRegistering(true);
    setRegisterError(null);
    try {
      const res = await communityApi.registerDonor(donorForm);
      if (res.success) {
        setIsRegisteredDonor(true);
        setShowRegisterForm(false);
        // Refresh donor list so the new registration shows up
        communityApi.donors().then(r => { if (r.success) setDonors(r.donors); }).catch(() => {});
      } else {
        setRegisterError(res.message || 'Could not register as donor. Please try again.');
      }
    } catch (err: any) {
      setRegisterError(err.message || 'Please log in to register as a blood donor.');
    } finally {
      setRegistering(false);
    }
  };

  const toggleAttend = (i: number) => {
    setEvents(events.map((e, idx) => idx === i ? { ...e, attending: !e.attending } : e));
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <h1 className="section-title">{t('communityTitle')}</h1>

      {/* Tabs */}
      <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
        {([
          { id: 'blood', label: '🩸 Blood' },
          { id: 'social', label: '❤️ Social' },
          { id: 'events', label: '📅 Events' },
          { id: 'notices', label: '📢 Notices' },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 rounded-lg text-[11px] font-semibold transition-all ${activeTab === tab.id ? 'bg-white dark:bg-gray-700 text-red-600 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Blood Donors */}
      {activeTab === 'blood' && (
        <div className="space-y-4">
          {/* Urgent Request */}
          <div className="bg-red-600 rounded-2xl p-4 text-white">
            <h3 className="font-bold mb-1">🆘 Emergency Blood Request</h3>
            <p className="text-red-100 text-xs mb-3">Post an urgent blood requirement to alert nearby donors</p>
            <button className="bg-white text-red-600 font-bold px-4 py-2 rounded-xl text-sm w-full">
              Post Emergency Request
            </button>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Search size={16} className="text-gray-400 flex-shrink-0" />
            <select
              value={selectedBlood}
              onChange={e => setSelectedBlood(e.target.value)}
              className="flex-1 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="">All Blood Groups</option>
              {bloodGroups.filter(Boolean).map(bg => <option key={bg}>{bg}</option>)}
            </select>
          </div>

          {/* Donors List */}
          <div className="space-y-3">
            {donorsLoading && (
              <div className="flex items-center justify-center gap-2 text-gray-400 text-sm py-4">
                <Loader2 size={16} className="animate-spin" /> Loading donors...
              </div>
            )}
            {!donorsLoading && filteredDonors.map((d, i) => {
              const location = d.dist || d.area || d.city || '';
              const lastDonated = d.last || (d.lastDonation ? new Date(d.lastDonation).toLocaleDateString() : 'Not recorded');
              return (
                <div key={d._id || i} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-3">
                  <div className="w-11 h-11 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                    <span className="text-red-600 dark:text-red-400 font-black text-sm">{d.blood}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{d.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      {location && <span className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={10}/>{location}</span>}
                      <span className="text-xs text-gray-400">Last donated: {lastDonated}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`pill text-[10px] ${d.available ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>
                      {d.available ? '✓ Available' : 'Cooldown'}
                    </span>
                    {d.available && (
                      <a href={d.phone ? `tel:${d.phone}` : undefined} className="bg-red-600 text-white rounded-lg p-1.5">
                        <Phone size={12} />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Register as Donor */}
          <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4 border border-green-100 dark:border-green-800">
            {isRegisteredDonor ? (
              <div className="text-center">
                <p className="font-bold text-green-800 dark:text-green-300">✓ You're registered as a donor</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">Thank you for being ready to help your community.</p>
              </div>
            ) : showRegisterForm ? (
              <div className="space-y-3">
                <h3 className="font-bold text-green-800 dark:text-green-300 text-sm">Register as Blood Donor</h3>
                {registerError && <p className="text-xs text-red-600 dark:text-red-400">⚠️ {registerError}</p>}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={donorForm.blood}
                    onChange={e => setDonorForm({ ...donorForm, blood: e.target.value })}
                    className="border border-green-200 dark:border-green-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    {bloodGroups.filter(Boolean).map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                  <input
                    placeholder="Area (e.g. Panchvati)"
                    value={donorForm.area}
                    onChange={e => setDonorForm({ ...donorForm, area: e.target.value })}
                    className="border border-green-200 dark:border-green-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleRegisterDonor}
                    disabled={registering}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-xl text-sm font-bold disabled:opacity-60"
                  >
                    {registering && <Loader2 size={14} className="animate-spin" />}
                    {registering ? 'Registering...' : 'Confirm Registration'}
                  </button>
                  <button
                    onClick={() => { setShowRegisterForm(false); setRegisterError(null); }}
                    className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2.5 px-4 rounded-xl text-sm font-bold"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="font-bold text-green-800 dark:text-green-300 mb-1">Be a Blood Donor</p>
                <p className="text-xs text-green-600 dark:text-green-400 mb-3">One donation can save up to 3 lives. Register to help your community.</p>
                <button
                  onClick={() => setShowRegisterForm(true)}
                  className="bg-green-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold"
                >
                  Register as Donor
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Social Help */}
      {activeTab === 'social' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Free resources available in your area</p>
          {SOCIAL_RESOURCES.map(s => (
            <div key={s.category} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{s.emoji}</span>
                <h3 className="font-bold text-gray-900 dark:text-gray-100">{t(s.category)}</h3>
              </div>
              <div className="space-y-2">
                {s.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-green-500 mt-0.5 flex-shrink-0 text-sm">•</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Additional Resources */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { emoji: '👕', label: 'Clothing Donation', sub: 'Donate old clothes' },
              { emoji: '📚', label: 'Book Donation', sub: 'Educational support' },
              { emoji: '🏥', label: 'Ayushman Bharat', sub: '₹5L free treatment' },
              { emoji: '💰', label: 'PM Relief Fund', sub: 'Financial assistance' },
            ].map((r, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700 text-center cursor-pointer hover:border-red-200 dark:hover:border-red-700 transition-colors">
                <div className="text-2xl mb-1">{r.emoji}</div>
                <p className="font-semibold text-xs text-gray-900 dark:text-gray-100">{r.label}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{r.sub}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events */}
      {activeTab === 'events' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">Upcoming community events near you</p>
          {events.map((ev, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="text-3xl">{ev.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-gray-900 dark:text-gray-100">{ev.title}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Calendar size={11}/>{ev.date}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={11}/>{ev.location}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">by {ev.org}</p>
                </div>
              </div>
              <button
                onClick={() => toggleAttend(i)}
                className={`mt-3 w-full py-2 rounded-xl text-sm font-bold transition-colors ${ev.attending ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
              >
                {ev.attending ? '✓ Attending' : `Join – ${t('volunteer')}`}
              </button>
            </div>
          ))}

          {/* Notice Board (quick view of municipal notices) */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 border border-blue-100 dark:border-blue-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-blue-800 dark:text-blue-300">📌 Community Notice Board</h3>
              <button onClick={() => setActiveTab('notices')} className="text-xs font-bold text-blue-600 dark:text-blue-400">See all →</button>
            </div>
            {noticesLoading && <p className="text-xs text-blue-500">Loading notices...</p>}
            {!noticesLoading && notices.length === 0 && (
              <p className="text-xs text-blue-500">No active municipal notices right now.</p>
            )}
            {notices.slice(0, 3).map((n) => (
              <p key={n._id} className="text-xs text-blue-700 dark:text-blue-400 py-1.5 border-b border-blue-100 dark:border-blue-800 last:border-0">
                {n.type === 'water' ? '💧' : n.type === 'road' ? '🚧' : n.type === 'power' ? '⚡' : n.type === 'health' ? '🏥' : '📢'} {n.title} — {n.area}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Municipal Notices (Nashik Mahanagar Palika) */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          <div className="bg-blue-600 rounded-2xl p-4 text-white">
            <h3 className="font-bold mb-1 flex items-center gap-2"><Megaphone size={16} /> Nashik Mahanagar Palika</h3>
            <p className="text-blue-100 text-xs">Official notices for water supply, road work, and civic announcements in your area.</p>
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {([
              { id: 'all', label: 'All', icon: Megaphone },
              { id: 'water', label: 'Water', icon: Droplets },
              { id: 'road', label: 'Road', icon: Construction },
              { id: 'power', label: 'Power', icon: Zap },
              { id: 'health', label: 'Health', icon: Megaphone },
              { id: 'general', label: 'General', icon: Megaphone },
            ] as const).map(f => (
              <button
                key={f.id}
                onClick={() => setNoticeFilter(f.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${noticeFilter === f.id ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
              >
                <f.icon size={12} /> {f.label}
              </button>
            ))}
          </div>

          {noticesLoading && (
            <div className="flex items-center justify-center gap-2 text-gray-400 text-sm py-6">
              <Loader2 size={16} className="animate-spin" /> Loading notices...
            </div>
          )}

          {!noticesLoading && filteredNotices.length === 0 && (
            <div className="text-center py-8">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">No notices in this category right now.</p>
            </div>
          )}

          <div className="space-y-3">
            {filteredNotices.map((n) => {
              const typeMeta: Record<string, { emoji: string; bg: string; text: string }> = {
                water: { emoji: '💧', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300' },
                road: { emoji: '🚧', bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-700 dark:text-orange-300' },
                power: { emoji: '⚡', bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-300' },
                health: { emoji: '🏥', bg: 'bg-teal-50 dark:bg-teal-900/20', text: 'text-teal-700 dark:text-teal-300' },
                general: { emoji: '📢', bg: 'bg-gray-50 dark:bg-gray-800', text: 'text-gray-700 dark:text-gray-300' },
              };
              const meta = typeMeta[n.type] || typeMeta.general;
              return (
                <div key={n._id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 ${meta.bg} rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>{meta.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm text-gray-900 dark:text-gray-100">{n.title}</p>
                        {n.severity === 'high' && <span className="pill bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-[10px]">Urgent</span>}
                      </div>
                      {n.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{n.description}</p>}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className={`pill ${meta.bg} ${meta.text} text-[10px] flex items-center gap-1`}><MapPin size={9}/>{n.area}{n.ward ? ` • ${n.ward}` : ''}</span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(n.startDate).toLocaleDateString()}{n.endDate ? ` – ${new Date(n.endDate).toLocaleDateString()}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
