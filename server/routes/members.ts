import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { db, recordAuditLog } from '../db.ts';
import {
  encryptSensitive,
  generateOpaqueToken,
  hashPassword,
  hashSecretCode,
  hashToken,
  isValidEmail,
  isValidMobile,
  maskValue,
  resolveSafePath,
} from '../security.ts';
import { requireAuth } from '../authMiddleware.ts';
import { evaluateRankFromBv, getSetting } from '../bvEngine.ts';

export const membersRouter = Router();

const photosDir = path.resolve('./uploads/photos');
fs.mkdirSync(photosDir, { recursive: true });

const photoUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, photosDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext) && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, or WEBP images up to 3MB are allowed.'));
    }
  },
});

function findAvailableBinarySlot(
  startMemberId: number,
  side: 'left' | 'right'
): { parentId: number; placementSide: 'left' | 'right' } {
  const queue: number[] = [startMemberId];
  const visited = new Set<number>();
  let isRootStep = true;

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const net = db
      .prepare('SELECT left_child_id, right_child_id FROM binary_networks WHERE member_id = ?')
      .get(currentId) as { left_child_id: number | null; right_child_id: number | null } | undefined;

    if (!net) {
      return { parentId: currentId, placementSide: side };
    }

    if (side === 'left') {
      if (!net.left_child_id) {
        return { parentId: currentId, placementSide: 'left' };
      }
      queue.push(net.left_child_id);
      if (!isRootStep && !net.right_child_id) {
        return { parentId: currentId, placementSide: 'right' };
      }
      if (!isRootStep && net.right_child_id) {
        queue.push(net.right_child_id);
      }
    } else {
      if (!net.right_child_id) {
        return { parentId: currentId, placementSide: 'right' };
      }
      queue.push(net.right_child_id);
      if (!isRootStep && !net.left_child_id) {
        return { parentId: currentId, placementSide: 'left' };
      }
      if (!isRootStep && net.left_child_id) {
        queue.push(net.left_child_id);
      }
    }
    isRootStep = false;
  }

  return { parentId: startMemberId, placementSide: side };
}

membersRouter.get('/lookup-sponsor/:code', (req, res) => {
  const code = req.params.code.trim().toUpperCase();
  if (!code) {
    res.status(400).json({ error: 'Sponsor code is required.' });
    return;
  }
  const sponsor = db
    .prepare(
      `SELECT m.id, m.member_code, u.full_name
       FROM members m
       JOIN users u ON u.id = m.user_id
       WHERE upper(m.member_code) = ? AND u.status = 'active'`
    )
    .get(code) as { id: number; member_code: string; full_name: string } | undefined;

  if (!sponsor) {
    res.status(404).json({ error: 'Sponsor Member ID not found.' });
    return;
  }

  res.json({
    sponsorCode: sponsor.member_code,
    sponsorName: sponsor.full_name,
  });
});

membersRouter.post('/register', photoUpload.single('passportPhoto'), (req, res) => {
  try {
    const body = req.body as Record<string, string>;
    const {
      sponsorId = '',
      seniorSecretCode = '',
      placementSide = 'left',
      fullName = '',
      fatherHusbandName = '',
      mobile = '',
      email = '',
      address = '',
      city = '',
      pinCode = '',
      panNumber = '',
      aadhaarNumber = '',
      bankName = '',
      accountNumber = '',
      ifscCode = '',
      nomineeName = '',
      nomineeRelationship = '',
      password = '',
      confirmPassword = '',
    } = body;

    if (!fullName || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Full Name is required.' });
      return;
    }
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Valid Email Address is required.' });
      return;
    }
    if (!mobile || !isValidMobile(mobile)) {
      res.status(400).json({ error: 'Valid 10-digit Indian Mobile Number is required.' });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Portal Password must be at least 8 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }
    if (!['left', 'right'].includes(placementSide)) {
      res.status(400).json({ error: 'Binary placement side must be left or right.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobile.replace(/\D/g, '').slice(-10);

    const existingUser = db
      .prepare('SELECT id FROM users WHERE lower(email) = ? OR mobile = ?')
      .get(normalizedEmail, normalizedMobile);
    if (existingUser) {
      res.status(409).json({ error: 'Email or Mobile number is already registered.' });
      return;
    }

    const memberCount = (db.prepare('SELECT COUNT(*) as c FROM members').get() as { c: number }).c;
    let sponsorMember: { id: number; member_code: string } | undefined;

    if (sponsorId.trim()) {
      sponsorMember = db
        .prepare('SELECT id, member_code FROM members WHERE upper(member_code) = ?')
        .get(sponsorId.trim().toUpperCase()) as { id: number; member_code: string } | undefined;
      if (!sponsorMember) {
        res.status(400).json({ error: 'Specified Sponsor ID does not exist.' });
        return;
      }
    } else if (memberCount > 0) {
      // Allow corporate root fallback if user explicitly leaves blank, or attach to first root member
      sponsorMember = db
        .prepare('SELECT id, member_code FROM members ORDER BY id ASC LIMIT 1')
        .get() as { id: number; member_code: string } | undefined;
    }

    const requireSecret = getSetting('require_senior_secret_code', 'false') === 'true';
    let secretCodeId: number | null = null;
    if (seniorSecretCode.trim()) {
      const codeHash = hashSecretCode(seniorSecretCode);
      const codeRow = db
        .prepare(
          `SELECT id FROM secret_codes
           WHERE code_hash = ? AND is_used = 0 AND (expires_at IS NULL OR expires_at > datetime('now'))`
        )
        .get(codeHash) as { id: number } | undefined;
      if (!codeRow) {
        res.status(400).json({ error: 'Invalid, expired, or already-used Senior Secret Code.' });
        return;
      }
      secretCodeId = codeRow.id;
    } else if (requireSecret && memberCount > 0) {
      res.status(400).json({ error: 'Senior Secret Code is currently required by company policy.' });
      return;
    }

    const pwHash = hashPassword(password);
    const photoFilename = req.file ? req.file.filename : null;
    const rawToken = generateOpaqueToken(32);
    const sessionHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .replace('T', ' ')
      .slice(0, 19);

    const tx = db.transaction(() => {
      const userInfo = db
        .prepare(
          `INSERT INTO users (email, mobile, password_hash, role, full_name, status)
           VALUES (?, ?, ?, 'distributor', ?, 'active')`
        )
        .run(normalizedEmail, normalizedMobile, pwHash, fullName.trim());
      const userId = Number(userInfo.lastInsertRowid);

      const nextSeq = 100001 + memberCount;
      const memberCode = `WVDH${nextSeq}`;

      let parentMemberId: number | null = null;
      let actualSide: 'left' | 'right' | 'root' = 'root';

      if (sponsorMember) {
        const slot = findAvailableBinarySlot(sponsorMember.id, placementSide as 'left' | 'right');
        parentMemberId = slot.parentId;
        actualSide = slot.placementSide;
      }

      const memberInfo = db
        .prepare(
          `INSERT INTO members (
            user_id, member_code, sponsor_member_id, sponsor_member_code,
            placement_side, parent_member_id, secret_code_id, photo_path,
            father_husband_name, address, city, pin_code
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          userId,
          memberCode,
          sponsorMember?.id ?? null,
          sponsorMember?.member_code ?? 'CORPORATE',
          actualSide,
          parentMemberId,
          secretCodeId,
          photoFilename,
          fatherHusbandName.trim() || null,
          address.trim() || null,
          city.trim() || null,
          pinCode.trim() || null
        );
      const memberId = Number(memberInfo.lastInsertRowid);

      db.prepare(
        'INSERT INTO binary_networks (member_id) VALUES (?)'
      ).run(memberId);

      if (parentMemberId && (actualSide === 'left' || actualSide === 'right')) {
        const col = actualSide === 'left' ? 'left_child_id' : 'right_child_id';
        db.prepare(`UPDATE binary_networks SET ${col} = ?, updated_at = datetime('now') WHERE member_id = ?`).run(
          memberId,
          parentMemberId
        );
      }

      db.prepare(
        'INSERT INTO sponsors (member_id, sponsor_member_id, placement_side) VALUES (?, ?, ?)'
      ).run(memberId, sponsorMember?.id ?? null, actualSide);

      if (secretCodeId) {
        db.prepare('UPDATE secret_codes SET is_used = 1, used_by_member_id = ? WHERE id = ?').run(
          memberId,
          secretCodeId
        );
      }

      if (panNumber.trim() || aadhaarNumber.trim() || accountNumber.trim() || bankName.trim()) {
        db.prepare(
          `INSERT INTO kyc_documents (
            member_id, pan_masked, pan_encrypted, aadhaar_masked, aadhaar_encrypted,
            bank_name, account_masked, account_encrypted, ifsc_code, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
        ).run(
          memberId,
          maskValue(panNumber, 4),
          encryptSensitive(panNumber),
          maskValue(aadhaarNumber, 4),
          encryptSensitive(aadhaarNumber),
          bankName.trim() || null,
          maskValue(accountNumber, 4),
          encryptSensitive(accountNumber),
          ifscCode.trim().toUpperCase() || null
        );
      }

      if (nomineeName.trim()) {
        db.prepare(
          `INSERT INTO nominees (member_id, nominee_name, relationship, verification_status)
           VALUES (?, ?, ?, 'pending')`
        ).run(memberId, nomineeName.trim(), nomineeRelationship.trim() || 'Family Member');
      }

      db.prepare(
        'INSERT INTO sessions (token_hash, user_id, expires_at, ip_address) VALUES (?, ?, ?, ?)'
      ).run(sessionHash, userId, expiresAt, req.ip ?? null);

      return {
        userId,
        memberId,
        memberCode,
        sponsorCode: sponsorMember?.member_code ?? 'CORPORATE',
        actualSide,
      };
    });

    const created = tx();

    recordAuditLog({
      actorUserId: created.userId,
      actorEmail: normalizedEmail,
      actorRole: 'distributor',
      action: 'MEMBER_REGISTERED',
      entityType: 'members',
      entityId: created.memberId,
      details: { memberCode: created.memberCode, placementSide: created.actualSide },
      ipAddress: req.ip,
    });

    res.status(201).json({
      token: rawToken,
      user: {
        id: created.userId,
        email: normalizedEmail,
        mobile: normalizedMobile,
        role: 'distributor',
        full_name: fullName.trim(),
        memberId: created.memberId,
        memberCode: created.memberCode,
      },
      welcomeLetter: {
        memberCode: created.memberCode,
        fullName: fullName.trim(),
        sponsorCode: created.sponsorCode,
        placementSide: created.actualSide,
        joiningFee: '₹0 (Zero Joining Fee)',
        registeredAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Member registration failed.',
    });
  }
});

membersRouter.get('/photo/:filename', (req, res) => {
  const safe = resolveSafePath(photosDir, req.params.filename);
  if (!safe || !fs.existsSync(safe)) {
    res.status(404).json({ error: 'Photo not found.' });
    return;
  }
  res.sendFile(safe);
});

membersRouter.get('/dashboard', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.status(404).json({ error: 'Distributor member profile not found for this account.' });
    return;
  }

  const member = db
    .prepare(
      `SELECT m.*, u.email, u.mobile, u.full_name, u.status as account_status,
              su.full_name as sponsor_name
       FROM members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN members sm ON sm.id = m.sponsor_member_id
       LEFT JOIN users su ON su.id = sm.user_id
       WHERE m.id = ?`
    )
    .get(user.memberId) as Record<string, unknown>;

  const rankEval = evaluateRankFromBv(
    Number(member.individual_bv),
    Number(member.group1_bv),
    Number(member.group2_bv)
  );

  const walletBalances = db
    .prepare(
      `SELECT wallet_category,
              SUM(CASE WHEN tx_type = 'credit' AND status = 'available' THEN amount
                       WHEN tx_type = 'debit' AND status != 'cancelled' THEN -amount
                       ELSE 0 END) as available_balance,
              SUM(CASE WHEN tx_type = 'credit' AND status = 'pending' THEN amount ELSE 0 END) as pending_balance
       FROM wallet_transactions
       WHERE member_id = ?
       GROUP BY wallet_category`
    )
    .all(user.memberId);

  const incomeHistory = db
    .prepare(
      'SELECT * FROM wallet_transactions WHERE member_id = ? ORDER BY created_at DESC LIMIT 50'
    )
    .all(user.memberId);

  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? OR member_id = ? ORDER BY created_at DESC LIMIT 25')
    .all(user.id, user.memberId);

  const videoCompletions = db
    .prepare(
      `SELECT vc.*, vt.title, vt.advertiser
       FROM video_task_completions vc
       JOIN video_tasks vt ON vt.id = vc.video_task_id
       WHERE vc.member_id = ?
       ORDER BY vc.created_at DESC LIMIT 30`
    )
    .all(user.memberId);

  const referrals = db
    .prepare(
      `SELECT m.id, m.member_code, u.full_name, m.placement_side, m.current_rank_code,
              m.individual_bv, m.lifetime_bv, m.created_at
       FROM members m
       JOIN users u ON u.id = m.user_id
       WHERE m.sponsor_member_id = ?
       ORDER BY m.created_at DESC`
    )
    .all(user.memberId);

  const kyc = db
    .prepare(
      `SELECT id, member_id, pan_masked, aadhaar_masked, bank_name, account_masked, ifsc_code,
              status, admin_remarks, updated_at
       FROM kyc_documents WHERE member_id = ?`
    )
    .get(user.memberId);

  const nominee = db
    .prepare(
      `SELECT id, member_id, nominee_name, relationship, dob, mobile,
              verification_status, safeguard_rank_benefit, admin_remarks, updated_at
       FROM nominees WHERE member_id = ?`
    )
    .get(user.memberId);

  const rankHistory = db
    .prepare('SELECT * FROM rank_history WHERE member_id = ? ORDER BY achieved_at DESC')
    .all(user.memberId);

  const rewards = db
    .prepare('SELECT * FROM rewards WHERE member_id = ? ORDER BY created_at DESC')
    .all(user.memberId);

  const bvHistory = db
    .prepare('SELECT * FROM bv_transactions WHERE member_id = ? ORDER BY created_at DESC LIMIT 40')
    .all(user.memberId);

  res.json({
    member,
    rankEvaluation: rankEval,
    walletBalances,
    incomeHistory,
    orders,
    videoCompletions,
    referrals,
    kyc,
    nominee,
    rankHistory,
    rewards,
    bvHistory,
  });
});

interface TreeNode {
  id: number;
  memberCode: string;
  fullName: string;
  rankCode: string;
  placementSide: string;
  sponsorCode: string | null;
  individualBv: number;
  group1Bv: number;
  group2Bv: number;
  matchingBv: number;
  carryForwardG1: number;
  carryForwardG2: number;
  leftChild: TreeNode | null;
  rightChild: TreeNode | null;
}

function buildBinarySubtree(memberId: number, depth: number, maxDepth = 4): TreeNode | null {
  if (depth > maxDepth) return null;
  const row = db
    .prepare(
      `SELECT m.id, m.member_code, u.full_name, m.current_rank_code, m.placement_side,
              m.sponsor_member_code, m.individual_bv, m.group1_bv, m.group2_bv,
              m.matching_bv, m.carry_forward_g1, m.carry_forward_g2,
              bn.left_child_id, bn.right_child_id
       FROM members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN binary_networks bn ON bn.member_id = m.id
       WHERE m.id = ?`
    )
    .get(memberId) as
    | {
        id: number;
        member_code: string;
        full_name: string;
        current_rank_code: string;
        placement_side: string;
        sponsor_member_code: string | null;
        individual_bv: number;
        group1_bv: number;
        group2_bv: number;
        matching_bv: number;
        carry_forward_g1: number;
        carry_forward_g2: number;
        left_child_id: number | null;
        right_child_id: number | null;
      }
    | undefined;

  if (!row) return null;

  return {
    id: row.id,
    memberCode: row.member_code,
    fullName: row.full_name,
    rankCode: row.current_rank_code,
    placementSide: row.placement_side,
    sponsorCode: row.sponsor_member_code,
    individualBv: row.individual_bv,
    group1Bv: row.group1_bv,
    group2Bv: row.group2_bv,
    matchingBv: row.matching_bv,
    carryForwardG1: row.carry_forward_g1,
    carryForwardG2: row.carry_forward_g2,
    leftChild: row.left_child_id ? buildBinarySubtree(row.left_child_id, depth + 1, maxDepth) : null,
    rightChild: row.right_child_id ? buildBinarySubtree(row.right_child_id, depth + 1, maxDepth) : null,
  };
}

function isDescendantOrSelf(rootMemberId: number, targetMemberId: number): boolean {
  if (rootMemberId === targetMemberId) return true;
  let curr = targetMemberId;
  const seen = new Set<number>();
  while (curr && !seen.has(curr)) {
    seen.add(curr);
    const row = db
      .prepare('SELECT parent_member_id FROM members WHERE id = ?')
      .get(curr) as { parent_member_id: number | null } | undefined;
    if (!row || !row.parent_member_id) return false;
    if (row.parent_member_id === rootMemberId) return true;
    curr = row.parent_member_id;
  }
  return false;
}

membersRouter.get('/network-tree', requireAuth, (req, res) => {
  const user = req.authUser!;
  const isAdmin = ['super_admin', 'admin', 'regional_manager'].includes(user.role);
  const requestedCode = String(req.query.rootCode || '').trim().toUpperCase();

  let targetId = user.memberId;

  if (requestedCode) {
    const found = db
      .prepare('SELECT id FROM members WHERE upper(member_code) = ?')
      .get(requestedCode) as { id: number } | undefined;
    if (!found) {
      res.status(404).json({ error: 'Member ID not found.' });
      return;
    }
    if (!isAdmin && (!user.memberId || !isDescendantOrSelf(user.memberId, found.id))) {
      res.status(403).json({ error: 'Privacy control: You can only inspect members inside your authorized downline.' });
      return;
    }
    targetId = found.id;
  } else if (isAdmin && !targetId) {
    const rootMember = db.prepare('SELECT id FROM members ORDER BY id ASC LIMIT 1').get() as
      | { id: number }
      | undefined;
    targetId = rootMember?.id ?? null;
  }

  if (!targetId) {
    res.json({ tree: null });
    return;
  }

  const tree = buildBinarySubtree(targetId, 0, 4);
  res.json({ tree });
});
