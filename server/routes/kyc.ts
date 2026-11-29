import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { db, recordAuditLog } from '../db.ts';
import { requireAuth } from '../authMiddleware.ts';
import { encryptSensitive, maskValue, resolveSafePath } from '../security.ts';

export const kycRouter = Router();

const kycDir = path.resolve('./uploads/kyc');
fs.mkdirSync(kycDir, { recursive: true });

const kycUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, kycDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `kyc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP, or PDF files up to 5MB are allowed.'));
    }
  },
});

kycRouter.get('/', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.status(403).json({ error: 'Distributor profile required.' });
    return;
  }

  const kyc = db
    .prepare(
      `SELECT id, member_id, pan_masked, aadhaar_masked, bank_name, account_masked, ifsc_code,
              pan_file_path, id_file_path, address_file_path, bank_file_path,
              status, admin_remarks, updated_at
       FROM kyc_documents WHERE member_id = ?`
    )
    .get(user.memberId);

  const nominee = db
    .prepare(
      `SELECT id, member_id, nominee_name, relationship, dob, mobile, id_proof_path,
              verification_status, safeguard_rank_benefit, admin_remarks, updated_at
       FROM nominees WHERE member_id = ?`
    )
    .get(user.memberId);

  const safeguardFlags = db
    .prepare(
      `SELECT flag_key, is_verified FROM rank_verification_flags
       WHERE flag_key IN ('nominee_pension_written_scheme', 'royalty_car_house_terms')`
    )
    .all() as Array<{ flag_key: string; is_verified: number }>;

  res.json({ kyc, nominee, safeguardFlags });
});

kycRouter.post(
  '/submit',
  requireAuth,
  kycUpload.fields([
    { name: 'panFile', maxCount: 1 },
    { name: 'idFile', maxCount: 1 },
    { name: 'addressFile', maxCount: 1 },
    { name: 'bankFile', maxCount: 1 },
    { name: 'nomineeIdFile', maxCount: 1 },
  ]),
  (req, res) => {
    const user = req.authUser!;
    if (!user.memberId) {
      res.status(403).json({ error: 'Distributor profile required.' });
      return;
    }

    const files = (req.files || {}) as Record<string, Express.Multer.File[]>;
    const body = req.body as Record<string, string>;

    const panNumber = (body.panNumber || '').trim().toUpperCase();
    const aadhaarNumber = (body.aadhaarNumber || '').replace(/\s+/g, '');
    const bankName = (body.bankName || '').trim();
    const accountNumber = (body.accountNumber || '').trim();
    const ifscCode = (body.ifscCode || '').trim().toUpperCase();

    const nomineeName = (body.nomineeName || '').trim();
    const nomineeRelationship = (body.nomineeRelationship || '').trim();
    const nomineeDob = (body.nomineeDob || '').trim();
    const nomineeMobile = (body.nomineeMobile || '').trim();

    const existingKyc = db
      .prepare('SELECT * FROM kyc_documents WHERE member_id = ?')
      .get(user.memberId) as Record<string, string | null> | undefined;

    const panFile = files.panFile?.[0]?.filename ?? existingKyc?.pan_file_path ?? null;
    const idFile = files.idFile?.[0]?.filename ?? existingKyc?.id_file_path ?? null;
    const addressFile = files.addressFile?.[0]?.filename ?? existingKyc?.address_file_path ?? null;
    const bankFile = files.bankFile?.[0]?.filename ?? existingKyc?.bank_file_path ?? null;
    const nomineeIdFile = files.nomineeIdFile?.[0]?.filename ?? null;

    const tx = db.transaction(() => {
      if (existingKyc) {
        db.prepare(
          `UPDATE kyc_documents
           SET pan_masked = COALESCE(?, pan_masked),
               pan_encrypted = COALESCE(?, pan_encrypted),
               aadhaar_masked = COALESCE(?, aadhaar_masked),
               aadhaar_encrypted = COALESCE(?, aadhaar_encrypted),
               bank_name = COALESCE(?, bank_name),
               account_masked = COALESCE(?, account_masked),
               account_encrypted = COALESCE(?, account_encrypted),
               ifsc_code = COALESCE(?, ifsc_code),
               pan_file_path = ?,
               id_file_path = ?,
               address_file_path = ?,
               bank_file_path = ?,
               status = 'pending',
               updated_at = datetime('now')
           WHERE member_id = ?`
        ).run(
          panNumber ? maskValue(panNumber, 4) : null,
          panNumber ? encryptSensitive(panNumber) : null,
          aadhaarNumber ? maskValue(aadhaarNumber, 4) : null,
          aadhaarNumber ? encryptSensitive(aadhaarNumber) : null,
          bankName || null,
          accountNumber ? maskValue(accountNumber, 4) : null,
          accountNumber ? encryptSensitive(accountNumber) : null,
          ifscCode || null,
          panFile,
          idFile,
          addressFile,
          bankFile,
          user.memberId
        );
      } else {
        db.prepare(
          `INSERT INTO kyc_documents (
            member_id, pan_masked, pan_encrypted, aadhaar_masked, aadhaar_encrypted,
            bank_name, account_masked, account_encrypted, ifsc_code,
            pan_file_path, id_file_path, address_file_path, bank_file_path, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
        ).run(
          user.memberId,
          maskValue(panNumber, 4),
          encryptSensitive(panNumber),
          maskValue(aadhaarNumber, 4),
          encryptSensitive(aadhaarNumber),
          bankName || null,
          maskValue(accountNumber, 4),
          encryptSensitive(accountNumber),
          ifscCode || null,
          panFile,
          idFile,
          addressFile,
          bankFile
        );
      }

      db.prepare("UPDATE members SET kyc_status = 'pending' WHERE id = ?").run(user.memberId);

      if (nomineeName) {
        const existingNom = db
          .prepare('SELECT id, id_proof_path FROM nominees WHERE member_id = ?')
          .get(user.memberId) as { id: number; id_proof_path: string | null } | undefined;

        if (existingNom) {
          db.prepare(
            `UPDATE nominees
             SET nominee_name = ?, relationship = ?, dob = ?, mobile = ?,
                 id_proof_path = COALESCE(?, id_proof_path),
                 verification_status = 'pending', updated_at = datetime('now')
             WHERE member_id = ?`
          ).run(
            nomineeName,
            nomineeRelationship || null,
            nomineeDob || null,
            nomineeMobile || null,
            nomineeIdFile,
            user.memberId
          );
        } else {
          db.prepare(
            `INSERT INTO nominees (
              member_id, nominee_name, relationship, dob, mobile, id_proof_path, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, 'pending')`
          ).run(
            user.memberId,
            nomineeName,
            nomineeRelationship || null,
            nomineeDob || null,
            nomineeMobile || null,
            nomineeIdFile
          );
        }
      }
    });

    tx();

    recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'KYC_SUBMITTED',
      entityType: 'kyc_documents',
      entityId: user.memberId,
      ipAddress: req.ip,
    });

    res.json({ ok: true, message: 'KYC and nominee details submitted securely for verification.' });
  }
);

kycRouter.get('/file/:filename', requireAuth, (req, res) => {
  const user = req.authUser!;
  const safePath = resolveSafePath(kycDir, req.params.filename);
  if (!safePath || !fs.existsSync(safePath)) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  const isAdmin = ['super_admin', 'admin', 'regional_manager'].includes(user.role);
  if (!isAdmin) {
    const filename = path.basename(safePath);
    const ownedKyc = db
      .prepare(
        `SELECT id FROM kyc_documents
         WHERE member_id = ? AND (pan_file_path = ? OR id_file_path = ? OR address_file_path = ? OR bank_file_path = ?)`
      )
      .get(user.memberId ?? -1, filename, filename, filename, filename);
    const ownedNom = db
      .prepare('SELECT id FROM nominees WHERE member_id = ? AND id_proof_path = ?')
      .get(user.memberId ?? -1, filename);

    if (!ownedKyc && !ownedNom) {
      res.status(403).json({ error: 'Unauthorized access to private KYC document.' });
      return;
    }
  }

  res.sendFile(safePath);
});
