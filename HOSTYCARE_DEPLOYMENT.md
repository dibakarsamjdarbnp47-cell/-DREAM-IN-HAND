# HostyCare cPanel Node.js Deployment Manual — WVDH Platform

This manual provides step-by-step instructions to deploy the **WATCH VIDEO, DREAM IN HAND PVT. LTD. (WVDH)** full-stack application on **HostyCare cPanel** using Phusion Passenger and Node.js 20 or 22.

## 1. GitHub Repository Connection
1. Push this fresh repository to GitHub (ensure `node_modules/`, `.env`, `database/*.sqlite*`, and `uploads/kyc/*` remain ignored via `.gitignore`).
2. Log in to **HostyCare cPanel** and open **Git™ Version Control**.
3. Click **Create**, enable **Clone a Repository**, and enter your GitHub repository URL.

## 2. Repository Directory Setup
- Set **Repository Path** to a private directory outside `public_html`, for example:
  `/home/<cpanel_username>/repositories/wvdh-corporate-erp`
- Set **Repository Name** to `wvdh-corporate-erp`.
- Never place `.git`, `database/`, or `uploads/` inside `public_html`.

## 3. Node.js Application Creation
1. In HostyCare cPanel, navigate to **Software → Setup Node.js App**.
2. Click **Create Application**.

## 4. Node.js Version Selection
- Select **Node.js 20.x** or **Node.js 22.x** (verified compatible with `better-sqlite3` and ESM `app.js`).
- Set **Application mode** to **Production**.

## 5. Application Root
- Set **Application root** to your application directory:
  `/home/<cpanel_username>/wvdh-app` (or the cloned repository folder if deploying directly).
- Set **Application URL** to your primary domain (e.g., `https://dreaminhand.in`).

## 6. Startup File
- Set **Application startup file** to:
  `app.js`

## 7. NPM Installation
1. In the Setup Node.js App panel, click **Run NPM Install**, or connect via SSH/cPanel Terminal and run:
   ```bash
   source /home/<cpanel_username>/nodevenv/wvdh-app/20/bin/activate
   npm ci --omit=dev
   ```
   *(If building directly on the server, install all dependencies with `npm ci` first.)*

## 8. Production Build
Run the production build to compile both the React/Vite frontend (`dist/`) and the Express server bundle (`dist-server/server.mjs`):
```bash
npm run build
```

## 9. Environment Configuration
In **Setup Node.js App → Environment Variables** (or a private `.env` file with `chmod 600 .env` in the Application Root), configure:
- `NODE_ENV=production`
- `PORT=3000` *(Passenger overrides automatically when binding)*
- `APP_URL=https://your-domain.in`
- `DATABASE_PATH=./database/wvdh.sqlite`
- `KYC_ENCRYPTION_KEY=<strong-random-32-plus-character-secret>`
- `SESSION_SECRET=<strong-random-32-plus-character-secret>`
- `ADMIN_BOOTSTRAP_PASSCODE=<optional-first-run-admin-claim-passcode>`
- `RAZORPAY_KEY_ID=<verified-merchant-key-id>`
- `RAZORPAY_KEY_SECRET=<verified-merchant-key-secret>`

## 10. Database & Private Upload Permissions
Ensure SQLite and private KYC upload directories exist and are restricted to the cPanel account owner:
```bash
mkdir -p database/backups uploads/kyc uploads/photos
chmod 750 database database/backups uploads uploads/kyc uploads/photos
```

## 11. Application Restart
- In cPanel **Setup Node.js App**, click **Restart** (or run `touch tmp/restart.txt` inside the application root for Passenger reload).

## 12. Domain Testing & First-Run Admin Claim
1. Open `https://your-domain.in/api/health` and confirm `{ "status": "ok" }`.
2. Visit `https://your-domain.in`, open **Login / Admin Setup**, and complete the one-time **Super Admin Bootstrap** form to create your initial Super Admin account.
3. Verify the 6 Rank Matrix Verification Flags and legal document verification statuses inside the Admin Control Panel before public launch.
