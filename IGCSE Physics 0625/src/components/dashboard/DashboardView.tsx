import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  CheckCircle2,
  ClipboardList,
  Compass,
  Flame,
  FlaskConical,
  Gauge,
  Layers,
  Orbit,
  Sparkles,
  TrendingUp,
  Waves,
  Zap,
} from 'lucide-react';
import { TOPICS, getTopicColorClasses } from '../../data/topics';
import { useApp } from '../../context/AppContext';
import { MasteryBar } from '../common/MasteryBar';
import { estimateGrade } from '../../utils/physics';

const ICON_MAP: Record<string, React.ElementType> = {
  Gauge,
  Compass,
  Flame,
  Waves,
  Zap,
  Atom,
  Orbit,
};

export const DashboardView: React.FC = () => {
  const {
    state,
    overallMasteryPercent,
    getTopicMasteryPercent,
    dueFlashcardsCount,
    openMistakesCount,
    openTopic,
    openLab,
    setActiveView,
  } = useApp();

  const avgPastPaper =
    state.pastPapers.length > 0
      ? Math.round(
          state.pastPapers.reduce((acc, p) => acc + (p.maxScore > 0 ? (p.score / p.maxScore) * 100 : 0), 0) /
            state.pastPapers.length
        )
      : 0;
  const approxGrade = estimateGrade(avgPastPaper, state.tierFilter === 'core' ? 'core' : 'extended');

  const quizAccuracy =
    state.quizStats.totalAnswered > 0
      ? Math.round((state.quizStats.totalCorrect / state.quizStats.totalAnswered) * 100)
      : 0;

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (overallMasteryPercent / 100) * circumference;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero Readiness Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-card-dark">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-500/15" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              Cambridge IGCSE Physics 0625 · {state.tierFilter === 'core' ? 'Core Track' : state.tierFilter === 'extended' ? 'Extended Track' : 'Core & Extended'}
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Master every equation, graph &amp; mark scheme.
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Motion, Waves, and Electricity are fully stocked with interactive labs, worked mark-scheme examples,
              timed Paper 2/4 quizzes, and SM-2 flashcards.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                onClick={() => setActiveView('quiz')}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700"
              >
                <ClipboardList className="h-4 w-4" />
                Start Timed Quiz
              </button>
              <button
                onClick={() => setActiveView('labs')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <FlaskConical className="h-4 w-4" />
                Open Physics Labs
              </button>
            </div>
          </div>

          {/* Readiness Circular Gauge */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="relative h-24 w-24">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="url(#masteryGrad)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-700"
                />
                <defs>
                  <linearGradient id="masteryGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                  {overallMasteryPercent}%
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Mastery
                </span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>
                  <strong className="font-mono">{state.completedExamples.length}</strong> worked examples done
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <TrendingUp className="h-4 w-4 text-brand-500" />
                <span>
                  <strong className="font-mono">{quizAccuracy}%</strong> quiz accuracy
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Flame className="h-4 w-4 text-amber-500" />
                <span>
                  <strong className="font-mono">{state.quizStats.streak}</strong>-day study streak
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          onClick={() => setActiveView('flashcards')}
          className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Due Flashcards</span>
            <Layers className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
            {dueFlashcardsCount}
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400">
            Review deck <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          onClick={() => setActiveView('mistakes')}
          className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Open Mistakes</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
            {openMistakesCount}
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            Fix before exam <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
          </div>
        </button>

        <button
          onClick={() => setActiveView('tracker')}
          className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Past-Paper Avg</span>
            <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${approxGrade.colorClass}`}>
              ≈ {approxGrade.grade}
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
            {avgPastPaper}%
          </div>
          <div className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Across {state.pastPapers.length} logged papers
          </div>
        </button>

        <button
          onClick={() => setActiveView('formulas')}
          className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Quick Lab Jump</span>
            <FlaskConical className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">3 Live Sims</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kinematics · Circuits · Optics
          </div>
        </button>
      </section>

      {/* Topic Mastery Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Syllabus Topics (0625)
          </h3>
          <button
            onClick={() => setActiveView('topics')}
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            View full hub →
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOPICS.map((topic) => {
            const Icon = ICON_MAP[topic.icon] ?? Atom;
            const colors = getTopicColorClasses(topic.color);
            const pct = getTopicMasteryPercent(topic.id);
            return (
              <div
                key={topic.id}
                onClick={() => openTopic(topic.id)}
                className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.bg} ${colors.text}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {topic.hasRichContent ? (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        Rich Content
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        Modular Stub
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <div className="font-mono text-[11px] font-semibold text-slate-400">
                    Section {topic.syllabusNumber}
                  </div>
                  <h4 className="mt-0.5 text-base font-bold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                    {topic.name}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {topic.description}
                  </p>
                </div>
                <div className="mt-4">
                  <MasteryBar percent={pct} label={`${topic.objectives.length} objectives`} heightClass="h-1.5" colorClass={colors.bar} />
                </div>
                {topic.linkedLab && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openLab(topic.linkedLab!);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
                  >
                    <FlaskConical className="h-3 w-3" />
                    Launch {topic.shortName} Lab
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
