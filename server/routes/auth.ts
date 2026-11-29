import { Router } from 'express';
import { db, recordAuditLog } from '../db.ts';
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  isValidEmail,
  isValidMobile,
  verifyPassword,
} from '../security.ts';
import { requireAuth } from '../authMiddleware.ts';

export const authRouter = Router();

function createSessionForUser(userId: number, ip: string | undefined): string {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, ip_address) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, userId, expiresAt, ip ?? null);

  return rawToken;
}

authRouter.get('/bootstrap-status', (_req, res) => {
  const adminCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'super_admin'").get() as { c: number }
  ).c;
  const envPasscode = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
  res.json({
    needsAdminSetup: adminCount === 0,
    envPasscodeConfigured: envPasscode,
  });
});

authRouter.post('/bootstrap-admin', (req, res) => {
  const existingCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'super_admin'").get() as { c: number }
  ).c;
  if (existingCount > 0) {
    res.status(409).json({ error: 'Super Admin account is already configured.' });
    return;
  }

  const { fullName, email, mobile, password, bootstrapPasscode } = req.body as Record<string, string>;
  const configuredPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
  if (configuredPasscode && bootstrapPasscode !== configuredPasscode) {
    res.status(403).json({ error: 'Invalid admin bootstrap passcode.' });
    return;
  }

  if (!fullName || fullName.trim().length < 2) {
    res.status(400).json({ error: 'Full name is required.' });
    return;
  }
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (!mobile || !isValidMobile(mobile)) {
    res.status(400).json({ error: 'Valid 10-digit Indian mobile number is required.' });
    return;
  }
  if (!password || password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedMobile = mobile.replace(/\D/g, '').slice(-10);

  const dup = db
    .prepare('SELECT id FROM users WHERE email = ? OR mobile = ?')
    .get(normalizedEmail, normalizedMobile);
  if (dup) {
    res.status(409).json({ error: 'Email or mobile is already registered.' });
    return;
  }

  const pwHash = hashPassword(password);
  const tx = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO users (email, mobile, password_hash, role, full_name, status)
         VALUES (?, ?, ?, 'super_admin', ?, 'active')`
      )
      .run(normalizedEmail, normalizedMobile, pwHash, fullName.trim());

    const userId = Number(info.lastInsertRowid);
    db.prepare(
      `INSERT INTO admin_accounts (user_id, department, permissions_json)
       VALUES (?, 'Executive Governance', ?)`
    ).run(userId, JSON.stringify(['*']));

    return userId;
  });

  const userId = tx();
  const token = createSessionForUser(userId, req.ip);

  recordAuditLog({
    actorUserId: userId,
    actorEmail: normalizedEmail,
    actorRole: 'super_admin',
    action: 'BOOTSTRAP_SUPER_ADMIN',
    entityType: 'users',
    entityId: userId,
    ipAddress: req.ip,
  });

  res.status(201).json({
    token,
    user: {
      id: userId,
      email: normalizedEmail,
      mobile: normalizedMobile,
      role: 'super_admin',
      full_name: fullName.trim(),
      memberId: null,
      memberCode: null,
    },
  });
});

authRouter.post('/register-customer', (req, res) => {
  const { fullName, email, mobile, password } = req.body as Record<string, string>;
  if (!fullName || fullName.trim().length < 2) {
    res.status(400).json({ error: 'Full name is required.' });
    return;
  }
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (!mobile || !isValidMobile(mobile)) {
    res.status(400).json({ error: 'Valid 10-digit mobile number is required.' });
    return;
  }
  if (!password || password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedMobile = mobile.replace(/\D/g, '').slice(-10);

  const dup = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (dup) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const pwHash = hashPassword(password);
  const info = db
    .prepare(
      `INSERT INTO users (email, mobile, password_hash, role, full_name, status)
       VALUES (?, ?, ?, 'customer', ?, 'active')`
    )
    .run(normalizedEmail, normalizedMobile, pwHash, fullName.trim());

  const userId = Number(info.lastInsertRowid);
  const token = createSessionForUser(userId, req.ip);

  recordAuditLog({
    actorUserId: userId,
    actorEmail: normalizedEmail,
    actorRole: 'customer',
    action: 'CUSTOMER_REGISTER',
    entityType: 'users',
    entityId: userId,
    ipAddress: req.ip,
  });

  res.status(201).json({
    token,
    user: {
      id: userId,
      email: normalizedEmail,
      mobile: normalizedMobile,
      role: 'customer',
      full_name: fullName.trim(),
      memberId: null,
      memberCode: null,
    },
  });
});

authRouter.post('/login', (req, res) => {
  const { identifier, password } = req.body as { identifier?: string; password?: string };
  if (!identifier || !password) {
    res.status(400).json({ error: 'Email / Mobile / Member ID and password are required.' });
    return;
  }

  const clean = identifier.trim();
  const userRow = db
    .prepare(
      `SELECT u.*, m.id as member_id, m.member_code
       FROM users u
       LEFT JOIN members m ON m.user_id = u.id
       WHERE lower(u.email) = lower(?)
          OR u.mobile = ?
          OR upper(m.member_code) = upper(?)`
    )
    .get(clean, clean.replace(/\D/g, '').slice(-10), clean) as
    | {
        id: number;
        email: string;
        mobile: string;
        password_hash: string;
        role: string;
        full_name: string;
        status: string;
        member_id: number | null;
        member_code: string | null;
      }
    | undefined;

  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }
  if (userRow.status !== 'active') {
    res.status(403).json({ error: `Account is currently ${userRow.status}.` });
    return;
  }

  const token = createSessionForUser(userRow.id, req.ip);

  if (['super_admin', 'admin', 'regional_manager'].includes(userRow.role)) {
    db.prepare("UPDATE admin_accounts SET last_login_at = datetime('now') WHERE user_id = ?").run(
      userRow.id
    );
  }

  recordAuditLog({
    actorUserId: userRow.id,
    actorEmail: userRow.email,
    actorRole: userRow.role,
    action: 'USER_LOGIN',
    entityType: 'users',
    entityId: userRow.id,
    ipAddress: req.ip,
  });

  res.json({
    token,
    user: {
      id: userRow.id,
      email: userRow.email,
      mobile: userRow.mobile,
      role: userRow.role,
      full_name: userRow.full_name,
      memberId: userRow.member_id,
      memberCode: userRow.member_code,
    },
  });
});

authRouter.post('/logout', requireAuth, (req, res) => {
  if (req.sessionTokenHash) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.sessionTokenHash);
  }
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const user = req.authUser!;
  let member = null;
  if (user.memberId) {
    member = db.prepare('SELECT * FROM members WHERE id = ?').get(user.memberId);
  }
  res.json({ user, member });
});

authRouter.post('/forgot-password', (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  const user = db
    .prepare('SELECT id, email FROM users WHERE lower(email) = lower(?)')
    .get(email.trim()) as { id: number; email: string } | undefined;

  if (!user) {
    // Do not leak user existence
    res.json({
      message: 'If the email is registered, a password recovery token has been generated.',
    });
    return;
  }

  const rawResetToken = generateOpaqueToken(16);
  const tokenHash = hashToken(rawResetToken);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  db.prepare(
    'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
  ).run(user.id, tokenHash, expiresAt);

  recordAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    action: 'PASSWORD_RESET_REQUEST',
    entityType: 'users',
    entityId: user.id,
    ipAddress: req.ip,
  });

  // In environments without SMTP configured, return recovery token notice only in non-production or guide user to contact admin
  res.json({
    message:
      'Password recovery request recorded. Use your recovery token within 30 minutes or contact corporate helpdesk (+91 7098607404) for identity verification.',
    previewResetToken: process.env.NODE_ENV !== 'production' ? rawResetToken : undefined,
  });
});

authRouter.post('/reset-password', (req, res) => {
  const { token, newPassword } = req.body as { token?: string; newPassword?: string };
  if (!token || !newPassword || newPassword.length < 8) {
    res.status(400).json({ error: 'Valid recovery token and password (min 8 chars) are required.' });
    return;
  }

  const tokenHash = hashToken(token.trim());
  const row = db
    .prepare(
      `SELECT id, user_id FROM password_resets
       WHERE token_hash = ? AND used = 0 AND expires_at > datetime('now')`
    )
    .get(tokenHash) as { id: number; user_id: number } | undefined;

  if (!row) {
    res.status(400).json({ error: 'Invalid or expired recovery token.' });
    return;
  }

  const pwHash = hashPassword(newPassword);
  const tx = db.transaction(() => {
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      pwHash,
      row.user_id
    );
    db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(row.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.user_id);
  });
  tx();

  res.json({ ok: true, message: 'Password updated successfully. Please sign in.' });
});
