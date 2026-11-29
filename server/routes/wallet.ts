import { Router } from 'express';
import { db, recordAuditLog } from '../db.ts';
import { requireAuth } from '../authMiddleware.ts';

export const walletRouter = Router();

const WALLET_CATEGORIES = [
  'retail_profit',
  'video_rewards',
  'sponsor_bonus',
  'binary_matching',
  'rank_rewards',
  'approved_incentives',
] as const;

walletRouter.get('/', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.status(403).json({ error: 'Distributor membership is required for wallet access.' });
    return;
  }

  const summaryRows = db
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
    .all(user.memberId) as Array<{
    wallet_category: string;
    available_balance: number;
    pending_balance: number;
  }>;

  const balances = WALLET_CATEGORIES.map((category) => {
    const found = summaryRows.find((r) => r.wallet_category === category);
    return {
      category,
      availableBalance: Number((found?.available_balance || 0).toFixed(2)),
      pendingBalance: Number((found?.pending_balance || 0).toFixed(2)),
    };
  });

  const transactions = db
    .prepare(
      'SELECT * FROM wallet_transactions WHERE member_id = ? ORDER BY created_at DESC LIMIT 100'
    )
    .all(user.memberId);

  const withdrawals = db
    .prepare(
      'SELECT * FROM withdrawal_requests WHERE member_id = ? ORDER BY created_at DESC LIMIT 50'
    )
    .all(user.memberId);

  res.json({ balances, transactions, withdrawals });
});

walletRouter.post('/withdraw', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.status(403).json({ error: 'Distributor membership is required.' });
    return;
  }

  const { walletCategory, amount } = req.body as {
    walletCategory?: string;
    amount?: number;
  };

  if (!walletCategory || !WALLET_CATEGORIES.includes(walletCategory as (typeof WALLET_CATEGORIES)[number])) {
    res.status(400).json({ error: 'Invalid wallet category.' });
    return;
  }

  const reqAmount = Number(amount);
  if (!Number.isFinite(reqAmount) || reqAmount < 100) {
    res.status(400).json({ error: 'Minimum withdrawal request amount is ₹100.' });
    return;
  }

  const kyc = db
    .prepare(
      'SELECT bank_name, account_masked, ifsc_code, status FROM kyc_documents WHERE member_id = ?'
    )
    .get(user.memberId) as
    | { bank_name: string | null; account_masked: string | null; ifsc_code: string | null; status: string }
    | undefined;

  if (!kyc || kyc.status !== 'approved' || !kyc.account_masked || !kyc.ifsc_code) {
    res.status(400).json({
      error: 'Approved KYC and verified bank account details are required before submitting a withdrawal request.',
    });
    return;
  }

  const verifiedBankName = kyc.bank_name || 'Verified Bank';
  const verifiedAccountLast4 = kyc.account_masked.slice(-4);
  const verifiedIfsc = kyc.ifsc_code;

  try {
    const reqId = db.transaction(() => {
      const row = db
        .prepare(
          `SELECT COALESCE(SUM(CASE WHEN tx_type = 'credit' AND status = 'available' THEN amount
                                    WHEN tx_type = 'debit' AND status != 'cancelled' THEN -amount
                                    ELSE 0 END), 0) as avail
           FROM wallet_transactions
           WHERE member_id = ? AND wallet_category = ?`
        )
        .get(user.memberId, walletCategory) as { avail: number };

      if (row.avail < reqAmount) {
        throw new Error(`Insufficient available balance in ${walletCategory}. Available: ₹${row.avail.toFixed(2)}.`);
      }

      const wrInfo = db
        .prepare(
          `INSERT INTO withdrawal_requests (
            member_id, wallet_category, amount, bank_name, account_last4, ifsc_code, status
          ) VALUES (?, ?, ?, ?, ?, ?, 'pending')`
        )
        .run(
          user.memberId,
          walletCategory,
          Number(reqAmount.toFixed(2)),
          verifiedBankName,
          verifiedAccountLast4,
          verifiedIfsc
        );

      const withdrawalId = Number(wrInfo.lastInsertRowid);
      db.prepare(
        `INSERT INTO wallet_transactions (
          member_id, wallet_category, tx_type, amount, status, reference_id, description, created_by_user_id
        ) VALUES (?, ?, 'debit', ?, 'pending', ?, ?, ?)`
      ).run(
        user.memberId,
        walletCategory,
        Number(reqAmount.toFixed(2)),
        `wd:${withdrawalId}`,
        `Withdrawal request #${withdrawalId} (Pending Admin Approval)`,
        user.id
      );

      return withdrawalId;
    })();

    recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'WITHDRAWAL_REQUESTED',
      entityType: 'withdrawal_requests',
      entityId: reqId,
      details: { walletCategory, amount: reqAmount },
      ipAddress: req.ip,
    });

    res.status(201).json({ withdrawalId: reqId, message: 'Withdrawal request submitted for admin approval.' });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Withdrawal failed.' });
  }
});
