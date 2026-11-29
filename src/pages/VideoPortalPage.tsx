import React, { useEffect, useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2, Play, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';
import type { VideoTaskItem } from '../types/index.ts';

interface CompletionRow {
  id: number;
  title: string;
  advertiser: string;
  watch_duration_seconds: number;
  bv_awarded: number;
  created_at: string;
}

export const VideoPortalPage: React.FC = () => {
  const { lang, user, showToast, navigate } = useApp();
  const [tasks, setTasks] = useState<VideoTaskItem[]>([]);
  const [viewsPerBv, setViewsPerBv] = useState(30000);
  const [bvValueInr, setBvValueInr] = useState(100);
  const [googleAdEnabled, setGoogleAdEnabled] = useState(false);
  const [activeTask, setActiveTask] = useState<VideoTaskItem | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [completions, setCompletions] = useState<CompletionRow[]>([]);
  const [calcViews, setCalcViews] = useState('30000');

  const loadVideos = async () => {
    const res = await apiRequest<{
      tasks: VideoTaskItem[];
      config: { viewsPerBv: number; bvValueInr: number; googleAdRewardsEnabled: boolean };
    }>('/api/videos');
    setTasks(res.tasks || []);
    setViewsPerBv(res.config.viewsPerBv);
    setBvValueInr(res.config.bvValueInr);
    setGoogleAdEnabled(res.config.googleAdRewardsEnabled);

    if (user) {
      const hist = await apiRequest<{ completions: CompletionRow[] }>('/api/videos/history');
      setCompletions(hist.completions || []);
    }
  };

  useEffect(() => {
    void loadVideos();
  }, [user]);

  useEffect(() => {
    if (!playing || !activeTask) return;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= activeTask.duration_seconds) {
          clearInterval(timer);
          setPlaying(false);
          return activeTask.duration_seconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, activeTask]);

  const handleStartTask = (task: VideoTaskItem) => {
    setActiveTask(task);
    setElapsed(0);
    setPlaying(true);
  };

  const handleVerifyCompletion = async () => {
    if (!activeTask) return;
    try {
      const res = await apiRequest<{ message: string }>(`/api/videos/${activeTask.id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ watchedSeconds: elapsed }),
      });
      showToast(res.message, 'success');
      setActiveTask(null);
      setElapsed(0);
      await loadVideos();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to record video view.', 'error');
    }
  };

  const estimatedBv = (Number(calcViews) || 0) / Math.max(1, viewsPerBv);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-[#B91C1C]">WVDH Video Engagement Portal</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {lang === 'bn' ? 'ভিডিও অ্যাডভার্টাইজমেন্ট ড্যাশবোর্ড' : 'Video Advertisement & BV Dashboard'}
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          All reward calculations depend exclusively on genuine verified viewing events. Proposed reference: {viewsPerBv.toLocaleString('en-IN')} eligible verified views = 1 BV.
        </p>
      </div>

      {/* Google Ad Policy Safeguard Banner */}
      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold">Advertising Compliance &amp; Google Policy Notice</p>
          <p>
            Google advertising products have strict policies regarding rewarded advertising and incentivized activity. Cash or BV rewards for Google/AdMob formats remain{' '}
            <span className="font-semibold">{googleAdEnabled ? 'Enabled (Authorized)' : 'Disabled by Policy Hold'}</span>{' '}
            unless expressly permitted by applicable Google policy and authorized account configuration. Artificial impression generation is strictly prohibited.
          </p>
        </div>
      </div>

      {/* Active Video Player + Editable BV Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#0B162C] text-white rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Verified Video Player</h2>
            {activeTask && (
              <span className="font-mono-num text-xs text-amber-300">
                {elapsed}s / {activeTask.duration_seconds}s
              </span>
            )}
          </div>

          {!activeTask ? (
            <div className="h-56 rounded border border-white/15 bg-[#081021] flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Play className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-medium">Select an eligible video task below to start verified viewing</p>
              <p className="text-xs text-slate-400">
                Full video duration must elapse before server verification is unlocked.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-56 rounded border border-white/15 bg-[#081021] p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-amber-300">{activeTask.advertiser}</p>
                  <h3 className="font-display text-lg font-bold mt-1">
                    {lang === 'bn' ? activeTask.title_bn : activeTask.title}
                  </h3>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-2 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{
                        width: `${Math.min(100, (elapsed / activeTask.duration_seconds) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-300">
                    {elapsed >= activeTask.duration_seconds
                      ? 'Duration completed. Ready for server verification.'
                      : 'Viewing in progress — please keep player active.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTask(null);
                    setPlaying(false);
                    setElapsed(0);
                  }}
                  className="px-4 py-2 text-xs font-medium bg-white/10 rounded hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={elapsed < activeTask.duration_seconds}
                  onClick={handleVerifyCompletion}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded disabled:opacity-40"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Verified Completion</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#0B162C]" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Video BV Reference Calculator
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Current administrator threshold:{' '}
            <span className="font-mono-num font-bold">{viewsPerBv.toLocaleString('en-IN')}</span>{' '}
            verified views = 1 BV.
          </p>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Enter Verified View Count
            </label>
            <input
              type="number"
              min="0"
              value={calcViews}
              onChange={(e) => setCalcViews(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num border border-slate-300 rounded"
            />
          </div>
          <div className="p-4 rounded bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">Calculated BV</span>
              <span className="font-mono-num text-lg font-bold text-[#0B162C]">
                {estimatedBv.toFixed(4)} BV
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Reference Value (@ ₹{bvValueInr}/BV)</span>
              <span className="font-mono-num text-lg font-bold text-emerald-700">
                ₹{(estimatedBv * bvValueInr).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Available Video Tasks */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">Available Video Tasks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => {
            const blocked = task.is_google_ad === 1 && (!googleAdEnabled || task.policy_approved !== 1);
            return (
              <div
                key={task.id}
                className="p-4 rounded-lg border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{task.category} · {task.advertiser}</span>
                    <span className="font-mono-num">{task.duration_seconds}s</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {lang === 'bn' ? task.title_bn : task.title}
                  </h3>
                  {blocked && (
                    <p className="text-[11px] text-amber-800 flex items-center gap-1 pt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Policy Hold: Google Ad reward requires explicit policy authorization.</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-mono-num text-xs text-slate-600">
                    {task.views_required_per_bv.toLocaleString('en-IN')} views = 1 BV
                  </span>
                  {user?.memberId ? (
                    <button
                      type="button"
                      disabled={blocked}
                      onClick={() => handleStartTask(task)}
                      className="px-3.5 py-1.5 bg-[#0B162C] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded disabled:opacity-40"
                    >
                      {blocked ? 'Policy Hold' : 'Watch & Verify'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('login')}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline"
                    >
                      Distributor Sign-In Required
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Task History */}
      {user && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Completed Video Tasks &amp; BV History
          </h2>
          {completions.length === 0 ? (
            <p className="text-xs text-slate-500">No verified video completions recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Task</th>
                    <th className="py-2 px-3 text-left">Advertiser</th>
                    <th className="py-2 px-3 text-right">Duration</th>
                    <th className="py-2 px-3 text-right">BV Awarded</th>
                    <th className="py-2 px-3 text-left">Recorded At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completions.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{c.title}</td>
                      <td className="py-2 px-3 text-slate-600">{c.advertiser}</td>
                      <td className="py-2 px-3 text-right font-mono-num">{c.watch_duration_seconds}s</td>
                      <td className="py-2 px-3 text-right font-mono-num font-semibold text-emerald-700">
                        +{c.bv_awarded}
                      </td>
                      <td className="py-2 px-3 font-mono-num text-slate-500">{c.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
