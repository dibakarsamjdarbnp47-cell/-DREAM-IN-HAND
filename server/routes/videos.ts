import { Router } from 'express';
import { db, recordAuditLog } from '../db.ts';
import { requireAuth } from '../authMiddleware.ts';
import { creditMemberBvAndPropagate, getSetting } from '../bvEngine.ts';

export const videosRouter = Router();

videosRouter.get('/', (_req, res) => {
  const tasks = db.prepare('SELECT * FROM video_tasks WHERE is_active = 1 ORDER BY id ASC').all();
  const viewsPerBv = Number(getSetting('video_views_per_bv', '30000'));
  const bvValueInr = Number(getSetting('video_bv_value_inr', '100'));
  const googleAdRewardsEnabled = getSetting('google_ad_rewards_enabled', 'false') === 'true';

  res.json({
    tasks,
    config: {
      viewsPerBv,
      bvValueInr,
      googleAdRewardsEnabled,
    },
  });
});

videosRouter.post('/:id/complete', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.status(403).json({ error: 'Distributor membership is required to record video BV tasks.' });
    return;
  }

  const taskId = Number(req.params.id);
  const { watchedSeconds } = req.body as { watchedSeconds?: number };

  const task = db
    .prepare('SELECT * FROM video_tasks WHERE id = ? AND is_active = 1')
    .get(taskId) as
    | {
        id: number;
        title: string;
        duration_seconds: number;
        views_required_per_bv: number;
        reward_bv_per_view: number;
        is_google_ad: number;
        policy_approved: number;
      }
    | undefined;

  if (!task) {
    res.status(404).json({ error: 'Video task not found.' });
    return;
  }

  const googleAdRewardsEnabled = getSetting('google_ad_rewards_enabled', 'false') === 'true';
  if (task.is_google_ad === 1 && (!googleAdRewardsEnabled || task.policy_approved !== 1)) {
    res.status(403).json({
      error:
        'Rewards for Google advertisement formats are disabled unless expressly permitted by applicable Google policy and authorized account configuration.',
    });
    return;
  }

  const duration = Number(watchedSeconds || 0);
  if (duration < task.duration_seconds) {
    res.status(400).json({
      error: `Please complete the full ${task.duration_seconds}-second verified viewing duration.`,
    });
    return;
  }

  const recentCompletion = db
    .prepare(
      `SELECT id FROM video_task_completions
       WHERE video_task_id = ? AND member_id = ? AND created_at > datetime('now', '-1 hour')`
    )
    .get(task.id, user.memberId);

  if (recentCompletion) {
    res.status(429).json({
      error: 'A verified view for this task was already recorded within the last hour.',
    });
    return;
  }

  const viewsPerBv = Number(getSetting('video_views_per_bv', String(task.views_required_per_bv || 30000)));
  const bvAwarded = Number((1 / viewsPerBv).toFixed(6));

  const tx = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO video_task_completions (
          video_task_id, member_id, watch_duration_seconds, verified, bv_awarded, wallet_credit
        ) VALUES (?, ?, ?, 1, ?, 0)`
      )
      .run(task.id, user.memberId, Math.floor(duration), bvAwarded);
    return Number(info.lastInsertRowid);
  });

  const completionId = tx();

  creditMemberBvAndPropagate({
    memberId: user.memberId,
    bvAmount: bvAwarded,
    sourceType: 'video',
    referenceId: `vid:${completionId}`,
    notes: `Verified video completion: ${task.title}`,
    actorUserId: user.id,
  });

  recordAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    actorRole: user.role,
    action: 'VIDEO_TASK_VERIFIED',
    entityType: 'video_task_completions',
    entityId: completionId,
    details: { taskId: task.id, bvAwarded, duration },
    ipAddress: req.ip,
  });

  res.status(201).json({
    completionId,
    bvAwarded,
    message: `Verified view recorded (+${bvAwarded} BV).`,
  });
});

videosRouter.get('/history', requireAuth, (req, res) => {
  const user = req.authUser!;
  if (!user.memberId) {
    res.json({ completions: [] });
    return;
  }

  const completions = db
    .prepare(
      `SELECT vc.*, vt.title, vt.advertiser, vt.category
       FROM video_task_completions vc
       JOIN video_tasks vt ON vt.id = vc.video_task_id
       WHERE vc.member_id = ?
       ORDER BY vc.created_at DESC LIMIT 50`
    )
    .all(user.memberId);

  res.json({ completions });
});
