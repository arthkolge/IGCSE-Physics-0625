import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { TOPICS, TOPIC_MAP } from '../../data/topics';
import type { PastPaperEntry, Tier, TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { estimateGrade } from '../../utils/physics';
import { generatePastPapersCSV } from '../../utils/markdownExport';
import { downloadTextFile } from '../../utils/storage';
import { TierBadge } from '../common/TierBadge';

export const PastPaperTrackerView: React.FC = () => {
  const { state, addPastPaper, deletePastPaper } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [year, setYear] = useState(2025);
  const [session, setSession] = useState<PastPaperEntry['session']>('May/Jun');
  const [paper, setPaper] = useState('Paper 42 (Theory Ext)');
  const [tier, setTier] = useState<Tier>('extended');
  const [score, setScore] = useState('62');
  const [maxScore, setMaxScore] = useState('80');
  const [timeMinutes, setTimeMinutes] = useState('72');
  const [weakTopics, setWeakTopics] = useState<TopicId[]>(['waves']);
  const [notes, setNotes] = useState('');

  const sorted = useMemo(
    () => [...state.pastPapers].sort((a, b) => a.dateLogged.localeCompare(b.dateLogged)),
    [state.pastPapers]
  );

  const avgPercent = useMemo(() => {
    if (sorted.length === 0) return 0;
    const sum = sorted.reduce((acc, p) => acc + (p.maxScore > 0 ? (p.score / p.maxScore) * 100 : 0), 0);
    return Math.round(sum / sorted.length);
  }, [sorted]);

  const weakTopicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of state.pastPapers) {
      for (const tid of p.weakTopics) counts[tid] = (counts[tid] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [state.pastPapers]);

  const handleToggleWeak = (tid: TopicId) => {
    setWeakTopics((prev) => (prev.includes(tid) ? prev.filter((id) => id !== tid) : [...prev, tid]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Math.max(0, Number(score) || 0);
    const m = Math.max(1, Number(maxScore) || 80);
    addPastPaper({
      year,
      session,
      paper: paper.trim() || 'Paper 42',
      tier,
      score: Math.min(s, m),
      maxScore: m,
      timeMinutes: Number(timeMinutes) || undefined,
      weakTopics,
      notes: notes.trim(),
      dateLogged: new Date().toISOString().slice(0, 10),
    });
    setNotes('');
    setShowForm(false);
  };

  // Trend SVG geometry
  const W = 520;
  const H = 170;
  const PAD = 34;
  const points = sorted.map((p, i) => {
    const pct = p.maxScore > 0 ? (p.score / p.maxScore) * 100 : 0;
    const x = sorted.length === 1 ? W / 2 : PAD + (i / (sorted.length - 1)) * (W - PAD * 2);
    const y = H - PAD - (pct / 100) * (H - PAD * 2);
    return { x, y, pct, label: `${String(p.year).slice(-2)} ${p.session.slice(0, 3)}` };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${H - PAD} ${points.map((p) => `L ${p.x},${p.y}`).join(' ')} L ${points[points.length - 1].x},${H - PAD} Z`
      : '';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track official 0625 past papers, approximate grades, and recurring weak topics.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadTextFile('igcse-0625-past-papers.csv', generatePastPapersCSV(state.pastPapers), 'text/csv')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Paper
          </button>
        </div>
      </div>

      {/* Add Paper Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="animate-fade-in rounded-2xl border border-brand-200 bg-white p-5 shadow-card dark:border-brand-500/30 dark:bg-slate-900"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Log Past Paper Attempt</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Year</label>
              <input
                type="number"
                min={2015}
                max={2027}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Session</label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value as PastPaperEntry['session'])}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Feb/Mar">Feb/Mar</option>
                <option value="May/Jun">May/Jun</option>
                <option value="Oct/Nov">Oct/Nov</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Paper &amp; Variant</label>
              <input
                value={paper}
                onChange={(e) => setPaper(e.target.value)}
                placeholder="e.g. Paper 22 (MCQ Ext)"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Tier)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="extended">Extended</option>
                <option value="core">Core</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Score</label>
              <input
                type="number"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Max Marks</label>
              <input
                type="number"
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Time (min)</label>
              <input
                type="number"
                value={timeMinutes}
                onChange={(e) => setTimeMinutes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-[11px] font-semibold text-slate-500">Weak Topics to Revisit</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {TOPICS.map((t) => {
                const active = weakTopics.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => handleToggleWeak(t.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {t.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <label className="text-[11px] font-semibold text-slate-500">Notes</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What went well? What cost marks?"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Save Attempt
            </button>
          </div>
        </form>
      )}

      {/* Analytics Row */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Score Trend Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Score % Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average: <strong className="font-mono text-slate-900 dark:text-white">{avgPercent}%</strong>
              </p>
            </div>
            <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              A* Target ≈ 78%
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full overflow-visible">
            {[0, 25, 50, 75, 100].map((v) => {
              const y = H - PAD - (v / 100) * (H - PAD * 2);
              return (
                <g key={v}>
                  <line
                    x1={PAD}
                    x2={W - PAD}
                    y1={y}
                    y2={y}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeDasharray={v === 75 ? '4 4' : undefined}
                  />
                  <text x={PAD - 6} y={y + 4} textAnchor="end" className="fill-slate-400 font-mono text-[10px]">
                    {v}
                  </text>
                </g>
              );
            })}
            {areaPath && <path d={areaPath} fill="url(#trendFill)" />}
            {polyline && (
              <polyline
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />
            )}
            {points.map((p, idx) => (
              <g key={idx}>
                <circle cx={p.x} cy={p.y} r="4.5" className="fill-white stroke-brand-600" strokeWidth="2.5" />
                <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-slate-700 font-mono text-[10px] font-bold dark:fill-slate-200">
                  {Math.round(p.pct)}%
                </text>
                <text x={p.x} y={H - 10} textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
                  {p.label}
                </text>
              </g>
            ))}
            <defs>
              <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Weak Topics Frequency */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Most Flagged Weak Topics</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Frequency across logged papers</p>
          <div className="mt-4 space-y-3">
            {weakTopicCounts.map(([tid, count]) => {
              const maxCount = weakTopicCounts[0][1];
              const pct = Math.round((count / maxCount) * 100);
              return (
                <div key={tid}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {TOPIC_MAP[tid as TopicId]?.shortName ?? tid}
                    </span>
                    <span className="font-mono text-rose-600 dark:text-rose-400">{count}×</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-rose-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {weakTopicCounts.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">No weak topics tagged yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Paper</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Est. Grade</th>
              <th className="px-4 py-3">Weak Topics</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...sorted].reverse().map((p) => {
              const pct = p.maxScore > 0 ? Math.round((p.score / p.maxScore) * 100) : 0;
              const grade = estimateGrade(pct, p.tier);
              return (
                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {p.year} {p.session}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.paper}</div>
                  </td>
                  <td className="px-4 py-3">
                    <TierBadge tier={p.tier} compact />
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                    {p.score}/{p.maxScore}{' '}
                    <span className="font-normal text-slate-400">({pct}%)</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${grade.colorClass}`}>
                      ≈ {grade.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.weakTopics.map((tid) => (
                        <span
                          key={tid}
                          className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                        >
                          {TOPIC_MAP[tid]?.shortName ?? tid}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-slate-500 dark:text-slate-400">
                    {p.notes || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => deletePastPaper(p.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
