import { Router } from 'express';
import { db } from '../db.ts';
import { requireAuth } from '../authMiddleware.ts';

export const gamesRouter = Router();

const KNOWLEDGE_QUESTIONS = [
  {
    id: 1,
    question: 'What does BV stand for in the WVDH Direct Selling ERP?',
    options: ['Business Volume', 'Bonus Voucher', 'Bank Verification', 'Brand Value'],
    correctIndex: 0,
  },
  {
    id: 2,
    question: 'What is the minimum Individual BV required for R-1 Associate activation?',
    options: ['100 BV', '200 BV', '500 BV', '1,000 BV'],
    correctIndex: 1,
  },
  {
    id: 3,
    question: 'In the WVDH Dual-Leg Rank Matrix, what is the Weaker G1 to Stronger G2 ratio?',
    options: ['50:50', '30:70', '40:60', '25:75'],
    correctIndex: 2,
  },
  {
    id: 4,
    question: 'How many verified views equal 1 BV in the proposed Video BV reference?',
    options: ['3,000 views', '10,000 views', '30,000 views', '50,000 views'],
    correctIndex: 2,
  },
];

const DIRECT_SELLING_QUIZ = [
  {
    id: 1,
    question: 'Under India Direct Selling Rules 2021, are joining fees permitted to be mandatory for entry?',
    options: ['Yes, always mandatory', 'No, WVDH follows a ₹0 Zero Joining Fee policy', 'Only for R-18', 'Only via cash'],
    correctIndex: 1,
  },
  {
    id: 2,
    question: 'Can ordinary customers buy WVDH products without joining the distributor network?',
    options: ['No', 'Yes, ordinary customers can purchase directly at MRP', 'Only with a sponsor code', 'Only above ₹10,000'],
    correctIndex: 1,
  },
  {
    id: 3,
    question: 'Should projected direct selling incentives ever be represented as guaranteed fixed income?',
    options: ['Yes', 'No, incentives depend on verified sales/BV and approved terms', 'Only for Gold rank', 'Only in brochures'],
    correctIndex: 1,
  },
];

const WHEEL_SEGMENTS = [
  'Learning Badge (+10 Knowledge Pts)',
  'Product Info Spotlight',
  'Rank Matrix Trivia Pass',
  'Entrepreneur Recognition Point',
  'Better Luck Next Spin',
  'Brochure Mastery Token',
];

gamesRouter.get('/quizzes', (_req, res) => {
  res.json({
    knowledgeQuiz: KNOWLEDGE_QUESTIONS.map(({ id, question, options }) => ({ id, question, options })),
    directSellingQuiz: DIRECT_SELLING_QUIZ.map(({ id, question, options }) => ({ id, question, options })),
    wheelSegments: WHEEL_SEGMENTS,
  });
});

gamesRouter.post('/spin', requireAuth, (req, res) => {
  const user = req.authUser!;
  const recent = db
    .prepare(
      `SELECT id FROM game_history
       WHERE user_id = ? AND game_type = 'prize_wheel' AND created_at > datetime('now', '-5 minutes')`
    )
    .get(user.id);

  if (recent) {
    res.status(429).json({ error: 'Please wait 5 minutes between transparent prize wheel spins.' });
    return;
  }

  const index = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
  const outcomeLabel = WHEEL_SEGMENTS[index];

  db.prepare(
    `INSERT INTO game_history (user_id, member_id, game_type, score, outcome_label, reward_status)
     VALUES (?, ?, 'prize_wheel', ?, ?, 'non_cash_recognition')`
  ).run(user.id, user.memberId ?? null, index === 4 ? 0 : 10, outcomeLabel);

  res.json({ segmentIndex: index, outcomeLabel });
});

gamesRouter.post('/submit-quiz', requireAuth, (req, res) => {
  const user = req.authUser!;
  const { quizType, answers } = req.body as {
    quizType?: 'knowledge_quiz' | 'direct_selling_quiz';
    answers?: Record<number, number>;
  };

  const bank = quizType === 'direct_selling_quiz' ? DIRECT_SELLING_QUIZ : KNOWLEDGE_QUESTIONS;
  let score = 0;
  for (const q of bank) {
    if (answers && Number(answers[q.id]) === q.correctIndex) {
      score += 1;
    }
  }

  const label = `${score}/${bank.length} Correct Answers`;
  db.prepare(
    `INSERT INTO game_history (user_id, member_id, game_type, score, outcome_label, reward_status)
     VALUES (?, ?, ?, ?, ?, 'educational_completed')`
  ).run(
    user.id,
    user.memberId ?? null,
    quizType === 'direct_selling_quiz' ? 'direct_selling_quiz' : 'knowledge_quiz',
    score,
    label
  );

  res.json({ score, total: bank.length, outcomeLabel: label });
});

gamesRouter.get('/history', requireAuth, (req, res) => {
  const history = db
    .prepare('SELECT * FROM game_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.authUser!.id);
  res.json({ history });
});
