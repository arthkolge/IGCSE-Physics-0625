import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { TOPICS, TOPIC_MAP } from '../../data/topics';
import type { MistakeCause, MistakeEntry, MistakeStatus, TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../common/EmptyState';

const CAUSES: MistakeCause[] = [
  'Concept Gap',
  'Unit Error',
  'Sig Fig / Rounding',
  'Formula Rearrangement',
  'Misread Question',
  'Graph Reading',
];

export const MistakeNotebookView: React.FC = () => {
  const { state, addMistake, updateMistakeStatus, deleteMistake } = useApp();

  const [statusFilter, setStatusFilter] = useState<MistakeStatus | 'all'>('all');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [causeFilter, setCauseFilter] = useState<MistakeCause | 'all'>('all');
  const [showForm, setShowForm] = useState(false);

  // Add form state
  const [topicId, setTopicId] = useState<TopicId>('electricity-magnetism');
  const [paperType, setPaperType] = useState<MistakeEntry['paperType']>('Past Paper');
  const [prompt, setPrompt] = useState('');
  const [yourAnswer, setYourAnswer] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [cause, setCause] = useState<MistakeCause>('Unit Error');
  const [lesson, setLesson] = useState('');

  const filtered = useMemo(() => {
    return state.mistakes.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (topicFilter !== 'all' && m.topicId !== topicFilter) return false;
      if (causeFilter !== 'all' && m.cause !== causeFilter) return false;
      return true;
    });
  }, [state.mistakes, statusFilter, topicFilter, causeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !lesson.trim()) return;
    addMistake({
      topicId,
      paperType,
      prompt: prompt.trim(),
      yourAnswer: yourAnswer.trim() || '—',
      correctAnswer: correctAnswer.trim() || '—',
      cause,
      lesson: lesson.trim(),
    });
    setPrompt('');
    setYourAnswer('');
    setCorrectAnswer('');
    setLesson('');
    setShowForm(false);
  };

  const statusPill: Record<MistakeStatus, string> = {
    'needs-review': 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    reviewed: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    mastered: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Header Controls */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as MistakeStatus | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="all">All Statuses</option>
            <option value="needs-review">Needs Review</option>
            <option value="reviewed">Reviewed</option>
            <option value="mastered">Mastered</option>
          </select>
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="all">All Topics</option>
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortName}
              </option>
            ))}
          </select>
          <select
            value={causeFilter}
            onChange={(e) => setCauseFilter(e.target.value as MistakeCause | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="all">All Causes</option>
            {CAUSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Log
          </button>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Mistake
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="no-print animate-fade-in space-y-3 rounded-2xl border border-brand-200 bg-white p-5 shadow-card dark:border-brand-500/30 dark:bg-slate-900"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Log a New Mistake</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value as TopicId)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              value={paperType}
              onChange={(e) => setPaperType(e.target.value as MistakeEntry['paperType'])}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="Paper 2">Paper 2</option>
              <option value="Paper 4">Paper 4</option>
              <option value="Paper 6">Paper 6</option>
              <option value="Past Paper">Past Paper</option>
            </select>
            <select
              value={cause}
              onChange={(e) => setCause(e.target.value as MistakeCause)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {CAUSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Question summary (required)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={yourAnswer}
              onChange={(e) => setYourAnswer(e.target.value)}
              placeholder="What you wrote"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              placeholder="Correct answer / mark-scheme point"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <textarea
            value={lesson}
            onChange={(e) => setLesson(e.target.value)}
            rows={2}
            placeholder="Key takeaway to remember next time (required)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Save to Notebook
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-3">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="print-break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${statusPill[m.status]}`}>
                  {m.status.replace('-', ' ')}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {TOPIC_MAP[m.topicId]?.shortName ?? m.topicId} · {m.paperType}
                </span>
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  {m.cause}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{m.createdAt}</span>
              </div>
              <div className="no-print flex items-center gap-1.5">
                <select
                  value={m.status}
                  onChange={(e) => updateMistakeStatus(m.id, e.target.value as MistakeStatus)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="needs-review">Needs Review</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="mastered">Mastered</option>
                </select>
                <button
                  onClick={() => deleteMistake(m.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{m.prompt}</h4>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-3 text-xs dark:border-rose-500/20 dark:bg-rose-500/10">
                <div className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">Your Answer</div>
                <div className="mt-1 text-slate-800 dark:text-slate-200">{m.yourAnswer}</div>
              </div>
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 text-xs dark:border-emerald-500/20 dark:bg-emerald-500/10">
                <div className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">Correct</div>
                <div className="mt-1 text-slate-800 dark:text-slate-200">{m.correctAnswer}</div>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-950/70 dark:text-slate-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>
                <strong className="text-slate-900 dark:text-white">Rule to remember:</strong> {m.lesson}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <EmptyState
            icon={CheckCircle2}
            title="No mistakes in this view"
            description="Great work! Missed quiz questions will appear here automatically, or log past-paper errors manually."
          />
        )}
      </div>
    </div>
  );
};
