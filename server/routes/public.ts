import { Router } from 'express';
import { db } from '../db.ts';
import { evaluateRankFromBv } from '../bvEngine.ts';

export const publicRouter = Router();

publicRouter.get('/settings', (_req, res) => {
  const rows = db.prepare('SELECT setting_key, setting_value FROM website_settings').all() as Array<{
    setting_key: string;
    setting_value: string;
  }>;
  const settings: Record<string, string> = {};
  for (const r of rows) {
    // Never expose any secret keys via public settings
    if (!r.setting_key.toLowerCase().includes('secret')) {
      settings[r.setting_key] = r.setting_value;
    }
  }
  const memberCount = (db.prepare('SELECT COUNT(*) as c FROM members').get() as { c: number }).c;
  res.json({ settings, hasRegisteredMembers: memberCount > 0 });
});

publicRouter.get('/ranks', (_req, res) => {
  const ranks = db.prepare('SELECT * FROM rank_configuration ORDER BY rank_order ASC').all();
  const flags = db
    .prepare('SELECT flag_key, title, description, is_verified, admin_notes, updated_at FROM rank_verification_flags ORDER BY id ASC')
    .all() as Array<{ is_verified: number }>;
  const allVerified = flags.length > 0 && flags.every((f) => f.is_verified === 1);
  res.json({ ranks, verificationFlags: flags, allVerified });
});

publicRouter.post('/calculate-rank', (req, res) => {
  const { individualBv = 200, group1Bv = 0, group2Bv = 0 } = req.body as {
    individualBv?: number;
    group1Bv?: number;
    group2Bv?: number;
  };
  const ind = Math.max(0, Number(individualBv) || 0);
  const g1 = Math.max(0, Number(group1Bv) || 0);
  const g2 = Math.max(0, Number(group2Bv) || 0);

  const result = evaluateRankFromBv(ind, g1, g2);
  const matchingRateRow = db
    .prepare("SELECT setting_value FROM website_settings WHERE setting_key = 'binary_matching_rate_percent'")
    .get() as { setting_value: string } | undefined;
  const matchingRate = Number(matchingRateRow?.setting_value || '10');
  const matchedPairBv = Math.min(g1, g2);

  res.json({
    ...result,
    separateBinaryMatchingPreview: {
      matchedPairBv,
      configuredRatePercent: matchingRate,
      estimatedMatchingVolumeValue: Number(((matchedPairBv * matchingRate) / 100).toFixed(2)),
      note: 'Binary matching calculation uses administrator-configured matching rules and is evaluated independently of the 40:60 rank qualification ratio.',
    },
  });
});

publicRouter.get('/tours', (_req, res) => {
  const tours = db
    .prepare('SELECT * FROM tour_information WHERE is_active = 1 ORDER BY sort_order ASC')
    .all();
  res.json({ tours });
});
