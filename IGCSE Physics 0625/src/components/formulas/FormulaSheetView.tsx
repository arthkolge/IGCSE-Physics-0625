import React, { useMemo, useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2, Search } from 'lucide-react';
import { ALL_FORMULAS, TOPICS, TOPIC_MAP } from '../../data/topics';
import { UNIT_CATEGORIES, convertUnitValue } from '../../data/units';
import type { Formula, TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { TierBadge } from '../common/TierBadge';
import { UnitConverter } from './UnitConverter';
import { checkStudentAnswer, formatSigFigs } from '../../utils/physics';

const FormulaSolverPanel: React.FC<{ formula: Formula }> = ({ formula }) => {
  const [target, setTarget] = useState(formula.variables[0].symbol);
  const [inputs, setInputs] = useState<Record<string, { val: string; unit: string }>>(() => {
    const map: Record<string, { val: string; unit: string }> = {};
    for (const v of formula.variables) {
      map[v.symbol] = {
        val: String(v.defaultValue),
        unit: UNIT_CATEGORIES[v.unitCategory].units[0].id,
      };
    }
    return map;
  });
  const [studentAnswer, setStudentAnswer] = useState('');
  const [expectedSf, setExpectedSf] = useState<2 | 3>(3);

  const solvedSI = useMemo(() => {
    if (!formula.solver) return null;
    const siValues: Record<string, number> = {};
    for (const v of formula.variables) {
      if (v.symbol === target) continue;
      const entry = inputs[v.symbol];
      const num = Number(entry?.val ?? 0);
      if (!Number.isFinite(num)) return null;
      const cat = UNIT_CATEGORIES[v.unitCategory];
      const unitId = entry?.unit ?? cat.units[0].id;
      siValues[v.symbol] = convertUnitValue(v.unitCategory, num, unitId, cat.units[0].id);
    }
    return formula.solver.solve(target, siValues);
  }, [formula, inputs, target]);

  const targetVar = formula.variables.find((v) => v.symbol === target) ?? formula.variables[0];
  const targetUnit = inputs[target]?.unit ?? UNIT_CATEGORIES[targetVar.unitCategory].units[0].id;
  const targetCat = UNIT_CATEGORIES[targetVar.unitCategory];

  const solvedDisplayValue = useMemo(() => {
    if (solvedSI === null || !Number.isFinite(solvedSI)) return null;
    return convertUnitValue(targetVar.unitCategory, solvedSI, targetCat.units[0].id, targetUnit);
  }, [solvedSI, targetVar.unitCategory, targetCat.units, targetUnit]);

  const sfCheck = useMemo(() => {
    if (!studentAnswer.trim() || solvedDisplayValue === null) return null;
    return checkStudentAnswer(studentAnswer, solvedDisplayValue, expectedSf);
  }, [studentAnswer, solvedDisplayValue, expectedSf]);

  const rearrangedEq = formula.solver?.rearranged[target] ?? formula.equation;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TierBadge tier={formula.tier} compact />
            <span className="text-xs font-medium text-slate-400">
              {TOPIC_MAP[formula.topicId].shortName}
            </span>
          </div>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{formula.name}</h3>
        </div>
        <div className="rounded-xl bg-slate-100 px-4 py-2 font-mono text-lg font-bold text-brand-700 dark:bg-slate-950 dark:text-brand-300">
          {formula.equation}
        </div>
      </div>

      {/* Choose unknown variable */}
      <div className="mt-4">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          1. Solve for variable
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {formula.variables.map((v) => {
            const active = target === v.symbol;
            return (
              <button
                key={v.symbol}
                onClick={() => {
                  setTarget(v.symbol);
                  setStudentAnswer('');
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <span className="font-mono font-bold">{v.symbol}</span> · {v.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-brand-200/80 bg-brand-50/60 px-4 py-2.5 text-xs dark:border-brand-500/30 dark:bg-brand-500/10">
        <span className="font-semibold text-brand-700 dark:text-brand-300">Rearranged equation: </span>
        <span className="font-mono font-bold text-slate-900 dark:text-white">{rearrangedEq}</span>
      </div>

      {/* Known inputs */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {formula.variables
          .filter((v) => v.symbol !== target)
          .map((v) => {
            const cat = UNIT_CATEGORIES[v.unitCategory];
            return (
              <div key={v.symbol}>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="font-mono text-brand-600 dark:text-brand-400">{v.symbol}</span> ({v.name})
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={inputs[v.symbol]?.val ?? ''}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        [v.symbol]: { ...prev[v.symbol], val: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {cat.units.length > 1 ? (
                    <select
                      value={inputs[v.symbol]?.unit ?? cat.units[0].id}
                      onChange={(e) =>
                        setInputs((prev) => ({
                          ...prev,
                          [v.symbol]: { ...prev[v.symbol], unit: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {cat.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="flex items-center rounded-xl border border-slate-200 bg-slate-100 px-2.5 font-mono text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      {v.unit}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
      </div>

      {/* Solved Result */}
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Computed Result ({targetVar.name})
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                {solvedDisplayValue !== null ? formatSigFigs(solvedDisplayValue, expectedSf) : 'Invalid input'}
              </span>
              {targetCat.units.length > 1 ? (
                <select
                  value={targetUnit}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      [target]: { ...prev[target], unit: e.target.value },
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  {targetCat.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="font-mono text-sm font-semibold text-slate-500">{targetVar.unit}</span>
              )}
            </div>
            {solvedDisplayValue !== null && (
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                Full precision: {solvedDisplayValue.toPrecision(6)} {targetUnit === 'unit' ? '' : targetUnit}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 text-xs dark:border-slate-700 dark:bg-slate-900">
            {([2, 3] as const).map((n) => (
              <button
                key={n}
                onClick={() => setExpectedSf(n)}
                className={`rounded-md px-2.5 py-1 font-mono font-semibold ${
                  expectedSf === n
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                {n} s.f.
              </button>
            ))}
          </div>
        </div>

        {/* Significant-Figure Check */}
        <div className="mt-4 border-t border-slate-200 pt-3.5 dark:border-slate-800">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Test Yourself · Significant-Figure Check
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              placeholder={`Enter your answer for ${target} (e.g. ${
                solvedDisplayValue !== null ? formatSigFigs(solvedDisplayValue, expectedSf) : '12.5'
              })`}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          {sfCheck && (
            <div
              className={`mt-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                sfCheck.status === 'correct'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : sfCheck.status === 'incorrect'
                  ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
              }`}
            >
              {sfCheck.status === 'correct' ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{sfCheck.feedback}</span>
            </div>
          )}
        </div>
      </div>

      {formula.examNote && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          <strong className="text-slate-700 dark:text-slate-200">Exam note:</strong> {formula.examNote}
        </p>
      )}
    </div>
  );
};

export const FormulaSheetView: React.FC = () => {
  const { matchesTier } = useApp();
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(ALL_FORMULAS[0]?.id ?? '');

  const formulas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_FORMULAS.filter((f) => {
      if (!matchesTier(f.tier)) return false;
      if (topicFilter !== 'all' && f.topicId !== topicFilter) return false;
      if (!q) return true;
      return `${f.name} ${f.equation} ${f.variables.map((v) => v.name).join(' ')}`.toLowerCase().includes(q);
    });
  }, [matchesTier, topicFilter, search]);

  const activeFormula = formulas.find((f) => f.id === selectedId) ?? formulas[0];

  return (
    <div className="animate-fade-in space-y-6">
      <UnitConverter />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search formula name, symbol, or variable..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Topics ({ALL_FORMULAS.length})</option>
          {TOPICS.filter((t) => t.formulas.length > 0).map((t) => (
            <option key={t.id} value={t.id}>
              {t.shortName} ({t.formulas.length})
            </option>
          ))}
        </select>
      </div>

      {/* Master-Detail Solver Layout */}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="space-y-2 lg:max-h-[650px] lg:overflow-y-auto lg:pr-1">
          {formulas.map((f) => {
            const active = activeFormula?.id === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-brand-500 bg-brand-50/70 shadow-sm dark:border-brand-500/60 dark:bg-brand-500/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold text-slate-900 dark:text-white">{f.name}</span>
                  <TierBadge tier={f.tier} compact />
                </div>
                <div className="mt-1.5 font-mono text-sm font-bold text-brand-700 dark:text-brand-300">
                  {f.equation}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {TOPIC_MAP[f.topicId].shortName}
                </div>
              </button>
            );
          })}
          {formulas.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700">
              No formulas match your filter.
            </div>
          )}
        </div>

        <div>
          {activeFormula ? (
            <FormulaSolverPanel key={activeFormula.id} formula={activeFormula} />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 text-slate-500 dark:border-slate-700 dark:bg-slate-900/40">
              <Calculator className="mb-2 h-8 w-8 opacity-40" />
              <p className="text-sm font-semibold">Select a formula to launch the interactive solver</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
