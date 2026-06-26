'use client';
import { useState, useRef, useEffect } from 'react';
import { Upload, ChevronRight, AlertCircle, Loader2, HeartPulse } from 'lucide-react';
import { useLang } from '@/context/LanguageContext';
import { health as healthApi } from '@/lib/api';

const FIRST_AID = [
  {
    key: 'cpr', emoji: '❤️', steps: [
      'Call 108 immediately',
      'Place hands on center of chest',
      'Push hard and fast – 100–120 compressions/min',
      'Allow chest to fully rise between compressions',
      'If trained: give 2 rescue breaths every 30 compressions',
      'Continue until ambulance arrives'
    ]
  },
  {
    key: 'burns', emoji: '🔥', steps: [
      'Remove from burn source immediately',
      'Cool burn under cold running water for 10–20 min',
      'Do NOT use ice, butter or toothpaste',
      'Cover loosely with clean cloth or cling wrap',
      'Do NOT pop blisters',
      'Seek medical help for burns larger than palm size'
    ]
  },
  {
    key: 'bleeding', emoji: '🩸', steps: [
      'Apply direct pressure with clean cloth',
      'Keep pressure constant for at least 10 minutes',
      'Do NOT remove cloth if soaked – add more on top',
      'Elevate the injured area above heart level',
      'Call 108 if bleeding is severe or won\'t stop'
    ]
  },
  {
    key: 'choking', emoji: '😮', steps: [
      'Ask: "Are you choking?" If yes, act immediately',
      'Give 5 sharp back blows between shoulder blades',
      'Give 5 abdominal thrusts (Heimlich maneuver)',
      'Alternate between back blows and thrusts',
      'Call 108 if object not dislodged',
      'Start CPR if person becomes unconscious'
    ]
  },
  {
    key: 'snakeBite', emoji: '🐍', steps: [
      'Stay calm. Immobilize the bitten limb',
      'Keep bitten area below heart level',
      'Remove tight clothing/jewelry near bite',
      'Do NOT cut the wound or suck venom',
      'Do NOT apply tourniquet or ice',
      'Rush to nearest hospital immediately – call 108'
    ]
  },
  {
    key: 'electricShock', emoji: '⚡', steps: [
      'Do NOT touch the person while connected to electricity',
      'Switch off power or use non-conductive object to separate',
      'Call 108 immediately',
      'Check for breathing and pulse',
      'Begin CPR if necessary',
      'Treat for burns after current is off'
    ]
  },
];

const SAFETY_TOPICS = [
  { key: 'electricSafety', emoji: '⚡', tips: ['Never touch open wires', 'Use MCB/ELCB in home', 'Solar panel safety: disconnect before maintenance', 'Keep children away from switchboards'] },
  { key: 'fireSafety', emoji: '🔥', tips: ['Keep fire extinguisher in kitchen', 'Never leave gas cylinder unattended', 'Know your nearest fire exit', 'Don\'t smother burning oil with water'] },
  { key: 'roadSafety', emoji: '🛣️', tips: ['Always wear helmet', 'Never drink and drive', 'Follow traffic signals', 'Keep emergency contacts in your wallet'] },
  { key: 'disasterSafety', emoji: '🌊', tips: ['Keep emergency kit ready', 'Know your evacuation route', 'Store 3 days of water and food', 'Register with local disaster management'] },
];

const MEDICINES = [
  { name: 'Paracetamol (Crocin)', use: 'Fever, headache, mild pain', dose: '500mg-1g every 4-6 hours', warning: 'Do not exceed 4g/day', safe: true },
  { name: 'ORS (Electral)', use: 'Dehydration, diarrhea', dose: 'As directed on packet', warning: 'Consult doctor for children under 2', safe: true },
  { name: 'Omeprazole (Omez)', use: 'Acidity, stomach ulcers', dose: '20mg once daily before food', warning: 'Long-term use needs doctor advice', safe: true },
  { name: 'Cetirizine (Okacet)', use: 'Allergy, runny nose', dose: '10mg once daily', warning: 'May cause drowsiness', safe: true },
];

// ── Women's Health content ──────────────────────────────────────
const WOMEN_TOPICS = [
  {
    key: 'periodPain', emoji: '🩸', title: 'Period Pain (Dysmenorrhea)',
    points: [
      'Mild to moderate cramps in the lower abdomen are common and usually normal',
      'A warm compress or heating pad on the abdomen or lower back can ease cramps',
      'Light activity like walking or gentle stretching/yoga often helps more than bed rest',
      'Staying hydrated and reducing caffeine/salty food may reduce bloating and cramps',
      'Over-the-counter pain relief (e.g. paracetamol) can help — confirm dosage with a pharmacist or doctor',
      '⚠️ See a doctor if pain is severe, stops you from daily activities, or worsens over time'
    ]
  },
  {
    key: 'irregularPeriods', emoji: '📅', title: 'Early / Irregular Periods',
    points: [
      'A cycle is usually counted from 21–35 days; occasional variation is common and not always a concern',
      'Stress, sudden weight change, travel, intense exercise, or poor sleep can shift cycle timing',
      'Keeping a simple period-tracking log helps you and your doctor spot real patterns',
      'Conditions like PCOS or thyroid imbalance can also cause irregular or early cycles',
      '⚠️ Consult a gynaecologist if periods are missed for 3+ months, very heavy, or irregular for several months in a row'
    ]
  },
  {
    key: 'pregnancyPrecautions', emoji: '🤰', title: 'Pregnancy Precautions',
    points: [
      'Start prenatal vitamins (especially folic acid) as advised by your doctor, ideally before conception',
      'Schedule regular antenatal check-ups to monitor your health and the baby\'s growth',
      'Avoid alcohol, smoking, and unprescribed medication during pregnancy',
      'Avoid heavy lifting, very strenuous exercise, and prolonged standing in late pregnancy',
      'Get recommended vaccinations (like Tetanus toxoid) as per your doctor\'s schedule',
      'Watch for warning signs: heavy bleeding, severe abdominal pain, severe headache, or reduced baby movement — seek care immediately'
    ]
  },
  {
    key: 'pregnancyDiet', emoji: '🥗', title: 'Pregnancy: What to Eat & Avoid',
    points: [
      '✅ Eat: iron-rich foods (leafy greens, dal, jaggery), protein (eggs, milk, pulses), and fresh fruit',
      '✅ Eat: calcium-rich foods (milk, curd, ragi) to support bone health for you and baby',
      '✅ Stay well hydrated with water, coconut water, and fresh fruit juices',
      '❌ Avoid: raw or undercooked meat, eggs, and unpasteurized dairy',
      '❌ Avoid: excess caffeine, alcohol, and raw papaya/pineapple in large amounts',
      '❌ Avoid: high-mercury fish and excessive processed/junk food',
      '⚠️ Always personalize your diet with your doctor or a nutritionist, especially if you have diabetes or other conditions'
    ]
  },
  {
    key: 'periodDiet', emoji: '🍲', title: 'Period Time: What to Eat & Avoid',
    points: [
      '✅ Eat: iron-rich foods (spinach, dates, jaggery, beans) to help replace lost iron',
      '✅ Eat: warm foods, ginger or chamomile tea, and small frequent meals to ease bloating',
      '✅ Eat: foods with magnesium and omega-3 (nuts, seeds, fish) which may reduce cramping',
      '❌ Avoid/limit: excess salt and processed food, which increase bloating and water retention',
      '❌ Avoid/limit: too much caffeine and sugary drinks, which can worsen mood swings and cramps',
      '❌ Avoid/limit: alcohol, which can worsen fatigue and dehydration during this time'
    ]
  },
  {
    key: 'menstrualHygiene', emoji: '🧼', title: 'Menstrual Hygiene Basics',
    points: [
      'Change pads every 4–6 hours and tampons/menstrual cups as per product instructions',
      'Wash hands before and after changing protection',
      'Use plain water or a mild, unscented wash for the genital area — avoid harsh soaps or douching',
      'Wear breathable cotton innerwear and change out of damp clothing promptly',
      '⚠️ Unusual odor, itching, or prolonged irritation should be checked by a doctor'
    ]
  },
];

const WOMEN_HELPLINES = [
  { label: 'Women Helpline (National)', number: '1091' },
  { label: 'National Commission for Women', number: '7827170170' },
  { label: 'Ayushman Bharat Maternity Support', number: '14555' },
];

export default function HealthScreen() {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState<'firstaid' | 'safety' | 'medicine' | 'reports' | 'women'>('firstaid');
  const [expandedFA, setExpandedFA] = useState<string | null>(null);
  const [expandedSafety, setExpandedSafety] = useState<string | null>(null);
  const [expandedWomen, setExpandedWomen] = useState<string | null>(null);
  const [reportAnalysis, setReportAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load previously uploaded reports on mount
  useEffect(() => {
    healthApi.listReports()
      .then(res => { if (res.success) setReports(res.reports); })
      .catch(() => { /* not logged in or network error */ });
  }, []);

  const triggerFilePicker = () => {
    setUploadError(null);
    fileInputRef.current?.click();
  };

  const handleReportSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setAnalyzing(true);
    setReportAnalysis(null);
    try {
      // 1. Upload the file
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', file.name);
      formData.append('type', 'blood');
      const uploadRes = await healthApi.uploadReport(formData);
      if (!uploadRes.success) {
        setUploadError(uploadRes.message || 'Upload failed. Please try again.');
        setAnalyzing(false);
        return;
      }
      setReports(prev => [uploadRes.report, ...prev]);

      // 2. Run AI analysis on the uploaded report
      const analyzeRes = await healthApi.analyzeReport(uploadRes.report._id);
      if (analyzeRes.success) {
        setReportAnalysis(analyzeRes.analysis);
      } else {
        setUploadError(analyzeRes.message || 'Analysis failed.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Something went wrong. Please check your connection and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <h1 className="section-title">Health Center</h1>

      {/* Sub Tabs */}
      <div className="grid grid-cols-5 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
        {([
          { id: 'firstaid', label: '🩹 First Aid' },
          { id: 'safety', label: '⚠️ Safety' },
          { id: 'medicine', label: '💊 Medicine' },
          { id: 'women', label: '♀️ Women' },
          { id: 'reports', label: '📊 Reports' },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 rounded-lg text-[9px] font-semibold transition-all ${activeTab === tab.id ? 'bg-white dark:bg-gray-700 text-red-600 shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* First Aid */}
      {activeTab === 'firstaid' && (
        <div className="space-y-3">
          <p className="section-sub">{t('firstAidTitle')}</p>
          {FIRST_AID.map(fa => (
            <div key={fa.key} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <button
                onClick={() => setExpandedFA(expandedFA === fa.key ? null : fa.key)}
                className="w-full flex items-center gap-3 p-4"
              >
                <span className="text-2xl">{fa.emoji}</span>
                <span className="flex-1 text-left font-semibold text-gray-900 dark:text-gray-100">{t(fa.key)}</span>
                <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedFA === fa.key ? 'rotate-90' : ''}`} />
              </button>
              {expandedFA === fa.key && (
                <div className="px-4 pb-4 space-y-2 border-t border-gray-100 dark:border-gray-700 pt-3">
                  {fa.steps.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{step}</p>
                    </div>
                  ))}
                  <button
                    onClick={() => window.location.href = 'tel:108'}
                    className="w-full mt-2 bg-red-600 text-white py-2.5 rounded-xl text-sm font-bold"
                  >
                    🚑 Call 108 – Ambulance
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Safety */}
      {activeTab === 'safety' && (
        <div className="space-y-3">
          <p className="section-sub">{t('safetyTitle')}</p>
          {SAFETY_TOPICS.map(s => (
            <div key={s.key} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <button
                onClick={() => setExpandedSafety(expandedSafety === s.key ? null : s.key)}
                className="w-full flex items-center gap-3 p-4"
              >
                <span className="text-2xl">{s.emoji}</span>
                <span className="flex-1 text-left font-semibold text-gray-900 dark:text-gray-100">{t(s.key)}</span>
                <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedSafety === s.key ? 'rotate-90' : ''}`} />
              </button>
              {expandedSafety === s.key && (
                <div className="px-4 pb-4 space-y-2 border-t border-gray-100 dark:border-gray-700 pt-3">
                  {s.tips.map((tip, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <span className="text-orange-500 mt-0.5 flex-shrink-0">•</span>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{tip}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Medicine */}
      {activeTab === 'medicine' && (
        <div className="space-y-4">
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 flex gap-2 border border-orange-100 dark:border-orange-800">
            <AlertCircle size={16} className="text-orange-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-orange-700 dark:text-orange-300">Information for educational purposes. Always follow your doctor's prescription.</p>
          </div>
          <div className="space-y-3">
            {MEDICINES.map((med, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💊</span>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-gray-100 text-sm">{med.name}</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Use: {med.use}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Dose: {med.dose}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <AlertCircle size={11} className="text-orange-500" />
                      <p className="text-xs text-orange-600 dark:text-orange-400">{med.warning}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Medication Reminder */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 border border-blue-100 dark:border-blue-800">
            <h3 className="font-bold text-blue-800 dark:text-blue-300 mb-2">⏰ Medicine Reminders</h3>
            {[
              { med: 'Metformin 500mg', time: '8:00 AM', taken: true },
              { med: 'Amlodipine 5mg', time: '9:00 PM', taken: false },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-blue-100 dark:border-blue-800 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{r.med}</p>
                  <p className="text-xs text-gray-500">{r.time}</p>
                </div>
                <span className={`pill ${r.taken ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'}`}>
                  {r.taken ? '✓ Taken' : '⏳ Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Women's Health */}
      {activeTab === 'women' && (
        <div className="space-y-3">
          <div className="bg-pink-50 dark:bg-pink-900/20 rounded-2xl p-4 border border-pink-100 dark:border-pink-800 flex gap-3">
            <HeartPulse size={22} className="text-pink-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-pink-800 dark:text-pink-300 text-sm">Women's Health Guide</p>
              <p className="text-xs text-pink-600 dark:text-pink-400 mt-0.5">Period care, pregnancy precautions, and nutrition guidance for everyday wellbeing.</p>
            </div>
          </div>

          {WOMEN_TOPICS.map(topic => (
            <div key={topic.key} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <button
                onClick={() => setExpandedWomen(expandedWomen === topic.key ? null : topic.key)}
                className="w-full flex items-center gap-3 p-4"
              >
                <span className="text-2xl">{topic.emoji}</span>
                <span className="flex-1 text-left font-semibold text-gray-900 dark:text-gray-100 text-sm">{topic.title}</span>
                <ChevronRight size={16} className={`text-gray-400 transition-transform ${expandedWomen === topic.key ? 'rotate-90' : ''}`} />
              </button>
              {expandedWomen === topic.key && (
                <div className="px-4 pb-4 space-y-2 border-t border-gray-100 dark:border-gray-700 pt-3">
                  {topic.points.map((point, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <span className={`mt-0.5 flex-shrink-0 text-sm ${point.startsWith('⚠️') ? '' : 'text-pink-500'}`}>{point.startsWith('⚠️') ? '' : '•'}</span>
                      <p className={`text-sm ${point.startsWith('⚠️') ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>{point}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 border border-purple-100 dark:border-purple-800">
            <h3 className="font-bold text-purple-800 dark:text-purple-300 mb-2 text-sm">📞 Women's Health Helplines</h3>
            {WOMEN_HELPLINES.map((h, i) => (
              <a
                key={i}
                href={`tel:${h.number}`}
                className="flex items-center justify-between py-2 border-b border-purple-100 dark:border-purple-800 last:border-0"
              >
                <span className="text-sm text-purple-700 dark:text-purple-300">{h.label}</span>
                <span className="text-sm font-bold text-purple-800 dark:text-purple-200">{h.number}</span>
              </a>
            ))}
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3 border border-yellow-100 dark:border-yellow-800">
            <p className="text-xs text-yellow-700 dark:text-yellow-300">⚠️ This information is for general awareness only and isn't a substitute for medical advice. Please consult a gynaecologist or doctor for personal symptoms, diagnosis, or treatment.</p>
          </div>
        </div>
      )}

      {/* Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            className="hidden"
            onChange={handleReportSelected}
          />
          <div>
            <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-1">{t('reportAnalyzerTitle')}</h2>
            <p className="text-xs text-gray-500">{t('reportTypes')}</p>
          </div>
          <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-3">📊</div>
            <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">{t('uploadReport')}</p>
            <p className="text-xs text-gray-400 mb-4">PDF, JPG, PNG supported</p>
            <button
              onClick={triggerFilePicker}
              disabled={analyzing}
              className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {analyzing ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {analyzing ? 'Analyzing...' : 'Upload & Analyze'}
            </button>
          </div>

          {uploadError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3">
              <p className="text-xs text-red-600 dark:text-red-400">⚠️ {uploadError}</p>
            </div>
          )}

          {analyzing && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-2 animate-pulse">🤖</div>
              <p className="text-blue-700 dark:text-blue-300 font-semibold">AI Analyzing Report...</p>
              <p className="text-xs text-blue-500 mt-1">This may take a moment</p>
            </div>
          )}

          {reportAnalysis && !analyzing && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-3">📋 Analysis Result</h3>
              <div className="space-y-1">
                {reportAnalysis.split('\n').map((line, i) => (
                  <p key={i} className={`text-sm ${line.startsWith('**') ? 'font-bold text-gray-900 dark:text-gray-100 mt-3' : line.startsWith('⚠️') ? 'text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-gray-400'}`}>
                    {line.replace(/\*\*/g, '')}
                  </p>
                ))}
              </div>
            </div>
          )}

          {reports.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Previous Reports</p>
              {reports.map((r) => (
                <div key={r._id} className="doc-card">
                  <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-xl flex-shrink-0">📄</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{r.name}</p>
                    <p className="text-xs text-gray-400">{new Date(r.date || r.createdAt).toLocaleDateString()}</p>
                  </div>
                  {r.analysis && (
                    <button
                      onClick={() => setReportAnalysis(r.analysis)}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 flex-shrink-0"
                    >
                      View
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3 border border-yellow-100 dark:border-yellow-800">
            <p className="text-xs text-yellow-700 dark:text-yellow-300">⚠️ {t('aiDisclaimer')}</p>
          </div>

          {/* Second Opinion */}
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 border border-purple-100 dark:border-purple-800">
            <div className="flex items-start gap-3">
              <span className="text-2xl">👨‍⚕️</span>
              <div>
                <h3 className="font-bold text-purple-800 dark:text-purple-300">{t('secondOpinion')}</h3>
                <p className="text-xs text-purple-600 dark:text-purple-400 mb-3">{t('secondOpinionDesc')}</p>
                <button className="bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-bold">
                  Request Second Opinion →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
