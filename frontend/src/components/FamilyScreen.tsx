'use client';
import { useState, useEffect, useRef } from 'react';
import { Plus, Upload, CheckCircle, XCircle, Phone, Trash2, Loader2 } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { documents as documentsApi } from '@/lib/api';

interface Member {
  id: number;
  name: string;
  relation: string;
  age: number;
  blood: string;
  conditions: string[];
  medications: string[];
  allergies: string;
  phone: string;
  emoji: string;
}

const INITIAL_MEMBERS: Member[] = [
  { id: 1, name: 'Rajesh Patil', relation: 'Self', age: 45, blood: 'B+', conditions: ['Diabetes', 'Hypertension'], medications: ['Metformin 500mg', 'Amlodipine 5mg'], allergies: 'Penicillin', phone: '+91-9876543210', emoji: '👨' },
  { id: 2, name: 'Sunita Patil', relation: 'Spouse', age: 42, blood: 'O+', conditions: ['Asthma'], medications: ['Salbutamol Inhaler'], allergies: 'None', phone: '+91-9876543211', emoji: '👩' },
  { id: 3, name: 'Aarav Patil', relation: 'Son', age: 16, blood: 'B+', conditions: [], medications: [], allergies: 'Dust', phone: '+91-9876543212', emoji: '👦' },
];

const DOCS = [
  { key: 'aadhaar', emoji: '🆔', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
  { key: 'pan', emoji: '💳', color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300' },
  { key: 'drivingLicense', emoji: '🚗', color: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' },
  { key: 'passport', emoji: '✈️', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300' },
  { key: 'ayushman', emoji: '🏥', color: 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300' },
  { key: 'insurance', emoji: '🛡️', color: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300' },
];

export default function FamilyScreen() {
  const { t } = useLang();
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'profiles' | 'documents' | 'contacts'>('profiles');
  const [newMember, setNewMember] = useState({ name: '', age: '', blood: 'O+', relation: '', phone: '' });

  // Document upload state — maps doc key -> uploaded document record
  const [docRecords, setDocRecords] = useState<Record<string, any>>({});
  const [docsLoading, setDocsLoading] = useState(true);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingKeyRef = useRef<string | null>(null);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const relations = ['Self', 'Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Grandfather', 'Grandmother'];

  // Load existing documents from the backend on mount
  useEffect(() => {
    documentsApi.list()
      .then(res => {
        if (res.success) {
          const map: Record<string, any> = {};
          res.documents.forEach((d: any) => { map[d.key] = d; });
          setDocRecords(map);
        }
      })
      .catch(() => { /* not logged in or network error — leave docs empty */ })
      .finally(() => setDocsLoading(false));
  }, []);

  const triggerUpload = (key: string) => {
    setDocError(null);
    pendingKeyRef.current = key;
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const key = pendingKeyRef.current;
    e.target.value = ''; // reset so the same file can be re-selected later
    if (!file || !key) return;

    setUploadingKey(key);
    setDocError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('key', key);
      formData.append('name', t(key));
      const res = await documentsApi.upload(formData);
      if (res.success) {
        setDocRecords(prev => ({ ...prev, [key]: res.document }));
      } else {
        setDocError(res.message || 'Upload failed. Please try again.');
      }
    } catch (err: any) {
      setDocError(err.message || 'Upload failed. Please check your connection and try again.');
    } finally {
      setUploadingKey(null);
      pendingKeyRef.current = null;
    }
  };

  const addMember = () => {
    if (!newMember.name) return;
    const m: Member = {
      id: Date.now(),
      name: newMember.name,
      relation: newMember.relation || 'Family',
      age: parseInt(newMember.age) || 0,
      blood: newMember.blood,
      conditions: [],
      medications: [],
      allergies: 'None',
      phone: newMember.phone,
      emoji: '👤',
    };
    setMembers([...members, m]);
    setNewMember({ name: '', age: '', blood: 'O+', relation: '', phone: '' });
    setShowAddForm(false);
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <h1 className="section-title">{t('familyTitle')}</h1>

      {/* Tabs */}
      <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
        {(['profiles', 'documents', 'contacts'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-700 text-red-600 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            {tab === 'profiles' ? '👤 Profiles' : tab === 'documents' ? '📄 Docs' : '📞 Contacts'}
          </button>
        ))}
      </div>

      {/* Profiles Tab */}
      {activeTab === 'profiles' && (
        <div className="space-y-3">
          {members.map(m => (
            <div
              key={m.id}
              className="member-card cursor-pointer hover:border-red-200 dark:hover:border-red-700 transition-colors"
              onClick={() => setSelectedMember(selectedMember?.id === m.id ? null : m)}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">{m.emoji}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 dark:text-gray-100">{m.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{m.relation} • {m.age} {t('years')}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="pill bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold">{m.blood}</span>
                </div>
              </div>

              {selectedMember?.id === m.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-2">
                      <p className="text-xs text-gray-500">{t('bloodGroup')}</p>
                      <p className="font-bold text-red-600">{m.blood}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-2">
                      <p className="text-xs text-gray-500">{t('age')}</p>
                      <p className="font-bold text-gray-900 dark:text-gray-100">{m.age}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-2">
                      <p className="text-xs text-gray-500">Phone</p>
                      <p className="font-bold text-gray-900 dark:text-gray-100 text-[10px]">{m.phone}</p>
                    </div>
                  </div>
                  {m.conditions.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">⚕️ {t('conditions')}</p>
                      <div className="flex flex-wrap gap-1">
                        {m.conditions.map((c, i) => (
                          <span key={i} className="pill bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {m.medications.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">💊 {t('medications')}</p>
                      <div className="flex flex-wrap gap-1">
                        {m.medications.map((med, i) => (
                          <span key={i} className="pill bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300">{med}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {m.allergies !== 'None' && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">⚠️ {t('allergies')}</p>
                      <span className="pill bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300">{m.allergies}</span>
                    </div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <a href={`tel:${m.phone}`} className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white py-2 rounded-xl text-xs font-bold">
                      <Phone size={12} /> {t('call')}
                    </a>
                    <button
                      onClick={(e) => { e.stopPropagation(); setMembers(members.filter(mem => mem.id !== m.id)); setSelectedMember(null); }}
                      className="flex items-center justify-center gap-1 bg-red-50 dark:bg-red-900/20 text-red-600 py-2 px-4 rounded-xl text-xs font-bold"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Add Member */}
          {showAddForm ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-red-200 dark:border-red-700 space-y-3">
              <h3 className="font-bold text-gray-900 dark:text-gray-100">Add Family Member</h3>
              <input
                placeholder="Full Name"
                value={newMember.name}
                onChange={e => setNewMember({ ...newMember, name: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Age"
                  type="number"
                  value={newMember.age}
                  onChange={e => setNewMember({ ...newMember, age: e.target.value })}
                  className="border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
                <select
                  value={newMember.blood}
                  onChange={e => setNewMember({ ...newMember, blood: e.target.value })}
                  className="border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  {bloodGroups.map(bg => <option key={bg}>{bg}</option>)}
                </select>
              </div>
              <select
                value={newMember.relation}
                onChange={e => setNewMember({ ...newMember, relation: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="">Select Relation</option>
                {relations.map(r => <option key={r}>{r}</option>)}
              </select>
              <input
                placeholder="Phone Number"
                value={newMember.phone}
                onChange={e => setNewMember({ ...newMember, phone: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <div className="flex gap-2">
                <button onClick={addMember} className="flex-1 bg-red-600 text-white py-2.5 rounded-xl text-sm font-bold">{t('save')}</button>
                <button onClick={() => setShowAddForm(false)} className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2.5 rounded-xl text-sm font-bold">{t('cancel')}</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-red-200 dark:border-red-800 rounded-2xl py-4 text-red-600 dark:text-red-400 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
            >
              <Plus size={18} /> {t('addMember')}
            </button>
          )}
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            className="hidden"
            onChange={handleFileSelected}
          />
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('documentsTitle')}</p>
          {docError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3">
              <p className="text-xs text-red-600 dark:text-red-400">⚠️ {docError}</p>
            </div>
          )}
          {DOCS.map((doc) => {
            const record = docRecords[doc.key];
            const isUploaded = !!record;
            const isUploading = uploadingKey === doc.key;
            return (
              <div key={doc.key} className="doc-card">
                <div className={`w-10 h-10 ${doc.color} rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>{doc.emoji}</div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{t(doc.key)}</p>
                  <p className="text-xs text-gray-400">
                    {docsLoading ? 'Checking...' : isUploaded ? `Uploaded${record.fileName ? ` • ${record.fileName}` : ''}` : 'Not uploaded'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isUploaded
                    ? <CheckCircle size={18} className="text-green-500" />
                    : <XCircle size={18} className="text-gray-300 dark:text-gray-600" />}
                  <button
                    onClick={() => triggerUpload(doc.key)}
                    disabled={isUploading}
                    className="flex items-center gap-1 bg-blue-600 text-white rounded-lg px-2 py-1.5 text-xs font-bold disabled:opacity-60"
                  >
                    {isUploading
                      ? <Loader2 size={11} className="animate-spin" />
                      : <Upload size={11} />}
                    {isUploading ? 'Uploading...' : isUploaded ? 'Update' : t('upload')}
                  </button>
                </div>
              </div>
            );
          })}
          <p className="text-xs text-center text-gray-400 pt-2">🔒 All documents encrypted & stored securely</p>
        </div>
      )}

      {/* Contacts Tab */}
      {activeTab === 'contacts' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">Emergency contacts for quick access</p>
          {[
            { label: 'Dr. Suresh Kumar (Family Doctor)', phone: '+91-9876500001', emoji: '👨‍⚕️', type: 'Doctor' },
            { label: 'Rajesh Patil (Self)', phone: '+91-9876543210', emoji: '👨', type: 'Self' },
            { label: 'Sunita Patil (Spouse)', phone: '+91-9876543211', emoji: '👩', type: 'Spouse' },
            { label: 'Suresh Patil (Father)', phone: '+91-9876500002', emoji: '👴', type: 'Parent' },
            { label: 'Meena Patil (Mother)', phone: '+91-9876500003', emoji: '👵', type: 'Parent' },
            { label: 'Neha Sharma (Neighbour)', phone: '+91-9876500004', emoji: '🏠', type: 'Neighbour' },
          ].map((c, i) => (
            <div key={i} className="doc-card">
              <div className="w-10 h-10 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center text-xl flex-shrink-0">{c.emoji}</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{c.label}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{c.phone}</span>
                  <span className="pill bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-[10px]">{c.type}</span>
                </div>
              </div>
              <a href={`tel:${c.phone}`} className="bg-green-600 text-white rounded-xl p-2 flex-shrink-0">
                <Phone size={16} />
              </a>
            </div>
          ))}
          <button className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl py-3 text-gray-500 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <Plus size={16} /> Add Emergency Contact
          </button>
        </div>
      )}
    </div>
  );
}
