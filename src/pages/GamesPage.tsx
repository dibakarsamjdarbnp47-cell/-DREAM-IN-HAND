import React, { useEffect, useState } from 'react';
import { Award, HelpCircle, RotateCw } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiRequest } from '../lib/api.ts';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
}

interface GameRecord {
  id: number;
  game_type: string;
  score: number;
  outcome_label: string;
  reward_status: string;
  created_at: string;
}

export const GamesPage: React.FC = () => {
  const { user, showToast, navigate } = useApp();
  const [knowledgeQuiz, setKnowledgeQuiz] = useState<QuizQuestion[]>([]);
  const [dsQuiz, setDsQuiz] = useState<QuizQuestion[]>([]);
  const [segments, setSegments] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [wheelOutcome, setWheelOutcome] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [answersK, setAnswersK] = useState<Record<number, number>>({});
  const [answersD, setAnswersD] = useState<Record<number, number>>({});
  const [history, setHistory] = useState<GameRecord[]>([]);

  const loadData = async () => {
    const q = await apiRequest<{
      knowledgeQuiz: QuizQuestion[];
      directSellingQuiz: QuizQuestion[];
      wheelSegments: string[];
    }>('/api/games/quizzes');
    setKnowledgeQuiz(q.knowledgeQuiz);
    setDsQuiz(q.directSellingQuiz);
    setSegments(q.wheelSegments);

    if (user) {
      const h = await apiRequest<{ history: GameRecord[] }>('/api/games/history');
      setHistory(h.history || []);
    }
  };

  useEffect(() => {
    void loadData();
  }, [user]);

  const handleSpin = async () => {
    if (!user) {
      navigate('login');
      return;
    }
    setSpinning(true);
    try {
      const res = await apiRequest<{ segmentIndex: number; outcomeLabel: string }>('/api/games/spin', {
        method: 'POST',
      });
      setRotation((prev) => prev + 1080 + res.segmentIndex * 60);
      setTimeout(() => {
        setWheelOutcome(res.outcomeLabel);
        setSpinning(false);
        void loadData();
      }, 900);
    } catch (err) {
      setSpinning(false);
      showToast(err instanceof Error ? err.message : 'Unable to spin right now.', 'error');
    }
  };

  const submitQuiz = async (quizType: 'knowledge_quiz' | 'direct_selling_quiz') => {
    if (!user) {
      navigate('login');
      return;
    }
    try {
      const res = await apiRequest<{ outcomeLabel: string }>('/api/games/submit-quiz', {
        method: 'POST',
        body: JSON.stringify({
          quizType,
          answers: quizType === 'knowledge_quiz' ? answersK : answersD,
        }),
      });
      showToast(`Quiz recorded: ${res.outcomeLabel}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Quiz submission failed.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-[#B91C1C]">Interactive Learning &amp; Recognition</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          WVDH Interactive Game &amp; Knowledge Center
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl">
          Transparent rules: these educational activities award non-cash learning badges and recognition tokens only. No guaranteed winnings or unlawful prize schemes are offered.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Transparent Prize Wheel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5 flex flex-col items-center text-center">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Transparent Recognition Wheel
            </h2>
            <p className="text-xs text-slate-500">1 spin per 5 minutes · Non-cash recognition badges</p>
          </div>

          <div
            className="w-56 h-56 rounded-full border-8 border-[#0B162C] bg-gradient-to-tr from-[#0B162C] via-[#B91C1C] to-amber-500 flex items-center justify-center text-white shadow-lg transition-transform duration-700"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <div className="w-20 h-20 rounded-full bg-white text-[#0B162C] flex items-center justify-center font-display font-bold text-xs p-2">
              WVDH
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1">
            <p className="font-semibold">Eligible Outcomes:</p>
            <p>{segments.join(' · ')}</p>
          </div>

          {wheelOutcome && (
            <div className="w-full p-3 rounded bg-slate-50 border border-slate-200 text-xs font-semibold text-[#0B162C]">
              Result: {wheelOutcome}
            </div>
          )}

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded disabled:opacity-50"
          >
            <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            <span>{spinning ? 'Spinning...' : user ? 'Spin Recognition Wheel' : 'Sign In to Spin'}</span>
          </button>
        </div>

        {/* Quizzes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#0B162C]" />
              <h2 className="font-display text-lg font-bold text-slate-900">Knowledge Quiz</h2>
            </div>
            <div className="space-y-4">
              {knowledgeQuiz.map((q) => (
                <div key={q.id} className="space-y-2 text-xs">
                  <p className="font-semibold text-slate-900">
                    {q.id}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => (
                      <label
                        key={idx}
                        className={`flex items-center gap-2 p-2 rounded border cursor-pointer ${
                          answersK[q.id] === idx
                            ? 'border-[#0B162C] bg-slate-50'
                            : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`kq-${q.id}`}
                          checked={answersK[q.id] === idx}
                          onChange={() => setAnswersK((prev) => ({ ...prev, [q.id]: idx }))}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => submitQuiz('knowledge_quiz')}
              className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
            >
              Submit Knowledge Quiz
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#B91C1C]" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Direct Selling Compliance Quiz
              </h2>
            </div>
            <div className="space-y-4">
              {dsQuiz.map((q) => (
                <div key={q.id} className="space-y-2 text-xs">
                  <p className="font-semibold text-slate-900">
                    {q.id}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => (
                      <label
                        key={idx}
                        className={`flex items-center gap-2 p-2 rounded border cursor-pointer ${
                          answersD[q.id] === idx
                            ? 'border-[#0B162C] bg-slate-50'
                            : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`dq-${q.id}`}
                          checked={answersD[q.id] === idx}
                          onChange={() => setAnswersD((prev) => ({ ...prev, [q.id]: idx }))}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => submitQuiz('direct_selling_quiz')}
              className="px-4 py-2 bg-[#0B162C] text-white text-xs font-semibold rounded"
            >
              Submit Direct Selling Quiz
            </button>
          </div>
        </div>
      </div>

      {user && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Game &amp; Recognition History
          </h2>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">No games or quizzes recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3 text-left">Activity</th>
                    <th className="py-2 px-3 text-left">Outcome</th>
                    <th className="py-2 px-3 text-right">Score</th>
                    <th className="py-2 px-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{h.game_type}</td>
                      <td className="py-2 px-3 text-slate-700">{h.outcome_label}</td>
                      <td className="py-2 px-3 text-right font-mono-num">{h.score}</td>
                      <td className="py-2 px-3 font-mono-num text-slate-500">{h.created_at}</td>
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
