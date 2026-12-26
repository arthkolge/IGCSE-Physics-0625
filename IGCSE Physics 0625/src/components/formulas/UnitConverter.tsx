import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { CONVERTER_CATEGORY_LIST, UNIT_CATEGORIES, convertUnitValue } from '../../data/units';
import type { UnitCategoryId } from '../../types/syllabus';
import { formatSigFigs } from '../../utils/physics';

export const UnitConverter: React.FC = () => {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>('speed');
  const category = UNIT_CATEGORIES[categoryId];

  const [fromUnit, setFromUnit] = useState(category.units[0].id);
  const [toUnit, setToUnit] = useState(category.units[1]?.id ?? category.units[0].id);
  const [rawValue, setRawValue] = useState('72');

  const handleCategoryChange = (next: UnitCategoryId) => {
    setCategoryId(next);
    const cat = UNIT_CATEGORIES[next];
    setFromUnit(cat.units[0].id);
    setToUnit(cat.units[1]?.id ?? cat.units[0].id);
  };

  const converted = useMemo(() => {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) return null;
    return convertUnitValue(categoryId, num, fromUnit, toUnit);
  }, [categoryId, rawValue, fromUnit, toUnit]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">SI Unit Converter</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Quickly convert non-SI exam values (km/h, mA, MHz, kW, °C) before substituting.
          </p>
        </div>
        <select
          value={categoryId}
          onChange={(e) => handleCategoryChange(e.target.value as UnitCategoryId)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {CONVERTER_CATEGORY_LIST.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name} (SI: {cat.siUnit})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex gap-2">
          <input
            type="number"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            placeholder="Value"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={swap}
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          title="Swap units"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <div className="flex gap-2">
          <div className="flex w-full items-center rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 font-mono text-sm font-bold text-brand-800 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200">
            {converted !== null ? formatSigFigs(converted, 4) : '—'}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick exam presets */}
      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
        <span className="text-slate-400">Exam shortcuts:</span>
        {[
          { label: '72 km/h → m/s', cat: 'speed' as const, val: '72', from: 'km/h', to: 'm/s' },
          { label: '250 mA → A', cat: 'current' as const, val: '250', from: 'mA', to: 'A' },
          { label: '96 MHz → Hz', cat: 'frequency' as const, val: '96', from: 'MHz', to: 'Hz' },
          { label: '2.3 kW → W', cat: 'power' as const, val: '2.3', from: 'kW', to: 'W' },
          { label: '25 °C → K', cat: 'temperature' as const, val: '25', from: 'C', to: 'K' },
        ].map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setCategoryId(p.cat);
              setRawValue(p.val);
              setFromUnit(p.from);
              setToUnit(p.to);
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};
