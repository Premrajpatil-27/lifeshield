# LifeShield Full Stack

See backend/README.md for complete setup instructions and running steps.

Quick start:
1. Start MongoDB
2. cd backend && npm install && npm run seed && npm run dev
3. cd frontend && npm install && npm run dev
4. Open http://localhost:3000

## What's new in this update

**Bug fixes**
- Aadhaar / document upload (Family → Docs) now actually opens a file picker and uploads to the backend instead of doing nothing.
- Medical report upload (Health → Reports) now uploads the real file and runs AI analysis via the backend instead of a fake timer.
- "Register as Donor" (Community → Blood) now opens a real form and registers you in the database instead of doing nothing.
- Removed a stray junk folder (`backend/{src...`) left over from a bad zip/copy.

**New features**
- **Women's Health** tab in Health Center: period pain, irregular/early periods, pregnancy precautions, and diet do's/don'ts for periods and pregnancy.
- **Nashik Mahanagar Palika (NMC) Admin Panel**: a new `Admin` tab (visible only to admin accounts) to post/manage notices for water supply cuts, road construction, power outages, health camps, and general announcements.
- Municipal notices are now shown to all users on the **Home** screen banner and in a dedicated **Notices** tab under Community.
- Expanded hospital data with **doctor rosters** showing real qualifications (MBBS, BDS, MD, MS, etc.) and added a **Medical Colleges** section (MUHS, dental college, government medical college, etc.) under Emergency.

See `backend/README.md` for the admin demo login and full API reference.
