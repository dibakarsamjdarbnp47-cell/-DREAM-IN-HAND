import { db } from './db.ts';

export interface RankRow {
  id: number;
  rank_code: string;
  rank_order: number;
  title: string;
  title_bn: string;
  total_bv: number;
  weaker_g1_bv: number;
  stronger_g2_bv: number;
  weaker_g1_label: string;
  stronger_g2_label: string;
  rsa_compensation_text: string;
  rsa_amount_numeric: number;
  is_monthly: number;
  tour_promotions: string;
  tour_promotions_bn: string;
  version: number;
}

export function getSetting(key: string, fallback = ''): string {
  const row = db
    .prepare('SELECT setting_value FROM website_settings WHERE setting_key = ?')
    .get(key) as { setting_value: string } | undefined;
  return row ? row.setting_value : fallback;
}

export function evaluateRankFromBv(
  individualBv: number,
  group1Bv: number,
  group2Bv: number
): {
  qualifiedRank: RankRow | null;
  nextRank: RankRow | null;
  weakerBv: number;
  strongerBv: number;
  totalCombinedBv: number;
} {
  const ranks = db
    .prepare('SELECT * FROM rank_configuration ORDER BY rank_order ASC')
    .all() as RankRow[];

  const weakerBv = Math.min(group1Bv, group2Bv);
  const strongerBv = Math.max(group1Bv, group2Bv);
  const totalCombinedBv = individualBv + group1Bv + group2Bv;

  let qualifiedRank: RankRow | null = null;
  let nextRank: RankRow | null = null;

  for (const rank of ranks) {
    if (rank.rank_order === 1) {
      if (individualBv >= rank.total_bv) {
        qualifiedRank = rank;
      } else if (!nextRank) {
        nextRank = rank;
      }
      continue;
    }

    const meetsTotal = totalCombinedBv >= rank.total_bv;
    const meetsWeaker = weakerBv >= rank.weaker_g1_bv;
    const meetsStronger = strongerBv >= rank.stronger_g2_bv;
    const meetsAssociateBase = individualBv >= 200;

    if (meetsAssociateBase && meetsTotal && meetsWeaker && meetsStronger) {
      qualifiedRank = rank;
    } else if (!nextRank) {
      nextRank = rank;
    }
  }

  return {
    qualifiedRank,
    nextRank,
    weakerBv,
    strongerBv,
    totalCombinedBv,
  };
}

export function creditMemberBvAndPropagate(params: {
  memberId: number;
  bvAmount: number;
  sourceType: 'order' | 'video' | 'admin_adjustment';
  referenceId: string;
  notes: string;
  actorUserId?: number | null;
}): void {
  const { memberId, bvAmount, sourceType, referenceId, notes, actorUserId } = params;
  if (bvAmount <= 0) return;

  const matchingRate = Number(getSetting('binary_matching_rate_percent', '10')) / 100;
  const carryForwardEnabled = getSetting('carry_forward_enabled', 'true') === 'true';

  const runTx = db.transaction(() => {
    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId) as
      | {
          id: number;
          parent_member_id: number | null;
          placement_side: string | null;
          individual_bv: number;
          group1_bv: number;
          group2_bv: number;
          lifetime_bv: number;
          current_rank_code: string;
        }
      | undefined;

    if (!member) return;

    // Credit individual BV to purchaser/earner
    db.prepare(
      `UPDATE members
       SET individual_bv = individual_bv + ?, lifetime_bv = lifetime_bv + ?
       WHERE id = ?`
    ).run(bvAmount, bvAmount, member.id);

    db.prepare(
      `INSERT INTO bv_transactions (member_id, source_type, reference_id, bv_amount, leg, notes)
       VALUES (?, ?, ?, ?, 'individual', ?)`
    ).run(member.id, sourceType, referenceId, bvAmount, notes);

    checkAndUpgradeMemberRank(member.id);

    // Walk up the binary tree for G1 (left) and G2 (right)
    let childId = member.id;
    let childSide = member.placement_side;
    let parentId = member.parent_member_id;
    const visited = new Set<number>([member.id]);

    while (parentId && !visited.has(parentId)) {
      visited.add(parentId);
      const parent = db.prepare('SELECT * FROM members WHERE id = ?').get(parentId) as
        | {
            id: number;
            parent_member_id: number | null;
            placement_side: string | null;
            individual_bv: number;
            group1_bv: number;
            group2_bv: number;
            matching_bv: number;
            carry_forward_g1: number;
            carry_forward_g2: number;
            lifetime_bv: number;
            current_rank_code: string;
          }
        | undefined;

      if (!parent) break;

      const legColumn = childSide === 'right' ? 'group2_bv' : 'group1_bv';
      const cfColumn = childSide === 'right' ? 'carry_forward_g2' : 'carry_forward_g1';
      const legLabel = childSide === 'right' ? 'group2' : 'group1';

      db.prepare(
        `UPDATE members
         SET ${legColumn} = ${legColumn} + ?,
             ${cfColumn} = ${cfColumn} + ?,
             lifetime_bv = lifetime_bv + ?
         WHERE id = ?`
      ).run(bvAmount, bvAmount, bvAmount, parent.id);

      db.prepare(
        `INSERT INTO bv_transactions (member_id, source_type, reference_id, bv_amount, leg, notes)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(parent.id, sourceType, `${referenceId}:up:${childId}`, bvAmount, legLabel, notes);

      // Separate binary matching calculation (admin-configurable, independent of 40:60 rank matrix)
      const updatedParent = db.prepare('SELECT * FROM members WHERE id = ?').get(parent.id) as {
        id: number;
        individual_bv: number;
        group1_bv: number;
        group2_bv: number;
        matching_bv: number;
        carry_forward_g1: number;
        carry_forward_g2: number;
      };

      const matchedNow = Math.min(updatedParent.carry_forward_g1, updatedParent.carry_forward_g2);
      if (matchedNow > 0 && updatedParent.individual_bv >= 200) {
        const newCfG1 = carryForwardEnabled ? updatedParent.carry_forward_g1 - matchedNow : 0;
        const newCfG2 = carryForwardEnabled ? updatedParent.carry_forward_g2 - matchedNow : 0;

        db.prepare(
          `UPDATE members
           SET matching_bv = matching_bv + ?,
               carry_forward_g1 = ?,
               carry_forward_g2 = ?
           WHERE id = ?`
        ).run(matchedNow, newCfG1, newCfG2, parent.id);

        db.prepare(
          `UPDATE binary_networks
           SET g1_total_bv = ?, g2_total_bv = ?, matched_bv = matched_bv + ?,
               carry_forward_g1 = ?, carry_forward_g2 = ?, updated_at = datetime('now')
           WHERE member_id = ?`
        ).run(
          updatedParent.group1_bv,
          updatedParent.group2_bv,
          matchedNow,
          newCfG1,
          newCfG2,
          parent.id
        );

        const bonusAmount = Number((matchedNow * matchingRate).toFixed(2));
        if (bonusAmount > 0) {
          const refKey = `bin:${parent.id}:${referenceId}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
          db.prepare(
            `INSERT INTO wallet_transactions (
              member_id, wallet_category, tx_type, amount, status, reference_id, description, created_by_user_id
            ) VALUES (?, 'binary_matching', 'credit', ?, 'available', ?, ?, ?)`
          ).run(
            parent.id,
            bonusAmount,
            refKey,
            `Binary matching credit on ${matchedNow.toFixed(2)} matched BV (${matchingRate * 100}%)`,
            actorUserId ?? null
          );
        }
      } else {
        db.prepare(
          `UPDATE binary_networks
           SET g1_total_bv = ?, g2_total_bv = ?,
               carry_forward_g1 = ?, carry_forward_g2 = ?, updated_at = datetime('now')
           WHERE member_id = ?`
        ).run(
          updatedParent.group1_bv,
          updatedParent.group2_bv,
          updatedParent.carry_forward_g1,
          updatedParent.carry_forward_g2,
          parent.id
        );
      }

      checkAndUpgradeMemberRank(parent.id);

      childId = parent.id;
      childSide = parent.placement_side;
      parentId = parent.parent_member_id;
    }
  });

  runTx();
}

export function checkAndUpgradeMemberRank(memberId: number): void {
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId) as
    | {
        id: number;
        individual_bv: number;
        group1_bv: number;
        group2_bv: number;
        lifetime_bv: number;
        current_rank_code: string;
      }
    | undefined;

  if (!member) return;
  const { qualifiedRank } = evaluateRankFromBv(member.individual_bv, member.group1_bv, member.group2_bv);
  if (!qualifiedRank) return;

  const currentRankRow = db
    .prepare('SELECT rank_order FROM rank_configuration WHERE rank_code = ?')
    .get(member.current_rank_code) as { rank_order: number } | undefined;

  const currentOrder = currentRankRow?.rank_order ?? 0;
  if (qualifiedRank.rank_order > currentOrder) {
    db.prepare('UPDATE members SET current_rank_code = ? WHERE id = ?').run(
      qualifiedRank.rank_code,
      member.id
    );

    db.prepare(
      `INSERT INTO rank_history (
        member_id, previous_rank_code, new_rank_code, lifetime_bv_at_upgrade, g1_bv, g2_bv, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      member.id,
      member.current_rank_code,
      qualifiedRank.rank_code,
      member.lifetime_bv,
      member.group1_bv,
      member.group2_bv,
      `Qualified for ${qualifiedRank.rank_code} ${qualifiedRank.title}`
    );

    db.prepare(
      `INSERT INTO rewards (
        member_id, rank_code, reward_title, reward_type, amount_or_value, eligibility_status, admin_notes
      ) VALUES (?, ?, ?, ?, ?, 'pending_verification', ?)`
    ).run(
      member.id,
      qualifiedRank.rank_code,
      `${qualifiedRank.title} (${qualifiedRank.rank_code}) Milestone & Promotion`,
      qualifiedRank.rank_order === 1 ? 'kit' : 'cash',
      `${qualifiedRank.rsa_compensation_text} | ${qualifiedRank.tour_promotions}`,
      'Subject to administrator rank matrix verification and approved terms.'
    );
  }
}
