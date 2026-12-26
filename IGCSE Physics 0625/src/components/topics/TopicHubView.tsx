import React, { useState } from 'react';
import {
  AlertTriangle,
  Atom,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  FlaskConical,
  Gauge,
  Lightbulb,
  Orbit,
  Plus,
  Waves,
  Zap,
} from 'lucide-react';
import { TOPICS, TOPIC_MAP, getTopicColorClasses } from '../../data/topics';
import type { MasteryStatus, WorkedExample } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { TierBadge } from '../common/TierBadge';
import { MasteryBar } from '../common/MasteryBar';

const ICON_MAP: Record<string, React.ElementType> = {
  Gauge,
  Compass,
  Flame,
  Waves,
  Zap,
  Atom,
  Orbit,
};

const WorkedExampleCard: React.FC<{ example: WorkedExample }> = ({ example }) => {
  const { state, toggleWorkedExampleComplete, addMistake } = useApp();
  const [revealedCount, setRevealedCount] = useState(1);
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const [savedTrap, setSavedTrap] = useState(false);

  const isComplete = state.completedExamples.includes(example.id);

  const handleSaveTrap = () => {
    const topic = TOPIC_MAP[example.topicId];
    const obj = topic.objectives.find((o) => o.code === example.objectiveCode);
    addMistake({
      topicId: example.topicId,
      objectiveCode: obj?.code ?? example.objectiveCode,
      paperType: example.paperStyle,
      prompt: `Examiner Trap — ${example.title}`,
      yourAnswer: 'Watch out for this common mistake',
      correctAnswer: example.finalAnswer,
      cause: 'Concept Gap',
      lesson: example.examinerTrap,
    });
    setSavedTrap(true);
    setTimeout(() => setSavedTrap(false), 2500);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={example.tier} compact />
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {example.paperStyle} · {example.totalMarks} marks
            </span>
            <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              Obj {example.objectiveCode}
            </span>
            <span className="text-[11px] font-medium text-slate-400">{example.difficulty}</span>
          </div>
          <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{example.title}</h4>
        </div>
        <button
          onClick={() => {
            const obj = TOPIC_MAP[example.topicId].objectives.find((o) => o.code === example.objectiveCode);
            toggleWorkedExampleComplete(example.id, obj?.id);
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            isComplete
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isComplete ? 'Completed' : 'Mark Done'}
        </button>
      </div>

      <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
        {example.prompt}
      </p>

      {example.givenData && example.givenData.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {example.givenData.map((g, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            >
              {g}
            </span>
          ))}
        </div>
      )}

      {/* Steps */}
      <div className="mt-4 space-y-2.5">
        {example.steps.slice(0, revealedCount).map((step, idx) => (
          <div
            key={idx}
            className="animate-fade-in rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 font-mono text-[11px] text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  {idx + 1}
                </span>
                {step.label}
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                  {step.marks}
                </span>
                <button
                  onClick={() => setShowHints((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 hover:underline dark:text-amber-400"
                >
                  <Lightbulb className="h-3 w-3" />
                  {showHints[idx] ? 'Hide Hint' : 'Hint'}
                </button>
              </div>
            </div>
            <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-100">
              {step.work}
            </div>
            {showHints[idx] && (
              <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{step.hint}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {revealedCount < example.steps.length && (
          <button
            onClick={() => setRevealedCount((c) => c + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Eye className="h-3.5 w-3.5" />
            Reveal Step {revealedCount + 1} of {example.steps.length}
          </button>
        )}
        {revealedCount < example.steps.length && (
          <button
            onClick={() => setRevealedCount(example.steps.length)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Show All Steps
          </button>
        )}
      </div>

      {revealedCount >= example.steps.length && (
        <div className="mt-4 space-y-2.5 animate-fade-in">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            Final Answer: <span className="font-mono">{example.finalAnswer}</span>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 sm:flex-row sm:items-start sm:justify-between dark:border-amber-500/30 dark:bg-amber-500/10">
            <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <strong className="uppercase tracking-wide">Common Examiner Trap:</strong> {example.examinerTrap}
              </div>
            </div>
            <button
              onClick={handleSaveTrap}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-300"
            >
              <Plus className="h-3 w-3" />
              {savedTrap ? 'Saved!' : 'Save to Log'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const TopicHubView: React.FC = () => {
  const {
    selectedTopicId,
    setSelectedTopicId,
    state,
    matchesTier,
    setObjectiveStatus,
    getObjectiveMasteryPercent,
    getTopicMasteryPercent,
    openLab,
    setActiveView,
  } = useApp();

  const [tab, setTab] = useState<'objectives' | 'examples' | 'formulas'>('objectives');
  const topic = TOPIC_MAP[selectedTopicId];
  const colors = getTopicColorClasses(topic.color);
  const Icon = ICON_MAP[topic.icon] ?? Atom;

  const visibleObjectives = topic.objectives.filter((o) => matchesTier(o.tier));
  const visibleExamples = topic.workedExamples.filter((e) => matchesTier(e.tier));
  const visibleFormulas = topic.formulas.filter((f) => matchesTier(f.tier));

  const statusButtons: { id: MasteryStatus; label: string; activeClass: string }[] = [
    { id: 'not-started', label: 'New', activeClass: 'bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900' },
    { id: 'revising', label: 'Revising', activeClass: 'bg-amber-500 text-white' },
    { id: 'confident', label: 'Confident', activeClass: 'bg-emerald-600 text-white' },
  ];

  return (
    <div className="animate-fade-in grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Topic Picker Rail */}
      <aside className="space-y-1.5">
        <div className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          All 7 Syllabus Units
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
          {TOPICS.map((t) => {
            const TIcon = ICON_MAP[t.icon] ?? Atom;
            const active = t.id === selectedTopicId;
            const pct = getTopicMasteryPercent(t.id);
            const tc = getTopicColorClasses(t.color);
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTopicId(t.id)}
                className={`flex min-w-[180px] shrink-0 items-center justify-between rounded-xl border p-3 text-left transition lg:min-w-0 ${
                  active
                    ? 'border-brand-300 bg-white shadow-sm dark:border-brand-500/50 dark:bg-slate-900'
                    : 'border-slate-200/70 bg-white/60 hover:bg-white dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tc.bg} ${tc.text}`}>
                    <TIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{t.shortName}</div>
                    <div className="font-mono text-[10px] text-slate-400">{t.syllabusNumber}</div>
                  </div>
                </div>
                <span className="ml-2 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {pct}%
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active Topic Detail */}
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colors.bg} ${colors.text}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    0625 · Section {topic.syllabusNumber}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    ~{topic.estimatedHours} study hrs
                  </span>
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{topic.name}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{topic.description}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {topic.linkedLab && (
                <button
                  onClick={() => openLab(topic.linkedLab!)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Interactive Lab
                </button>
              )}
              <button
                onClick={() => setActiveView('quiz')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Practice Quiz
              </button>
            </div>
          </div>
          <div className="mt-5">
            <MasteryBar
              percent={getTopicMasteryPercent(topic.id)}
              label={`Mastery (${visibleObjectives.length} visible objectives)`}
              colorClass={colors.bar}
            />
          </div>
        </section>

        {/* Sub-tabs */}
        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {[
            { id: 'objectives' as const, label: `Objectives (${visibleObjectives.length})`, icon: BookOpen },
            { id: 'examples' as const, label: `Worked Examples (${visibleExamples.length})`, icon: Lightbulb },
            { id: 'formulas' as const, label: `Key Formulas (${visibleFormulas.length})`, icon: Calculator },
          ].map((item) => {
            const TabIcon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <TabIcon className="h-3.5 w-3.5" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Objectives */}
        {tab === 'objectives' && (
          <div className="space-y-3">
            {visibleObjectives.map((obj) => {
              const prog = state.objectiveProgress[obj.id];
              const status: MasteryStatus = prog?.status ?? 'not-started';
              const pct = getObjectiveMasteryPercent(obj.id);
              return (
                <div
                  key={obj.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {obj.code}
                        </span>
                        <TierBadge tier={obj.tier} compact />
                        {prog && prog.attempts > 0 && (
                          <span className="font-mono text-[11px] text-slate-400">
                            Quiz {prog.correct}/{prog.attempts}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{obj.title}</h4>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{obj.summary}</p>
                    </div>
                    <div className="flex shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                      {statusButtons.map((b) => (
                        <button
                          key={b.id}
                          onClick={() => setObjectiveStatus(obj.id, b.id)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                            status === b.id ? b.activeClass : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {obj.keyPoints.map((kp, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                  {obj.examinerTip && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>
                        <strong>Examiner Tip:</strong> {obj.examinerTip}
                      </span>
                    </div>
                  )}
                  <div className="mt-3">
                    <MasteryBar percent={pct} showPercent heightClass="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Worked Examples */}
        {tab === 'examples' && (
          <div className="space-y-4">
            {visibleExamples.length > 0 ? (
              visibleExamples.map((ex) => <WorkedExampleCard key={ex.id} example={ex} />)
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Modular Topic Scaffold Ready
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add worked examples directly in{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
                    src/data/topics/{topic.id === 'forces-energy' ? 'forcesAndEnergy' : topic.id === 'thermal-physics' ? 'thermalPhysics' : topic.id === 'nuclear-physics' ? 'nuclearPhysics' : 'spacePhysics'}.ts
                  </code>{' '}
                  and they will appear here automatically.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Formulas */}
        {tab === 'formulas' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {visibleFormulas.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{f.name}</h4>
                  <TierBadge tier={f.tier} compact />
                </div>
                <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-center font-mono text-lg font-bold text-brand-700 dark:bg-slate-950/70 dark:text-brand-300">
                  {f.equation}
                </div>
                {f.unitNote && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{f.unitNote}</p>}
                <button
                  onClick={() => setActiveView('formulas')}
                  className="mt-3 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  Open interactive solver →
                </button>
              </div>
            ))}
            {visibleFormulas.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-700">
                No formulas added yet for this scaffold unit. Visit the Formulas view to solve across populated topics.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
