# WATCH VIDEO, DREAM IN HAND PVT. LTD. (WVDH)

**Empowering India's Digital Entrepreneurs**  
ভারতের প্রথম ডুয়েল-লেগ ডিজিটাল ভিডিও অ্যাড ও কনজিউমার ডিরেক্ট সেলিং প্রতিষ্ঠান।

## Overview
Full-stack Corporate Portal, Direct Selling ERP, E-Commerce Storefront, Binary Network Tree, 18-Rank Career & Reward Matrix (`WDH/PROSP/2026-v3`), Video Advertisement Portal, KYC & Nominee Safeguard Center, Bilingual Digital Brochure (English & Bengali), and Role-Based Admin Control Panel built for Node.js 20/22 & SQLite on HostyCare cPanel hosting.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Motion
- **Backend**: Node.js 20/22, Express.js, REST API, `better-sqlite3`, `multer`, `express-rate-limit`
- **Database**: Persistent SQLite (`database/wvdh.sqlite`) with WAL mode, atomic financial/BV transactions, schema migrations, and `.sqlite` backup support
- **Security**: `scrypt` password hashing, AES-256-GCM KYC field encryption, HMAC-SHA256 Senior Secret Codes, server-verified Bearer sessions, private KYC file confinement, and audit logging

## Local Development
```bash
npm install
cp .env.example .env
npm run dev
```

## Production Build & HostyCare Startup
```bash
npm run build
npm start
```
See `HOSTYCARE_DEPLOYMENT.md` for full 12-step HostyCare cPanel deployment instructions.
