import { Router } from 'express';
import {
  createDatabaseBackup,
  db,
  listDatabaseBackups,
  recordAuditLog,
} from '../db.ts';
import { requireAuth, requireRole } from '../authMiddleware.ts';
import { creditMemberBvAndPropagate } from '../bvEngine.ts';
import {
  generateOpaqueToken,
  hashPassword,
  hashSecretCode,
  isValidEmail,
  isValidMobile,
} from '../security.ts';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('super_admin', 'admin', 'regional_manager'));

adminRouter.get('/overview', (_req, res) => {
  const membersCount = (db.prepare('SELECT COUNT(*) as c FROM members').get() as { c: number }).c;
  const productsCount = (db.prepare('SELECT COUNT(*) as c FROM products WHERE is_active = 1').get() as { c: number }).c;
  const ordersCount = (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c;
  const pendingKycCount = (db.prepare("SELECT COUNT(*) as c FROM kyc_documents WHERE status = 'pending'").get() as { c: number }).c;
  const pendingWithdrawalsCount = (db.prepare("SELECT COUNT(*) as c FROM withdrawal_requests WHERE status = 'pending'").get() as { c: number }).c;
  const openTicketsCount = (db.prepare("SELECT COUNT(*) as c FROM support_tickets WHERE status IN ('open', 'in_progress')").get() as { c: number }).c;
  const totalSalesRow = db.prepare("SELECT COALESCE(SUM(total_paid), 0) as sum_paid, COALESCE(SUM(total_bv), 0) as sum_bv FROM orders WHERE payment_status = 'verified'").get() as { sum_paid: number; sum_bv: number };

  res.json({
    metrics: {
      membersCount,
      productsCount,
      ordersCount,
      pendingKycCount,
      pendingWithdrawalsCount,
      openTicketsCount,
      verifiedSalesTotal: totalSalesRow.sum_paid,
      verifiedBvTotal: totalSalesRow.sum_bv,
    },
  });
});

adminRouter.get('/members', (_req, res) => {
  const members = db
    .prepare(
      `SELECT m.*, u.email, u.mobile, u.full_name, u.status as user_status, u.role
       FROM members m
       JOIN users u ON u.id = m.user_id
       ORDER BY m.id DESC LIMIT 200`
    )
    .all();
  res.json({ members });
});

adminRouter.post('/members/:id/bv-adjust', requireRole('super_admin', 'admin'), (req, res) => {
  const memberId = Number(req.params.id);
  const { bvAmount, notes } = req.body as { bvAmount?: number; notes?: string };
  const amount = Number(bvAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: 'Positive BV amount is required.' });
    return;
  }

  creditMemberBvAndPropagate({
    memberId,
    bvAmount: amount,
    sourceType: 'admin_adjustment',
    referenceId: `adj:${Date.now()}`,
    notes: notes?.trim() || 'Administrator verified BV adjustment',
    actorUserId: req.authUser!.id,
  });

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'ADMIN_BV_ADJUST',
    entityType: 'members',
    entityId: memberId,
    details: { bvAmount: amount, notes },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.patch('/members/:userId/status', requireRole('super_admin', 'admin'), (req, res) => {
  const userId = Number(req.params.userId);
  const { status } = req.body as { status?: string };
  if (!['active', 'suspended', 'pending'].includes(status || '')) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  db.prepare("UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, userId);
  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'USER_STATUS_UPDATED',
    entityType: 'users',
    entityId: userId,
    details: { status },
    ipAddress: req.ip,
  });
  res.json({ ok: true });
});

adminRouter.get('/secret-codes', (_req, res) => {
  const codes = db
    .prepare(
      `SELECT id, code_prefix, assigned_to_name, is_used, used_by_member_id, expires_at, created_at
       FROM secret_codes ORDER BY id DESC LIMIT 100`
    )
    .all();
  res.json({ codes });
});

adminRouter.post('/secret-codes', requireRole('super_admin', 'admin'), (req, res) => {
  const { assignedToName = '', expiresDays = 30 } = req.body as {
    assignedToName?: string;
    expiresDays?: number;
  };
  const plainCode = `WVDH-${generateOpaqueToken(4).toUpperCase()}`;
  const codeHash = hashSecretCode(plainCode);
  const expiresAt = new Date(Date.now() + Math.max(1, Number(expiresDays) || 30) * 86400000)
    .toISOString()
    .replace('T', ' ')
    .slice(0, 19);

  const info = db
    .prepare(
      `INSERT INTO secret_codes (code_hash, code_prefix, issued_by_user_id, assigned_to_name, expires_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(codeHash, plainCode.slice(0, 8), req.authUser!.id, assignedToName.trim() || null, expiresAt);

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'SECRET_CODE_ISSUED',
    entityType: 'secret_codes',
    entityId: Number(info.lastInsertRowid),
    details: { prefix: plainCode.slice(0, 8), assignedToName },
    ipAddress: req.ip,
  });

  res.status(201).json({
    plainCode,
    note: 'Copy this Senior Secret Code now. For security, only its cryptographic hash is retained on the server.',
  });
});

adminRouter.get('/products', (_req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY id ASC').all();
  res.json({ products });
});

adminRouter.post('/products', requireRole('super_admin', 'admin'), (req, res) => {
  const { sku, name, name_bn, category, description, description_bn, image_url, mrp, distributor_price, bv, stock } =
    req.body as Record<string, string | number>;
  if (!sku || !name || !category) {
    res.status(400).json({ error: 'SKU, name, and category are required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO products (sku, name, name_bn, category, description, description_bn, image_url, mrp, distributor_price, bv, stock)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(sku).trim(),
      String(name).trim(),
      String(name_bn || name).trim(),
      String(category).trim(),
      String(description || '').trim(),
      String(description_bn || description || '').trim(),
      String(image_url || '').trim(),
      Number(mrp) || 0,
      Number(distributor_price) || 0,
      Number(bv) || 0,
      Number(stock) || 0
    );

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'PRODUCT_CREATED',
    entityType: 'products',
    entityId: Number(info.lastInsertRowid),
    ipAddress: req.ip,
  });

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRouter.put('/products/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const { name, name_bn, category, description, description_bn, mrp, distributor_price, bv, stock, is_active } =
    req.body as Record<string, string | number>;

  db.prepare(
    `UPDATE products
     SET name = COALESCE(?, name),
         name_bn = COALESCE(?, name_bn),
         category = COALESCE(?, category),
         description = COALESCE(?, description),
         description_bn = COALESCE(?, description_bn),
         mrp = COALESCE(?, mrp),
         distributor_price = COALESCE(?, distributor_price),
         bv = COALESCE(?, bv),
         stock = COALESCE(?, stock),
         is_active = COALESCE(?, is_active),
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    name ?? null,
    name_bn ?? null,
    category ?? null,
    description ?? null,
    description_bn ?? null,
    mrp != null ? Number(mrp) : null,
    distributor_price != null ? Number(distributor_price) : null,
    bv != null ? Number(bv) : null,
    stock != null ? Number(stock) : null,
    is_active != null ? Number(is_active) : null,
    id
  );

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'PRODUCT_UPDATED',
    entityType: 'products',
    entityId: id,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/orders', (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 200').all();
  res.json({ orders });
});

adminRouter.patch('/orders/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const orderId = Number(req.params.id);
  const { payment_status, delivery_status, tracking_code } = req.body as {
    payment_status?: string;
    delivery_status?: string;
    tracking_code?: string;
  };

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
    | {
        id: number;
        order_number: string;
        member_id: number | null;
        total_bv: number;
        total_mrp: number;
        total_paid: number;
        payment_status: string;
      }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const becomingVerified = payment_status === 'verified' && order.payment_status !== 'verified';

  db.prepare(
    `UPDATE orders
     SET payment_status = COALESCE(?, payment_status),
         delivery_status = COALESCE(?, delivery_status),
         tracking_code = COALESCE(?, tracking_code)
     WHERE id = ?`
  ).run(payment_status ?? null, delivery_status ?? null, tracking_code ?? null, orderId);

  if (becomingVerified && order.member_id) {
    if (order.total_bv > 0) {
      creditMemberBvAndPropagate({
        memberId: order.member_id,
        bvAmount: order.total_bv,
        sourceType: 'order',
        referenceId: order.order_number,
        notes: `Admin verified order ${order.order_number}`,
        actorUserId: req.authUser!.id,
      });
    }
    const retailMargin = Number((order.total_mrp - order.total_paid).toFixed(2));
    if (retailMargin > 0) {
      db.prepare(
        `INSERT OR IGNORE INTO wallet_transactions (
          member_id, wallet_category, tx_type, amount, status, reference_id, description, created_by_user_id
        ) VALUES (?, 'retail_profit', 'credit', ?, 'available', ?, ?, ?)`
      ).run(
        order.member_id,
        retailMargin,
        `retail:${order.order_number}`,
        `Distributor retail margin on ${order.order_number}`,
        req.authUser!.id
      );
    }
  }

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'ORDER_UPDATED',
    entityType: 'orders',
    entityId: orderId,
    details: { payment_status, delivery_status, tracking_code },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/ranks/audit', (_req, res) => {
  const audits = db.prepare('SELECT * FROM rank_matrix_audit ORDER BY id DESC LIMIT 100').all();
  res.json({ audits });
});

adminRouter.put('/ranks/:rankCode', requireRole('super_admin', 'admin'), (req, res) => {
  const rankCode = req.params.rankCode.toUpperCase();
  const existing = db.prepare('SELECT * FROM rank_configuration WHERE rank_code = ?').get(rankCode) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Rank not found.' });
    return;
  }

  const {
    title,
    total_bv,
    weaker_g1_bv,
    stronger_g2_bv,
    rsa_compensation_text,
    rsa_amount_numeric,
    tour_promotions,
  } = req.body as Record<string, string | number>;

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE rank_configuration
       SET title = COALESCE(?, title),
           total_bv = COALESCE(?, total_bv),
           weaker_g1_bv = COALESCE(?, weaker_g1_bv),
           stronger_g2_bv = COALESCE(?, stronger_g2_bv),
           rsa_compensation_text = COALESCE(?, rsa_compensation_text),
           rsa_amount_numeric = COALESCE(?, rsa_amount_numeric),
           tour_promotions = COALESCE(?, tour_promotions),
           version = version + 1,
           updated_at = datetime('now')
       WHERE rank_code = ?`
    ).run(
      title ?? null,
      total_bv != null ? Number(total_bv) : null,
      weaker_g1_bv != null ? Number(weaker_g1_bv) : null,
      stronger_g2_bv != null ? Number(stronger_g2_bv) : null,
      rsa_compensation_text ?? null,
      rsa_amount_numeric != null ? Number(rsa_amount_numeric) : null,
      tour_promotions ?? null,
      rankCode
    );

    const updated = db.prepare('SELECT * FROM rank_configuration WHERE rank_code = ?').get(rankCode);
    db.prepare(
      `INSERT INTO rank_matrix_audit (rank_code, previous_snapshot_json, new_snapshot_json, changed_by_user_id)
       VALUES (?, ?, ?, ?)`
    ).run(rankCode, JSON.stringify(existing), JSON.stringify(updated), req.authUser!.id);
  });

  tx();

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'RANK_MATRIX_UPDATED',
    entityType: 'rank_configuration',
    entityId: rankCode,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.patch('/rank-verification/:flagKey', requireRole('super_admin', 'admin'), (req, res) => {
  const { is_verified, admin_notes } = req.body as { is_verified?: boolean; admin_notes?: string };
  db.prepare(
    `UPDATE rank_verification_flags
     SET is_verified = ?, admin_notes = ?, verified_by_user_id = ?, updated_at = datetime('now')
     WHERE flag_key = ?`
  ).run(is_verified ? 1 : 0, admin_notes ?? null, req.authUser!.id, req.params.flagKey);

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'RANK_VERIFICATION_FLAG_UPDATED',
    entityType: 'rank_verification_flags',
    entityId: req.params.flagKey,
    details: { is_verified },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.put('/tours/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const { destination, rank_eligibility, required_bv, duration, itinerary, reward_status, terms } =
    req.body as Record<string, string | number>;

  db.prepare(
    `UPDATE tour_information
     SET destination = COALESCE(?, destination),
         rank_eligibility = COALESCE(?, rank_eligibility),
         required_bv = COALESCE(?, required_bv),
         duration = COALESCE(?, duration),
         itinerary = COALESCE(?, itinerary),
         reward_status = COALESCE(?, reward_status),
         terms = COALESCE(?, terms),
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    destination ?? null,
    rank_eligibility ?? null,
    required_bv != null ? Number(required_bv) : null,
    duration ?? null,
    itinerary ?? null,
    reward_status ?? null,
    terms ?? null,
    id
  );

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'TOUR_UPDATED',
    entityType: 'tour_information',
    entityId: id,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/videos', (_req, res) => {
  const tasks = db.prepare('SELECT * FROM video_tasks ORDER BY id ASC').all();
  res.json({ tasks });
});

adminRouter.post('/videos', requireRole('super_admin', 'admin'), (req, res) => {
  const { title, title_bn, advertiser, category, duration_seconds, views_required_per_bv, is_google_ad, policy_approved } =
    req.body as Record<string, string | number | boolean>;

  if (!title || !advertiser) {
    res.status(400).json({ error: 'Title and advertiser are required.' });
    return;
  }

  const views = Math.max(1, Number(views_required_per_bv) || 30000);
  const info = db
    .prepare(
      `INSERT INTO video_tasks (
        title, title_bn, advertiser, category, duration_seconds,
        views_required_per_bv, reward_bv_per_view, is_google_ad, policy_approved
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(title).trim(),
      String(title_bn || title).trim(),
      String(advertiser).trim(),
      String(category || 'Brand Campaign').trim(),
      Math.max(10, Number(duration_seconds) || 30),
      views,
      Number((1 / views).toFixed(8)),
      is_google_ad ? 1 : 0,
      policy_approved ? 1 : 0
    );

  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRouter.patch('/videos/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const { is_active, policy_approved } = req.body as { is_active?: boolean; policy_approved?: boolean };
  db.prepare(
    `UPDATE video_tasks
     SET is_active = COALESCE(?, is_active),
         policy_approved = COALESCE(?, policy_approved)
     WHERE id = ?`
  ).run(
    is_active != null ? (is_active ? 1 : 0) : null,
    policy_approved != null ? (policy_approved ? 1 : 0) : null,
    id
  );
  res.json({ ok: true });
});

adminRouter.get('/kyc', (_req, res) => {
  const records = db
    .prepare(
      `SELECT k.id, k.member_id, m.member_code, u.full_name, u.email, u.mobile,
              k.pan_masked, k.aadhaar_masked, k.bank_name, k.account_masked, k.ifsc_code,
              k.pan_file_path, k.id_file_path, k.address_file_path, k.bank_file_path,
              k.status, k.admin_remarks, k.updated_at,
              n.nominee_name, n.relationship, n.verification_status as nominee_status,
              n.safeguard_rank_benefit
       FROM kyc_documents k
       JOIN members m ON m.id = k.member_id
       JOIN users u ON u.id = m.user_id
       LEFT JOIN nominees n ON n.member_id = k.member_id
       ORDER BY k.updated_at DESC`
    )
    .all();
  res.json({ records });
});

adminRouter.patch('/kyc/:memberId', requireRole('super_admin', 'admin'), (req, res) => {
  const memberId = Number(req.params.memberId);
  const { status, admin_remarks, nominee_status, safeguard_rank_benefit } = req.body as {
    status?: string;
    admin_remarks?: string;
    nominee_status?: string;
    safeguard_rank_benefit?: string;
  };

  if (!['pending', 'approved', 'rejected', 'resubmit'].includes(status || '')) {
    res.status(400).json({ error: 'Invalid KYC status.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE kyc_documents
       SET status = ?, admin_remarks = ?, reviewed_by_user_id = ?, updated_at = datetime('now')
       WHERE member_id = ?`
    ).run(status, admin_remarks ?? null, req.authUser!.id, memberId);

    db.prepare('UPDATE members SET kyc_status = ? WHERE id = ?').run(status, memberId);

    if (nominee_status || safeguard_rank_benefit) {
      db.prepare(
        `UPDATE nominees
         SET verification_status = COALESCE(?, verification_status),
             safeguard_rank_benefit = COALESCE(?, safeguard_rank_benefit),
             admin_remarks = COALESCE(?, admin_remarks),
             updated_at = datetime('now')
         WHERE member_id = ?`
      ).run(nominee_status ?? null, safeguard_rank_benefit ?? null, admin_remarks ?? null, memberId);
    }
  });
  tx();

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'KYC_REVIEWED',
    entityType: 'kyc_documents',
    entityId: memberId,
    details: { status, admin_remarks },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/withdrawals', (_req, res) => {
  const withdrawals = db
    .prepare(
      `SELECT w.*, m.member_code, u.full_name, u.email
       FROM withdrawal_requests w
       JOIN members m ON m.id = w.member_id
       JOIN users u ON u.id = m.user_id
       ORDER BY w.created_at DESC`
    )
    .all();
  res.json({ withdrawals });
});

adminRouter.patch('/withdrawals/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const withdrawalId = Number(req.params.id);
  const { status, bank_reference, admin_notes } = req.body as {
    status?: string;
    bank_reference?: string;
    admin_notes?: string;
  };

  if (!['approved', 'rejected', 'paid'].includes(status || '')) {
    res.status(400).json({ error: 'Invalid withdrawal status.' });
    return;
  }

  const wr = db.prepare('SELECT * FROM withdrawal_requests WHERE id = ?').get(withdrawalId) as
    | { id: number; status: string }
    | undefined;
  if (!wr) {
    res.status(404).json({ error: 'Withdrawal request not found.' });
    return;
  }

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE withdrawal_requests
       SET status = ?, bank_reference = COALESCE(?, bank_reference),
           admin_notes = COALESCE(?, admin_notes),
           processed_by_user_id = ?, processed_at = datetime('now')
       WHERE id = ?`
    ).run(status, bank_reference ?? null, admin_notes ?? null, req.authUser!.id, withdrawalId);

    const txStatus = status === 'rejected' ? 'cancelled' : status === 'paid' ? 'withdrawn' : 'available';
    db.prepare('UPDATE wallet_transactions SET status = ? WHERE reference_id = ?').run(
      txStatus,
      `wd:${withdrawalId}`
    );
  });
  tx();

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'WITHDRAWAL_PROCESSED',
    entityType: 'withdrawal_requests',
    entityId: withdrawalId,
    details: { status, bank_reference },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.post('/wallet/credit', requireRole('super_admin', 'admin'), (req, res) => {
  const { memberCode, walletCategory, amount, description } = req.body as {
    memberCode?: string;
    walletCategory?: string;
    amount?: number;
    description?: string;
  };

  const member = db
    .prepare('SELECT id FROM members WHERE upper(member_code) = ?')
    .get(String(memberCode || '').trim().toUpperCase()) as { id: number } | undefined;

  if (!member) {
    res.status(404).json({ error: 'Member code not found.' });
    return;
  }
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    res.status(400).json({ error: 'Positive amount is required.' });
    return;
  }

  const ref = `adm:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
  db.prepare(
    `INSERT INTO wallet_transactions (
      member_id, wallet_category, tx_type, amount, status, reference_id, description, created_by_user_id
    ) VALUES (?, ?, 'credit', ?, 'available', ?, ?, ?)`
  ).run(
    member.id,
    walletCategory || 'approved_incentives',
    Number(numAmount.toFixed(2)),
    ref,
    description?.trim() || 'Admin approved wallet credit',
    req.authUser!.id
  );

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'ADMIN_WALLET_CREDIT',
    entityType: 'wallet_transactions',
    entityId: ref,
    details: { memberCode, walletCategory, amount: numAmount },
    ipAddress: req.ip,
  });

  res.status(201).json({ ok: true });
});

adminRouter.get('/rewards', (_req, res) => {
  const rewards = db
    .prepare(
      `SELECT r.*, m.member_code, u.full_name
       FROM rewards r
       JOIN members m ON m.id = r.member_id
       JOIN users u ON u.id = m.user_id
       ORDER BY r.created_at DESC`
    )
    .all();
  res.json({ rewards });
});

adminRouter.patch('/rewards/:id', requireRole('super_admin', 'admin'), (req, res) => {
  const { eligibility_status, admin_notes } = req.body as {
    eligibility_status?: string;
    admin_notes?: string;
  };
  db.prepare(
    `UPDATE rewards
     SET eligibility_status = COALESCE(?, eligibility_status),
         admin_notes = COALESCE(?, admin_notes),
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(eligibility_status ?? null, admin_notes ?? null, Number(req.params.id));
  res.json({ ok: true });
});

adminRouter.get('/tickets', (_req, res) => {
  const tickets = db.prepare('SELECT * FROM support_tickets ORDER BY created_at DESC').all();
  res.json({ tickets });
});

adminRouter.patch('/tickets/:id', (req, res) => {
  const { status, admin_reply } = req.body as { status?: string; admin_reply?: string };
  db.prepare(
    `UPDATE support_tickets
     SET status = COALESCE(?, status),
         admin_reply = COALESCE(?, admin_reply),
         replied_by_user_id = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(status ?? null, admin_reply ?? null, req.authUser!.id, Number(req.params.id));
  res.json({ ok: true });
});

adminRouter.put('/settings', requireRole('super_admin', 'admin'), (req, res) => {
  const updates = req.body as Record<string, string>;
  const stmt = db.prepare(
    `INSERT INTO website_settings (setting_key, setting_value, updated_by_user_id, updated_at)
     VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(setting_key) DO UPDATE SET
       setting_value = excluded.setting_value,
       updated_by_user_id = excluded.updated_by_user_id,
       updated_at = datetime('now')`
  );

  const tx = db.transaction(() => {
    for (const [key, value] of Object.entries(updates)) {
      if (!key.toLowerCase().includes('secret')) {
        stmt.run(key, String(value), req.authUser!.id);
      }
    }
  });
  tx();

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'SETTINGS_UPDATED',
    entityType: 'website_settings',
    details: { keys: Object.keys(updates) },
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/audit-logs', (_req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200').all();
  res.json({ logs });
});

adminRouter.get('/backups', requireRole('super_admin'), (_req, res) => {
  res.json({ backups: listDatabaseBackups() });
});

adminRouter.post('/backups', requireRole('super_admin'), async (req, res) => {
  const backup = await createDatabaseBackup();
  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'DATABASE_BACKUP_CREATED',
    entityType: 'database',
    entityId: backup.filename,
    ipAddress: req.ip,
  });
  res.status(201).json({ backup });
});

adminRouter.post('/accounts', requireRole('super_admin'), (req, res) => {
  const { fullName, email, mobile, password, role = 'admin', department = 'Operations' } =
    req.body as Record<string, string>;
  if (!['admin', 'regional_manager'].includes(role)) {
    res.status(400).json({ error: 'Role must be admin or regional_manager.' });
    return;
  }
  if (!fullName || !email || !isValidEmail(email) || !mobile || !isValidMobile(mobile) || !password || password.length < 8) {
    res.status(400).json({ error: 'Valid name, email, 10-digit mobile, and 8+ char password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const dup = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(normalizedEmail);
  if (dup) {
    res.status(409).json({ error: 'Email already exists.' });
    return;
  }

  const pwHash = hashPassword(password);
  const info = db
    .prepare(
      `INSERT INTO users (email, mobile, password_hash, role, full_name, status)
       VALUES (?, ?, ?, ?, ?, 'active')`
    )
    .run(normalizedEmail, mobile.replace(/\D/g, '').slice(-10), pwHash, role, fullName.trim());

  const userId = Number(info.lastInsertRowid);
  db.prepare(
    'INSERT INTO admin_accounts (user_id, department, permissions_json) VALUES (?, ?, ?)'
  ).run(userId, department.trim(), JSON.stringify(['manage_operations']));

  recordAuditLog({
    actorUserId: req.authUser!.id,
    actorEmail: req.authUser!.email,
    actorRole: req.authUser!.role,
    action: 'ADMIN_ACCOUNT_CREATED',
    entityType: 'users',
    entityId: userId,
    details: { role, department },
    ipAddress: req.ip,
  });

  res.status(201).json({ id: userId, email: normalizedEmail, role });
});
