'use client';
import { useState, useEffect } from 'react';
import { Loader2, Trash2, Plus, ShieldAlert, Droplets, Construction, Zap, Megaphone, HeartPulse } from 'lucide-react';
import { notices as noticesApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

type NoticeType = 'water' | 'road' | 'power' | 'general' | 'health';

const TYPE_OPTIONS: { id: NoticeType; label: string; icon: any }[] = [
  { id: 'water', label: 'Water Supply', icon: Droplets },
  { id: 'road', label: 'Road Work', icon: Construction },
  { id: 'power', label: 'Power Outage', icon: Zap },
  { id: 'health', label: 'Health Notice', icon: HeartPulse },
  { id: 'general', label: 'General', icon: Megaphone },
];

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function AdminScreen() {
  const { user } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    type: 'water' as NoticeType,
    title: '',
    description: '',
    area: '',
    ward: '',
    startDate: todayISO(),
    endDate: '',
    severity: 'medium' as 'low' | 'medium' | 'high',
  });

  const loadNotices = () => {
    setLoading(true);
    noticesApi.list()
      .then(res => { if (res.success) setNotices(res.notices); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadNotices(); }, []);

  const resetForm = () => {
    setForm({ type: 'water', title: '', description: '', area: '', ward: '', startDate: todayISO(), endDate: '', severity: 'medium' });
    setFormError(null);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.area || !form.startDate) {
      setFormError('Title, area and start date are required.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await noticesApi.create({
        type: form.type,
        title: form.title,
        description: form.description,
        area: form.area,
        ward: form.ward,
        startDate: form.startDate,
        endDate: form.endDate || undefined,
        severity: form.severity,
      });
      if (res.success) {
        resetForm();
        setShowForm(false);
        loadNotices();
      } else {
        setFormError(res.message || 'Could not post notice.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await noticesApi.remove(id);
      setNotices(prev => prev.filter(n => n._id !== id));
    } catch {
      // ignore — list will just stay as-is if delete fails
    }
  };

  if (!user?.isAdmin) {
    return (
      <div className="px-4 py-10 text-center space-y-3">
        <ShieldAlert size={40} className="text-gray-300 dark:text-gray-600 mx-auto" />
        <p className="font-bold text-gray-700 dark:text-gray-300">Admin Access Required</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">This panel is restricted to Nashik Mahanagar Palika administrators.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5">
      <div>
        <h1 className="section-title">NMC Admin Panel</h1>
        <p className="section-sub mb-0">Post and manage civic notices shown to all LifeShield users</p>
      </div>

      {/* New Notice button / form */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} /> Post New Notice
        </button>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-blue-200 dark:border-blue-700 space-y-3">
          <h3 className="font-bold text-gray-900 dark:text-gray-100">New Notice</h3>
          {formError && <p className="text-xs text-red-600 dark:text-red-400">⚠️ {formError}</p>}

          {/* Type selector */}
          <div className="grid grid-cols-5 gap-1.5">
            {TYPE_OPTIONS.map(opt => (
              <button
                key={opt.id}
                onClick={() => setForm({ ...form, type: opt.id })}
                className={`flex flex-col items-center gap-1 py-2 rounded-xl text-[9px] font-semibold transition-colors ${form.type === opt.id ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
              >
                <opt.icon size={14} />
                {opt.label}
              </button>
            ))}
          </div>

          <input
            placeholder="Title (e.g. Water Supply Off — Pipeline Repair)"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Area (e.g. Panchvati, or All Zones)"
              value={form.area}
              onChange={e => setForm({ ...form, area: e.target.value })}
              className="border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
            <input
              placeholder="Ward (optional)"
              value={form.ward}
              onChange={e => setForm({ ...form, ward: e.target.value })}
              className="border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-gray-400">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-400">End Date (optional)</label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-gray-400">Severity</label>
            <div className="flex gap-2 mt-1">
              {(['low', 'medium', 'high'] as const).map(sev => (
                <button
                  key={sev}
                  onClick={() => setForm({ ...form, severity: sev })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${form.severity === sev ? (sev === 'high' ? 'bg-red-600 text-white' : sev === 'medium' ? 'bg-orange-500 text-white' : 'bg-gray-400 text-white') : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-bold disabled:opacity-60"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? 'Posting...' : 'Post Notice'}
            </button>
            <button
              onClick={() => { setShowForm(false); resetForm(); }}
              className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2.5 px-4 rounded-xl text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Existing notices */}
      <div>
        <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-3 text-sm">Active Notices ({notices.length})</h2>
        {loading && (
          <div className="flex items-center justify-center gap-2 text-gray-400 text-sm py-6">
            <Loader2 size={16} className="animate-spin" /> Loading...
          </div>
        )}
        <div className="space-y-3">
          {!loading && notices.map((n) => (
            <div key={n._id} className="doc-card items-start">
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                {n.type === 'water' ? '💧' : n.type === 'road' ? '🚧' : n.type === 'power' ? '⚡' : n.type === 'health' ? '🏥' : '📢'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{n.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{n.area}{n.ward ? ` • ${n.ward}` : ''}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {new Date(n.startDate).toLocaleDateString()}{n.endDate ? ` – ${new Date(n.endDate).toLocaleDateString()}` : ''}
                </p>
              </div>
              <button
                onClick={() => handleDelete(n._id)}
                className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg p-2 flex-shrink-0"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {!loading && notices.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-6">No notices posted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
