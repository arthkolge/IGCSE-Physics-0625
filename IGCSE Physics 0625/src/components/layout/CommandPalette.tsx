import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Layers,
  Moon,
  Printer,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ALL_FORMULAS, ALL_WORKED_EXAMPLES, TOPICS } from '../../data/topics';
import { useApp } from '../../context/AppContext';

interface CommandItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  keywords: string;
  icon: React.ElementType;
  action: () => void;
}

export const CommandPalette: React.FC = () => {
  const {
    commandOpen,
    setCommandOpen,
    openTopic,
    openLab,
    setActiveView,
    toggleTheme,
    setTierFilter,
    state,
    allFlashcards,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  const allItems = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: 'lab-kin',
        category: 'Interactive Labs',
        title: 'Kinematics Graph Builder (d–t & v–t)',
        subtitle: 'Drag points, animated car track, area & gradient',
        keywords: 'motion kinematics graph velocity distance acceleration lab',
        icon: FlaskConical,
        action: () => openLab('kinematics'),
      },
      {
        id: 'lab-cir',
        category: 'Interactive Labs',
        title: 'Circuit Simulator (Ohm’s Law)',
        subtitle: 'Series/parallel resistors, ammeter & voltmeter placement',
        keywords: 'electricity circuit resistor series parallel ohms ammeter voltmeter lab',
        icon: FlaskConical,
        action: () => openLab('circuits'),
      },
      {
        id: 'lab-opt',
        category: 'Interactive Labs',
        title: 'Ray-Optics Lens & Mirror Explorer',
        subtitle: 'Converging/diverging lenses & concave/convex mirrors',
        keywords: 'light optics lens mirror ray diagram focal length image lab',
        icon: FlaskConical,
        action: () => openLab('optics'),
      },
    ];

    for (const t of TOPICS) {
      list.push({
        id: `topic-${t.id}`,
        category: 'Topics',
        title: `${t.syllabusNumber} ${t.name}`,
        subtitle: t.description,
        keywords: `${t.name} ${t.syllabusNumber} ${t.description}`,
        icon: BookOpen,
        action: () => openTopic(t.id),
      });
      for (const obj of t.objectives) {
        list.push({
          id: `obj-${obj.id}`,
          category: 'Syllabus Objectives',
          title: `[${obj.code}] ${obj.title}`,
          subtitle: `${t.shortName} · ${obj.tier.toUpperCase()}`,
          keywords: `${obj.code} ${obj.title} ${obj.summary} ${t.name}`,
          icon: BookOpen,
          action: () => openTopic(t.id),
        });
      }
    }

    for (const f of ALL_FORMULAS) {
      list.push({
        id: `form-${f.id}`,
        category: 'Formulas',
        title: `${f.name} — ${f.equation}`,
        subtitle: f.unitNote ?? f.topicId,
        keywords: `${f.name} ${f.equation} ${f.variables.map((v) => v.name).join(' ')}`,
        icon: Calculator,
        action: () => setActiveView('formulas'),
      });
    }

    for (const ex of ALL_WORKED_EXAMPLES) {
      list.push({
        id: `ex-${ex.id}`,
        category: 'Worked Examples',
        title: ex.title,
        subtitle: `${ex.paperStyle} · ${ex.totalMarks} marks · ${ex.objectiveCode}`,
        keywords: `${ex.title} ${ex.prompt} ${ex.examinerTrap}`,
        icon: Sparkles,
        action: () => openTopic(ex.topicId),
      });
    }

    for (const fc of allFlashcards.slice(0, 15)) {
      list.push({
        id: `fc-${fc.id}`,
        category: 'Flashcards',
        title: fc.front,
        subtitle: fc.back.slice(0, 80),
        keywords: `${fc.front} ${fc.back}`,
        icon: Layers,
        action: () => setActiveView('flashcards'),
      });
    }

    list.push(
      {
        id: 'act-theme',
        category: 'Quick Actions',
        title: state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle display theme',
        keywords: 'theme dark light mode color',
        icon: state.theme === 'dark' ? Sun : Moon,
        action: () => toggleTheme(),
      },
      {
        id: 'act-core',
        category: 'Quick Actions',
        title: 'Filter: Core Syllabus Only',
        subtitle: 'Hide Extended-only objectives & questions',
        keywords: 'tier core extended filter',
        icon: Sparkles,
        action: () => setTierFilter('core'),
      },
      {
        id: 'act-ext',
        category: 'Quick Actions',
        title: 'Filter: Extended (All Topics)',
        subtitle: 'Show full Core + Extended syllabus',
        keywords: 'tier extended all filter',
        icon: Sparkles,
        action: () => setTierFilter('extended'),
      },
      {
        id: 'act-print',
        category: 'Quick Actions',
        title: 'Open Printable Revision Sheet',
        subtitle: 'Export A4 PDF or Markdown study notes',
        keywords: 'print export pdf markdown revision sheet',
        icon: Printer,
        action: () => setActiveView('revision'),
      }
    );

    return list;
  }, [allFlashcards, openLab, openTopic, setActiveView, setTierFilter, state.theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const terms = q.split(/\s+/);
    return allItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.category} ${item.keywords}`.toLowerCase();
        return terms.every((term) => hay.includes(term));
      })
      .slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  const runSelected = (item: CommandItem) => {
    item.action();
    setCommandOpen(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => Math.min(filtered.length - 1, prev + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => Math.max(0, prev - 1));
              } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                runSelected(filtered[selectedIndex]);
              }
            }}
            placeholder="Search topics, objectives (e.g. 3.2.2), formulas, labs..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
          />
          <button
            onClick={() => setCommandOpen(false)}
            className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matches found for “{query}”. Try searching “lens”, “Ohm”, “1.2.3”, or “lab”.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => runSelected(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-brand-50 text-brand-900 dark:bg-brand-500/15 dark:text-brand-200'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{item.title}</div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</div>
                  </div>
                  <span className="hidden shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 sm:inline dark:bg-slate-800 dark:text-slate-400">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
