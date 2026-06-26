# 🛡️ LifeShield – Family Emergency & Healthcare Platform

## Quick Start

### Prerequisites
- Node.js 18+ installed (https://nodejs.org)
- npm or yarn

### Run the App

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# http://localhost:3000
```

### Build for Production

```bash
npm run build
npm start
```

---

## Features

| Feature | Status |
|---|---|
| 🌐 Multi-language (English, Hindi, Marathi) | ✅ |
| 🚨 Emergency SOS Dashboard | ✅ |
| 👨‍👩‍👦 Family Health Profiles | ✅ |
| 📄 Document Vault | ✅ |
| 🏥 Hospital Finder | ✅ |
| 🩹 First Aid Guides | ✅ |
| ⚕️ Safety Education | ✅ |
| 💊 Medicine Assistant | ✅ |
| 📊 Medical Report Analyzer (AI) | ✅ |
| 🩸 Blood Donor Network | ✅ |
| ❤️ Social Help Center | ✅ |
| 📅 Community Events | ✅ |
| 🌙 Dark Mode | ✅ |
| 📱 Mobile-first Responsive Design | ✅ |

---

## Tech Stack

- **Next.js 14** – App Router
- **TypeScript** – Type safety
- **Tailwind CSS** – Styling
- **Lucide React** – Icons
- **Context API** – Language state

## Next Steps to Add

1. **Backend**: Add Node.js + Express + PostgreSQL
2. **Auth**: Implement OTP login with Twilio
3. **File Storage**: AWS S3 for document uploads
4. **Maps**: Integrate Google Maps API
5. **AI**: OpenAI/Gemini for real report analysis
6. **Push Notifications**: Firebase for medicine reminders

---

## Folder Structure

```
src/
  app/            → Next.js app router
  components/     → Screen components
    LifeShieldApp.tsx   → Main shell + navigation
    HomeScreen.tsx      → Dashboard
    EmergencyScreen.tsx → SOS + hospitals
    FamilyScreen.tsx    → Profiles + documents
    HealthScreen.tsx    → First aid + medicine + reports
    CommunityScreen.tsx → Blood + social + events
  context/        → Language provider
  data/           → Translations (EN/HI/MR)
```
