import React from 'react';
import {
  Atom,
  BookOpen,
  Calculator,
  ClipboardList,
  AlertTriangle,
  FileText,
  FlaskConical,
  Layers,
  LayoutDashboard,
  Printer,
  X,
} from 'lucide-react';
import type { AppView } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';

interface NavItem {
  id: AppView;
  label: string;
  icon: React.ElementType;
  group: 'Study' | 'Practice' | 'Tools';
  badge?: number;
  badgeColor?: string;
}

export const Sidebar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    mobileNavOpen,
    setMobileNavOpen,
    dueFlashcardsCount,
    openMistakesCount,
    overallMasteryPercent,
  } = useApp();

  const items: NavItem[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, group: 'Study' },
    { id: 'topics', label: 'Topic Hub', icon: BookOpen, group: 'Study' },
    { id: 'formulas', label: 'Formulas & Units', icon: Calculator, group: 'Study' },
    { id: 'quiz', label: 'Timed Quiz', icon: ClipboardList, group: 'Practice' },
    {
      id: 'flashcards',
      label: 'Flashcards',
      icon: Layers,
      group: 'Practice',
      badge: dueFlashcardsCount > 0 ? dueFlashcardsCount : undefined,
      badgeColor: 'bg-brand-600 text-white',
    },
    { id: 'tracker', label: 'Past Papers', icon: FileText, group: 'Practice' },
    {
      id: 'mistakes',
      label: 'Mistake Log',
      icon: AlertTriangle,
      group: 'Practice',
      badge: openMistakesCount > 0 ? openMistakesCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    { id: 'labs', label: 'Interactive Labs', icon: FlaskConical, group: 'Tools' },
    { id: 'revision', label: 'Revision Sheet', icon: Printer, group: 'Tools' },
  ];

  const groups: ('Study' | 'Practice' | 'Tools')[] = ['Study', 'Practice', 'Tools'];

  const handleSelect = (view: AppView) => {
    setActiveView(view);
    setMobileNavOpen(false);
  };

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-5">
        <button
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm">
            <Atom className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              Physics 0625
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              IGCSE Studio
            </div>
          </div>
        </button>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {groups.map((group) => (
          <div key={group}>
            <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              {group}
            </div>
            <div className="space-y-0.5">
              {items
                .filter((i) => i.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm font-medium transition-all ${
                        active
                          ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            active
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                          }`}
                        />
                        {item.label}
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            active ? 'bg-white/20 text-white' : item.badgeColor
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Syllabus Progress Card */}
      <div className="m-3 rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span>Syllabus Mastery</span>
          <span className="font-mono text-brand-600 dark:text-brand-400">{overallMasteryPercent}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${overallMasteryPercent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          Auto-saved locally in browser storage.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden w-60 shrink-0 border-r border-slate-200/80 bg-white lg:block dark:border-slate-800/80 dark:bg-[#0d1424]">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 bg-white shadow-2xl dark:bg-[#0d1424]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
