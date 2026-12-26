import React, { useMemo, useRef, useState } from 'react';
import { Download, FileJson, FileText, Printer, RotateCcw, Upload } from 'lucide-react';
import { TOPICS, TOPIC_MAP } from '../../data/topics';
import type { TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { generateRevisionMarkdown, type RevisionSheetSections } from '../../utils/markdownExport';
import { downloadTextFile } from '../../utils/storage';
import { TierBadge } from '../common/TierBadge';

export const RevisionSheetView: React.FC = () => {
  const { state, matchesTier, importStateJSON, resetDemoData } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedTopics, setSelectedTopics] = useState<TopicId[]>([
    'motion',
    'waves',
    'electricity-magnetism',
  ]);
  const [sections, setSections] = useState<RevisionSheetSections>({
    objectives: true,
    formulas: true,
    examples: true,
    traps: true,
    mistakes: true,
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const toggleTopic = (id: TopicId) => {
    setSelectedTopics((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const activeTopics = useMemo(
    () => TOPICS.filter((t) => selectedTopics.includes(t.id)),
    [selectedTopics]
  );

  const handleExportMarkdown = () => {
    const md = generateRevisionMarkdown(activeTopics, state.tierFilter, sections, state.mistakes);
    downloadTextFile('igcse-0625-revision-sheet.md', md, 'text/markdown;charset=utf-8');
    setStatusMsg('Exported Markdown revision sheet.');
  };

  const handleExportBackup = () => {
    downloadTextFile(
      `igcse-0625-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
    setStatusMsg('Saved full JSON progress backup.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importStateJSON(String(reader.result ?? ''));
      setStatusMsg(res.ok ? 'Backup restored successfully!' : res.error ?? 'Import failed.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Builder Controls (hidden when printing) */}
      <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Build Printable Revision Sheet
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select topics and sections below, then print directly to A4 PDF or export Markdown.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <FileText className="h-3.5 w-3.5" />
              Export .md
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2 dark:border-slate-800">
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Include Topics
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => {
                const active = selectedTopics.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleTopic(t.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {t.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Include Sections
            </div>
            <div className="flex flex-wrap gap-2">
              {([
                { key: 'objectives', label: 'Objectives' },
                { key: 'formulas', label: 'Formulas' },
                { key: 'examples', label: 'Worked Examples' },
                { key: 'traps', label: 'Examiner Traps' },
                { key: 'mistakes', label: 'Mistake Log' },
              ] as { key: keyof RevisionSheetSections; label: string }[]).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={sections[item.key]}
                    onChange={(e) =>
                      setSections((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 rounded accent-brand-600"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Local Storage Backup & Reset Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <FileJson className="h-3.5 w-3.5" />
              Backup JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <Upload className="h-3.5 w-3.5" />
              Restore JSON
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            <button
              onClick={() => {
                if (window.confirm('Reset all local progress back to default sample data?')) {
                  resetDemoData();
                  setStatusMsg('Demo data restored.');
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
          </div>
          {statusMsg && (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <Download className="h-3.5 w-3.5" />
              {statusMsg}
            </span>
          )}
        </div>
      </div>

      {/* A4 Printable Preview */}
      <article className="print-sheet mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <header className="border-b-2 border-slate-900 pb-4 dark:border-slate-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                Cambridge IGCSE Physics (0625)
              </div>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Exam Revision Sheet
              </h1>
            </div>
            <div className="text-right font-mono text-xs text-slate-500">
              <div>Tier: {state.tierFilter.toUpperCase()}</div>
              <div>{new Date().toISOString().slice(0, 10)}</div>
            </div>
          </div>
        </header>

        <div className="mt-6 space-y-8">
          {activeTopics.map((topic) => {
            const objs = topic.objectives.filter((o) => matchesTier(o.tier));
            const forms = topic.formulas.filter((f) => matchesTier(f.tier));
            const exs = topic.workedExamples.filter((e) => matchesTier(e.tier));

            return (
              <section key={topic.id} className="space-y-4">
                <h2 className="border-b border-slate-200 pb-1.5 text-lg font-extrabold text-slate-900 dark:border-slate-700 dark:text-white">
                  {topic.syllabusNumber} · {topic.name}
                </h2>

                {sections.objectives && objs.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Syllabus Objectives Checklist
                    </h3>
                    <div className="space-y-2">
                      {objs.map((o) => (
                        <div key={o.id} className="print-break-inside-avoid flex items-start gap-2 text-xs">
                          <span className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded border border-slate-400" />
                          <div className="flex-1">
                            <span className="font-mono font-bold text-slate-900 dark:text-white">[{o.code}]</span>{' '}
                            <strong className="text-slate-900 dark:text-white">{o.title}</strong>{' '}
                            <span className="no-print"><TierBadge tier={o.tier} compact /></span>
                            <div className="text-slate-600 dark:text-slate-400">{o.summary}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sections.formulas && forms.length > 0 && (
                  <div className="print-break-inside-avoid">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Key Equations
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {forms.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950/50"
                        >
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{f.name}</span>
                          <span className="font-mono font-bold text-brand-700 dark:text-brand-300">{f.equation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sections.examples && exs.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Worked Example Snapshots
                    </h3>
                    {exs.map((ex) => (
                      <div
                        key={ex.id}
                        className="print-break-inside-avoid rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-700"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          {ex.title} ({ex.paperStyle}, {ex.totalMarks}m)
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">{ex.prompt}</p>
                        <div className="mt-2 space-y-0.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                          {ex.steps.map((s, idx) => (
                            <div key={idx}>
                              {idx + 1}. {s.work} <span className="text-violet-600 dark:text-violet-400">{s.marks}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                          Answer: {ex.finalAnswer}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {sections.traps && exs.length > 0 && (
                  <div className="print-break-inside-avoid rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs dark:border-amber-500/30 dark:bg-amber-500/10">
                    <div className="font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Common Examiner Traps
                    </div>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-amber-900 dark:text-amber-200">
                      {exs.map((ex) => (
                        <li key={ex.id}>
                          <strong>{ex.title}:</strong> {ex.examinerTrap}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}

          {sections.mistakes && state.mistakes.length > 0 && (
            <section className="print-break-inside-avoid space-y-2 border-t-2 border-slate-200 pt-5 dark:border-slate-700">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Personal Mistake Notebook Reminders
              </h2>
              <div className="space-y-2">
                {state.mistakes.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-rose-200/80 bg-rose-50/50 p-3 text-xs dark:border-rose-500/30 dark:bg-rose-500/10"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">
                      [{TOPIC_MAP[m.topicId]?.shortName ?? m.topicId} · {m.cause}] {m.prompt}
                    </div>
                    <div className="mt-1 text-slate-700 dark:text-slate-300">
                      <strong>Rule:</strong> {m.lesson}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
};
