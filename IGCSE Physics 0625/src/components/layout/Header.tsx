import React from 'react';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import type { AppView, TierFilter } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';

const VIEW_TITLES: Record<AppView, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your IGCSE 0625 readiness at a glance' },
  topics: { title: 'Topic Hub', subtitle: 'Objectives, formulas, worked examples & examiner traps' },
  formulas: { title: 'Formula Sheet & Solvers', subtitle: 'Variable solvers, sig-fig checks & SI converters' },
  quiz: { title: 'Timed Exam Quiz', subtitle: 'Paper 2 MCQ & Paper 4 structured self-grading' },
  tracker: { title: 'Past-Paper Tracker', subtitle: 'Monitor trends, grade boundaries & weak areas' },
  flashcards: { title: 'Spaced-Repetition Deck', subtitle: 'SM-2 active recall cards for exam memory' },
  mistakes: { title: 'Mistake Notebook', subtitle: 'Review missed questions & eliminate repeat errors' },
  labs: { title: 'Interactive Physics Labs', subtitle: 'Kinematics graphs, circuits & ray optics' },
  revision: { title: 'Printable Revision Sheet', subtitle: 'Export PDF/A4 summaries or JSON backups' },
};

export const Header: React.FC = () => {
  const {
    activeView,
    state,
    setTierFilter,
    toggleTheme,
    setCommandOpen,
    setMobileNavOpen,
  } = useApp();

  const meta = VIEW_TITLES[activeView];
  const tiers: { id: TierFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'core', label: 'Core' },
    { id: 'extended', label: 'Ext' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090e1a]/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Core/Extended Toggle */}
          <div
            className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            role="group"
            aria-label="Syllabus tier filter"
          >
            {tiers.map((t) => {
              const active = state.tierFilter === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTierFilter(t.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    active
                      ? t.id === 'extended'
                        ? 'bg-violet-600 text-white shadow-sm'
                        : t.id === 'core'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Cmd+K Search Trigger */}
          <button
            onClick={() => setCommandOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-800 sm:px-3 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200"
            aria-label="Search syllabus"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search...</span>
            <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 md:inline dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Dark/Light Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle color theme"
          >
            {state.theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
