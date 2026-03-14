Job Finder — Full Stack Demo

Backend:
- Node.js + Express + MongoDB
- Multer file uploads (resumes saved to /backend/uploads)
- Email verification and password reset tokens (simulated: tokens returned in responses for dev)
- Admin approves/rejects job posts

Frontend:
- React + Tailwind CSS (pages: Home, Jobs, Job Details, Post Job, Profile, Auth, Employer & Admin dashboards)

Setup:
1. Backend:
   cd backend
   cp .env.example .env
   npm install
   npm run dev

2. Frontend:
   cd frontend
   npm install
   npm start

Notes:
- This is a developer scaffold. Add SMTP config for production email sending, secure file storage, and more validation.
