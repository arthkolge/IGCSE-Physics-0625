import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ALL_QUIZ_QUESTIONS, TOPICS, TOPIC_MAP } from '../../data/topics';
import type { QuizQuestion, TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { TierBadge } from '../common/TierBadge';

type QuizPhase = 'setup' | 'running' | 'summary';

interface AnswerRecord {
  question: QuizQuestion;
  earnedMarks: number;
  maxMarks: number;
  userAnswer: string;
}

export const QuizView: React.FC = () => {
  const { matchesTier, recordQuizAttempt, addMistake } = useApp();

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [paperFilter, setPaperFilter] = useState<'all' | 'paper2' | 'paper4'>('all');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [autoLogMistakes, setAutoLogMistakes] = useState(true);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [paused, setPaused] = useState(false);

  // Per-question transient state
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [writtenAnswer, setWrittenAnswer] = useState('');
  const [showMarkScheme, setShowMarkScheme] = useState(false);
  const [checkedPoints, setCheckedPoints] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<AnswerRecord[]>([]);

  const pool = useMemo(() => {
    return ALL_QUIZ_QUESTIONS.filter((q) => {
      if (!matchesTier(q.tier)) return false;
      if (paperFilter !== 'all' && q.paperType !== paperFilter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      return true;
    });
  }, [matchesTier, paperFilter, topicFilter]);

  useEffect(() => {
    if (phase !== 'running' || paused || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('summary');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, paused, secondsLeft]);

  const startQuiz = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const totalMarks = shuffled.reduce((sum, q) => sum + q.marks, 0);
    setQuestions(shuffled);
    setIndex(0);
    setResults([]);
    setSecondsLeft(Math.max(120, totalMarks * 75)); // ~1.25 min per mark (Cambridge pacing)
    setPaused(false);
    setSelectedOption(null);
    setWrittenAnswer('');
    setShowMarkScheme(false);
    setCheckedPoints({});
    setSubmitted(false);
    setPhase('running');
  };

  const currentQ = questions[index];

  const handleObjectiveRecord = (q: QuizQuestion, isCorrect: boolean) => {
    const topic = TOPIC_MAP[q.topicId];
    const obj = topic.objectives.find((o) => o.code === q.objectiveCode);
    if (obj) recordQuizAttempt(obj.id, isCorrect);
  };

  const submitPaper2 = (option: 'A' | 'B' | 'C' | 'D') => {
    if (submitted || !currentQ) return;
    setSelectedOption(option);
    setSubmitted(true);
    const correct = option === currentQ.correctOption;
    handleObjectiveRecord(currentQ, correct);
    setResults((prev) => [
      ...prev,
      { question: currentQ, earnedMarks: correct ? currentQ.marks : 0, maxMarks: currentQ.marks, userAnswer: option },
    ]);
    if (!correct && autoLogMistakes) {
      addMistake({
        questionId: currentQ.id,
        topicId: currentQ.topicId,
        objectiveCode: currentQ.objectiveCode,
        paperType: 'Paper 2',
        prompt: currentQ.question,
        yourAnswer: `Option ${option}`,
        correctAnswer: `Option ${currentQ.correctOption} — ${
          currentQ.options?.find((o) => o.key === currentQ.correctOption)?.text ?? ''
        }`,
        cause: 'Concept Gap',
        lesson: currentQ.examinerTrap ?? currentQ.explanation,
      });
    }
  };

  const submitPaper4Grade = () => {
    if (submitted || !currentQ || !currentQ.markScheme) return;
    const earned = currentQ.markScheme.reduce((sum, pt) => sum + (checkedPoints[pt.id] ? pt.marks : 0), 0);
    setSubmitted(true);
    const isFullOrGood = earned >= Math.ceil(currentQ.marks * 0.7);
    handleObjectiveRecord(currentQ, isFullOrGood);
    setResults((prev) => [
      ...prev,
      {
        question: currentQ,
        earnedMarks: earned,
        maxMarks: currentQ.marks,
        userAnswer: writtenAnswer || '(Self-graded mentally)',
      },
    ]);
    if (earned < currentQ.marks && autoLogMistakes) {
      addMistake({
        questionId: currentQ.id,
        topicId: currentQ.topicId,
        objectiveCode: currentQ.objectiveCode,
        paperType: 'Paper 4',
        prompt: currentQ.question,
        yourAnswer: writtenAnswer || `Scored ${earned}/${currentQ.marks}`,
        correctAnswer: currentQ.modelAnswer ?? currentQ.explanation,
        cause: 'Concept Gap',
        lesson: currentQ.examinerTrap ?? currentQ.explanation,
      });
    }
  };

  const nextQuestion = () => {
    if (index + 1 >= questions.length) {
      setPhase('summary');
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOption(null);
    setWrittenAnswer('');
    setShowMarkScheme(false);
    setCheckedPoints({});
    setSubmitted(false);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (phase === 'setup') {
    return (
      <div className="animate-fade-in mx-auto max-w-2xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Configure Timed Quiz</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Practice Cambridge 0625 Paper 2 MCQs and Paper 4 structured questions with mark-scheme checklists.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Paper Style</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { id: 'all' as const, label: 'Mixed (P2 + P4)' },
                  { id: 'paper2' as const, label: 'Paper 2 (MCQ)' },
                  { id: 'paper4' as const, label: 'Paper 4 (Structured)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPaperFilter(opt.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      paperFilter === opt.id
                        ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Topic Filter</label>
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="all">All Populated Topics</option>
                {TOPICS.filter((t) => t.quizQuestions.length > 0).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.syllabusNumber} {t.name} ({t.quizQuestions.length})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <input
                type="checkbox"
                checked={autoLogMistakes}
                onChange={(e) => setAutoLogMistakes(e.target.checked)}
                className="h-4 w-4 rounded accent-brand-600"
              />
              <div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Auto-save missed questions to Mistake Notebook
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Any wrong MCQ or partial Paper 4 answer is added for pre-exam review.
                </div>
              </div>
            </label>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="font-mono text-slate-900 dark:text-white">{pool.length}</strong> questions ready ·{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {pool.reduce((s, q) => s + q.marks, 0)}
                </strong>{' '}
                total marks
              </div>
              <button
                onClick={startQuiz}
                disabled={pool.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-40"
              >
                <Play className="h-4 w-4" />
                Start Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const earned = results.reduce((s, r) => s + r.earnedMarks, 0);
    const max = results.reduce((s, r) => s + r.maxMarks, 0);
    const pct = max > 0 ? Math.round((earned / max) * 100) : 0;

    return (
      <div className="animate-fade-in mx-auto max-w-2xl space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            Quiz Complete: {pct}%
          </h2>
          <p className="mt-1 font-mono text-sm text-slate-500 dark:text-slate-400">
            {earned} / {max} marks across {results.length} questions
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={startQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Quiz
            </button>
            <button
              onClick={() => setPhase('setup')}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
            >
              Change Settings
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {results.map((r, i) => {
            const full = r.earnedMarks === r.maxMarks;
            return (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                {full ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{r.question.question}</div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Your answer: <span className="font-mono">{r.userAnswer}</span> · Score:{' '}
                    <strong className="font-mono">
                      {r.earnedMarks}/{r.maxMarks}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-4">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
            Q{index + 1} / {questions.length}
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${((index + (submitted ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
              secondsLeft < 60
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {formatTimer(secondsLeft)}
          </div>
          <button
            onClick={() => setPaused((p) => !p)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            title={paused ? 'Resume timer' : 'Pause timer'}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => setPhase('setup')}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            {currentQ.paperType === 'paper2' ? 'Paper 2 · MCQ' : 'Paper 4 · Structured'}
          </span>
          <TierBadge tier={currentQ.tier} compact />
          <span className="font-mono text-[11px] text-slate-400">
            {TOPIC_MAP[currentQ.topicId].shortName} · Obj {currentQ.objectiveCode} · [{currentQ.marks} mark
            {currentQ.marks > 1 ? 's' : ''}]
          </span>
        </div>

        <h3 className="mt-4 text-base font-bold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
          {currentQ.question}
        </h3>

        {/* Paper 2 MCQ Options */}
        {currentQ.paperType === 'paper2' && currentQ.options && (
          <div className="mt-5 grid gap-2.5">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOption === opt.key;
              const isCorrect = opt.key === currentQ.correctOption;
              let style =
                'border-slate-200 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-brand-500/60';
              if (submitted) {
                if (isCorrect)
                  style = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200';
                else if (isSelected && !isCorrect)
                  style = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200';
                else style = 'border-slate-200 opacity-60 dark:border-slate-800';
              }
              return (
                <button
                  key={opt.key}
                  disabled={submitted}
                  onClick={() => submitPaper2(opt.key)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition ${style}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 font-mono text-xs font-bold">
                    {opt.key}
                  </span>
                  <span className="flex-1">{opt.text}</span>
                  {submitted && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />}
                  {submitted && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Paper 4 Structured Answer */}
        {currentQ.paperType === 'paper4' && (
          <div className="mt-5 space-y-4">
            <textarea
              value={writtenAnswer}
              onChange={(e) => setWrittenAnswer(e.target.value)}
              disabled={submitted}
              rows={4}
              placeholder="Write your working, formula, units, and explanation here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {!showMarkScheme && (
              <button
                onClick={() => setShowMarkScheme(true)}
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Reveal Mark Scheme &amp; Self-Grade
              </button>
            )}

            {showMarkScheme && currentQ.markScheme && (
              <div className="animate-fade-in space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4 dark:border-brand-500/30 dark:bg-brand-500/10">
                <div className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                  Model Answer
                </div>
                <pre className="whitespace-pre-wrap rounded-lg bg-white p-3 font-sans text-xs leading-relaxed text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  {currentQ.modelAnswer}
                </pre>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Tick every mark point you earned:
                </div>
                <div className="space-y-2">
                  {currentQ.markScheme.map((pt) => (
                    <label
                      key={pt.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                    >
                      <input
                        type="checkbox"
                        disabled={submitted}
                        checked={!!checkedPoints[pt.id]}
                        onChange={(e) =>
                          setCheckedPoints((prev) => ({ ...prev, [pt.id]: e.target.checked }))
                        }
                        className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
                      />
                      <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
                        {pt.markCode}
                      </span>
                      <span className="text-slate-700 dark:text-slate-200">{pt.text}</span>
                    </label>
                  ))}
                </div>
                {!submitted && (
                  <button
                    onClick={submitPaper4Grade}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Confirm Score (
                    {currentQ.markScheme.reduce((s, p) => s + (checkedPoints[p.id] ? p.marks : 0), 0)}/
                    {currentQ.marks})
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Instant Explanation */}
        {submitted && (
          <div className="mt-5 animate-fade-in space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-950/70 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Explanation: </strong>
              {currentQ.explanation}
            </div>
            {currentQ.examinerTrap && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Examiner Trap:</strong> {currentQ.examinerTrap}
                </span>
              </div>
            )}
            <div className="flex justify-end">
              <button
                onClick={nextQuestion}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                {index + 1 >= questions.length ? 'View Results' : 'Next Question'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
