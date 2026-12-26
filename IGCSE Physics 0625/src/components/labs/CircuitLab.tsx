import React, { useMemo, useState } from 'react';
import { AlertTriangle, Power, Zap } from 'lucide-react';
import { formatNumber } from '../../utils/physics';

type Topology = 'series' | 'parallel' | 'mixed';
type MeterMode = 'correct' | 'ammeter-parallel-mistake' | 'voltmeter-series-mistake';

export const CircuitLab: React.FC = () => {
  const [topology, setTopology] = useState<Topology>('series');
  const [emf, setEmf] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [r3, setR3] = useState(12);
  const [switchClosed, setSwitchClosed] = useState(true);
  const [showElectrons, setShowElectrons] = useState(false);
  const [meterTarget, setMeterTarget] = useState<'R1' | 'R2' | 'R3'>('R1');
  const [meterMode, setMeterMode] = useState<MeterMode>('correct');

  const physics = useMemo(() => {
    let rTotal = 0;
    let iTotal = 0;
    let i1 = 0, i2 = 0, i3 = 0;
    let v1 = 0, v2 = 0, v3 = 0;

    if (topology === 'series') {
      rTotal = r1 + r2;
      iTotal = switchClosed && meterMode !== 'voltmeter-series-mistake' ? emf / rTotal : 0;
      i1 = iTotal;
      i2 = iTotal;
      v1 = i1 * r1;
      v2 = i2 * r2;
    } else if (topology === 'parallel') {
      rTotal = (r1 * r2) / (r1 + r2);
      iTotal = switchClosed && meterMode !== 'voltmeter-series-mistake' ? emf / rTotal : 0;
      v1 = switchClosed ? emf : 0;
      v2 = switchClosed ? emf : 0;
      i1 = switchClosed && meterMode !== 'voltmeter-series-mistake' ? emf / r1 : 0;
      i2 = switchClosed && meterMode !== 'voltmeter-series-mistake' ? emf / r2 : 0;
    } else {
      // Mixed: R1 in series with (R2 || R3)
      const rp = (r2 * r3) / (r2 + r3);
      rTotal = r1 + rp;
      iTotal = switchClosed && meterMode !== 'voltmeter-series-mistake' ? emf / rTotal : 0;
      i1 = iTotal;
      v1 = i1 * r1;
      const vp = iTotal * rp;
      v2 = vp;
      v3 = vp;
      i2 = vp / r2;
      i3 = vp / r3;
    }

    const powerTotal = emf * iTotal;
    return { rTotal, iTotal, i1, i2, i3, v1, v2, v3, powerTotal };
  }, [topology, emf, r1, r2, r3, switchClosed, meterMode]);

  const animDuration = physics.iTotal > 0.01 ? `${Math.max(0.35, Math.min(3.5, 2.2 / physics.iTotal))}s` : '0s';
  const flowClass = physics.iTotal > 0.01 ? 'animate-current-flow' : '';
  const reverseStyle = showElectrons ? { animationDirection: 'reverse' as const } : undefined;

  const voltReading =
    meterTarget === 'R1' ? physics.v1 : meterTarget === 'R2' ? physics.v2 : physics.v3;
  const ampReading =
    meterTarget === 'R1' ? physics.i1 : meterTarget === 'R2' ? physics.i2 : physics.i3;

  // V-I characteristic points (ohmic resistor vs filament lamp curve)
  const viW = 240;
  const viH = 140;
  const viPad = 24;
  const maxI = Math.max(2, emf / Math.max(1, r1));
  const ohmicPath = `M ${viPad},${viH - viPad} L ${viW - 14},${viH - viPad - ((viH - viPad - 12) * Math.min(1, (emf / r1) / maxI))}`;
  const lampPts = Array.from({ length: 12 }, (_, idx) => {
    const frac = idx / 11;
    const x = viPad + frac * (viW - viPad - 14);
    const y = viH - viPad - Math.pow(frac, 0.55) * (viH - viPad - 18) * 0.88;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'series', label: 'Series (R₁ + R₂)' },
            { id: 'parallel', label: 'Parallel (R₁ || R₂)' },
            { id: 'mixed', label: 'Mixed (R₁ + R₂||R₃)' },
          ] as { id: Topology; label: string }[]).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTopology(t.id);
                if (t.id !== 'mixed' && meterTarget === 'R3') setMeterTarget('R1');
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                topology === t.id
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowElectrons((e) => !e)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {showElectrons ? 'Showing e⁻ (− → +)' : 'Showing Conventional (+ → −)'}
          </button>
          <button
            onClick={() => setSwitchClosed((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              switchClosed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            Switch {switchClosed ? 'CLOSED' : 'OPEN'}
          </button>
        </div>
      </div>

      {/* Warning banner for misplaced meters */}
      {meterMode !== 'correct' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            {meterMode === 'ammeter-parallel-mistake' ? (
              <>
                <strong>Short-Circuit Warning!</strong> An ammeter has very low resistance (~0 Ω). Placing it in parallel
                bypasses the resistor and draws dangerously high current, blowing the fuse or damaging the cell!
              </>
            ) : (
              <>
                <strong>Open-Circuit Effect!</strong> A voltmeter has very high resistance (~MΩ). Placing it in series
                blocks almost all current (I ≈ 0 A), so components do not operate properly.
              </>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        {/* Interactive Circuit Diagram */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Live Schematic &amp; Probe Placement
            </span>
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-400">Probe:</span>
              {(['R1', 'R2', ...(topology === 'mixed' ? ['R3'] : [])] as ('R1' | 'R2' | 'R3')[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setMeterTarget(t)}
                  className={`rounded-md border px-2 py-0.5 font-mono font-bold ${
                    meterTarget === t
                      ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'border-slate-200 text-slate-500 dark:border-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox="0 0 560 280" className="w-full select-none">
            {/* Battery on left */}
            <g>
              <line x1="70" y1="60" x2="70" y2="122" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3" />
              <line x1="70" y1="158" x2="70" y2="220" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3" />
              {/* Long + plate */}
              <line x1="50" y1="122" x2="90" y2="122" className="stroke-slate-900 dark:stroke-white" strokeWidth="3.5" />
              {/* Short - plate */}
              <line x1="58" y1="138" x2="82" y2="138" className="stroke-slate-900 dark:stroke-white" strokeWidth="5.5" />
              <line x1="50" y1="146" x2="90" y2="146" className="stroke-slate-900 dark:stroke-white" strokeWidth="2.5" opacity="0.2" />
              <text x="44" y="114" className="fill-rose-500 font-mono text-xs font-bold">+</text>
              <text x="44" y="162" className="fill-blue-500 font-mono text-xs font-bold">−</text>
              <text x="36" y="140" textAnchor="end" className="fill-slate-800 font-mono text-xs font-bold dark:fill-slate-200">
                {emf} V
              </text>
            </g>

            {/* Animated current overlay helper */}
            {topology === 'series' && (
              <>
                <path
                  d="M 70 60 L 490 60 L 490 220 L 70 220"
                  fill="none"
                  className="stroke-slate-400 dark:stroke-slate-600"
                  strokeWidth="3"
                />
                {switchClosed && meterMode !== 'voltmeter-series-mistake' && (
                  <path
                    d="M 70 60 L 490 60 L 490 220 L 70 220"
                    fill="none"
                    stroke={showElectrons ? '#38bdf8' : '#f59e0b'}
                    strokeWidth="3"
                    strokeDasharray="6 10"
                    className={flowClass}
                    style={{ animationDuration: animDuration, ...reverseStyle }}
                  />
                )}
                {/* Ammeter in series */}
                <circle cx="150" cy="60" r="18" className="fill-white stroke-blue-600 dark:fill-slate-900 dark:stroke-blue-400" strokeWidth="2.5" />
                <text x="150" y="64" textAnchor="middle" className="fill-blue-700 font-mono text-xs font-extrabold dark:fill-blue-300">A</text>
                <text x="150" y="34" textAnchor="middle" className="fill-blue-600 font-mono text-[11px] font-bold dark:fill-blue-400">
                  {formatNumber(physics.iTotal, 2)} A
                </text>

                {/* R1 */}
                <rect x="235" y="45" width="76" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="273" y="64" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-white">
                  R₁ {r1}Ω
                </text>
                {/* R2 */}
                <rect x="370" y="45" width="76" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="408" y="64" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-white">
                  R₂ {r2}Ω
                </text>

                {/* Voltmeter in parallel across selected resistor */}
                {meterTarget === 'R1' ? (
                  <g>
                    <path d="M 218 60 L 218 118 L 328 118 L 328 60" fill="none" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="4 3" />
                    <circle cx="273" cy="118" r="17" className="fill-white stroke-emerald-600 dark:fill-slate-900" strokeWidth="2.5" />
                    <text x="273" y="122" textAnchor="middle" className="fill-emerald-700 font-mono text-xs font-bold dark:fill-emerald-300">V</text>
                    <text x="273" y="149" textAnchor="middle" className="fill-emerald-600 font-mono text-[11px] font-bold dark:fill-emerald-400">
                      {formatNumber(physics.v1, 2)} V
                    </text>
                  </g>
                ) : (
                  <g>
                    <path d="M 353 60 L 353 118 L 463 118 L 463 60" fill="none" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="4 3" />
                    <circle cx="408" cy="118" r="17" className="fill-white stroke-emerald-600 dark:fill-slate-900" strokeWidth="2.5" />
                    <text x="408" y="122" textAnchor="middle" className="fill-emerald-700 font-mono text-xs font-bold dark:fill-emerald-300">V</text>
                    <text x="408" y="149" textAnchor="middle" className="fill-emerald-600 font-mono text-[11px] font-bold dark:fill-emerald-400">
                      {formatNumber(physics.v2, 2)} V
                    </text>
                  </g>
                )}
              </>
            )}

            {topology === 'parallel' && (
              <>
                <path d="M 70 60 L 460 60 L 460 220 L 70 220" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
                <line x1="200" y1="140" x2="460" y2="140" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
                <line x1="200" y1="60" x2="200" y2="140" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
                {switchClosed && meterMode !== 'voltmeter-series-mistake' && (
                  <>
                    <path
                      d="M 70 60 L 460 60 L 460 220 L 70 220"
                      fill="none"
                      stroke={showElectrons ? '#38bdf8' : '#f59e0b'}
                      strokeWidth="3"
                      strokeDasharray="6 10"
                      className={flowClass}
                      style={{ animationDuration: animDuration, ...reverseStyle }}
                    />
                    <path
                      d="M 200 60 L 200 140 L 460 140"
                      fill="none"
                      stroke={showElectrons ? '#38bdf8' : '#f59e0b'}
                      strokeWidth="3"
                      strokeDasharray="6 10"
                      className={flowClass}
                      style={{ animationDuration: animDuration, ...reverseStyle }}
                    />
                  </>
                )}
                {/* Main Ammeter */}
                <circle cx="135" cy="60" r="17" className="fill-white stroke-blue-600 dark:fill-slate-900" strokeWidth="2.5" />
                <text x="135" y="64" textAnchor="middle" className="fill-blue-700 font-mono text-xs font-bold dark:fill-blue-300">A</text>
                <text x="135" y="34" textAnchor="middle" className="fill-blue-600 font-mono text-[11px] font-bold">
                  {formatNumber(physics.iTotal, 2)} A
                </text>

                {/* R1 top */}
                <rect x="290" y="45" width="84" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="332" y="64" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-white">
                  R₁ {r1}Ω ({formatNumber(physics.i1, 2)}A)
                </text>
                {/* R2 mid */}
                <rect x="290" y="125" width="84" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="332" y="144" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-white">
                  R₂ {r2}Ω ({formatNumber(physics.i2, 2)}A)
                </text>
                {/* Voltmeter badge */}
                <circle cx="495" cy="140" r="17" className="fill-white stroke-emerald-600 dark:fill-slate-900" strokeWidth="2.5" />
                <text x="495" y="144" textAnchor="middle" className="fill-emerald-700 font-mono text-xs font-bold">V</text>
                <line x1="460" y1="60" x2="495" y2="60" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="495" y1="60" x2="495" y2="123" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="460" y1="220" x2="495" y2="220" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="495" y1="157" x2="495" y2="220" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="3 3" />
                <text x="495" y="175" textAnchor="middle" className="fill-emerald-600 font-mono text-[10px] font-bold">
                  {formatNumber(voltReading, 1)}V
                </text>
              </>
            )}

            {topology === 'mixed' && (
              <>
                <path d="M 70 60 L 490 60 L 490 220 L 70 220" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
                <path d="M 285 60 L 285 150 L 490 150" fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
                {switchClosed && meterMode !== 'voltmeter-series-mistake' && (
                  <>
                    <path
                      d="M 70 60 L 490 60 L 490 220 L 70 220"
                      fill="none"
                      stroke={showElectrons ? '#38bdf8' : '#f59e0b'}
                      strokeWidth="3"
                      strokeDasharray="6 10"
                      className={flowClass}
                      style={{ animationDuration: animDuration, ...reverseStyle }}
                    />
                    <path
                      d="M 285 60 L 285 150 L 490 150"
                      fill="none"
                      stroke={showElectrons ? '#38bdf8' : '#f59e0b'}
                      strokeWidth="3"
                      strokeDasharray="6 10"
                      className={flowClass}
                      style={{ animationDuration: animDuration, ...reverseStyle }}
                    />
                  </>
                )}
                {/* Ammeter */}
                <circle cx="122" cy="60" r="16" className="fill-white stroke-blue-600 dark:fill-slate-900" strokeWidth="2.5" />
                <text x="122" y="64" textAnchor="middle" className="fill-blue-700 font-mono text-xs font-bold">A</text>
                <text x="122" y="34" textAnchor="middle" className="fill-blue-600 font-mono text-[10px] font-bold">
                  {formatNumber(physics.iTotal, 2)} A
                </text>
                {/* R1 */}
                <rect x="175" y="45" width="76" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="213" y="64" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-white">
                  R₁ {r1}Ω
                </text>
                {/* R2 */}
                <rect x="340" y="45" width="90" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="385" y="64" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-white">
                  R₂ {r2}Ω ({formatNumber(physics.i2, 2)}A)
                </text>
                {/* R3 */}
                <rect x="340" y="135" width="90" height="30" rx="5" className="fill-amber-50 stroke-amber-500 dark:fill-slate-800" strokeWidth="2.5" />
                <text x="385" y="154" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-white">
                  R₃ {r3}Ω ({formatNumber(physics.i3, 2)}A)
                </text>
                <text x="213" y="96" textAnchor="middle" className="fill-emerald-600 font-mono text-[10px] font-bold">
                  V₁ = {formatNumber(physics.v1, 2)}V
                </text>
                <text x="385" y="106" textAnchor="middle" className="fill-emerald-600 font-mono text-[10px] font-bold">
                  V₂ = V₃ = {formatNumber(physics.v2, 2)}V
                </text>
              </>
            )}

            {/* Switch on bottom wire */}
            <g>
              <line x1="250" y1="220" x2="290" y2={switchClosed ? 220 : 196} className="stroke-slate-900 dark:stroke-white" strokeWidth="4" />
              <circle cx="250" cy="220" r="4" className="fill-slate-900 dark:fill-white" />
              <circle cx="290" cy="220" r="4" className="fill-slate-900 dark:fill-white" />
              <text x="270" y="244" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                {switchClosed ? 'Switch Closed' : 'Switch Open'}
              </text>
            </g>
          </svg>

          {/* Meter Placement Safety Test */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[11px] dark:border-slate-800">
            <span className="font-semibold text-slate-500">Test meter placement:</span>
            {([
              { id: 'correct', label: 'Correct (A series, V parallel)' },
              { id: 'ammeter-parallel-mistake', label: 'Try A in parallel' },
              { id: 'voltmeter-series-mistake', label: 'Try V in series' },
            ] as { id: MeterMode; label: string }[]).map((m) => (
              <button
                key={m.id}
                onClick={() => setMeterMode(m.id)}
                className={`rounded-lg border px-2 py-1 font-semibold ${
                  meterMode === m.id
                    ? m.id === 'correct'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    : 'border-slate-200 text-slate-500 dark:border-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders + Readouts */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Component Controls</h3>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Battery EMF (V)</span>
                  <span className="font-mono text-brand-600 dark:text-brand-400">{emf} V</span>
                </div>
                <input type="range" min={1} max={24} step={1} value={emf} onChange={(e) => setEmf(Number(e.target.value))} className="mt-1 w-full accent-brand-600" />
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Resistor R₁</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{r1} Ω</span>
                </div>
                <input type="range" min={1} max={20} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="mt-1 w-full accent-amber-500" />
              </div>
              <div>
                <div className="flex justify-between font-semibold">
                  <span>Resistor R₂</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{r2} Ω</span>
                </div>
                <input type="range" min={1} max={20} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="mt-1 w-full accent-amber-500" />
              </div>
              {topology === 'mixed' && (
                <div>
                  <div className="flex justify-between font-semibold">
                    <span>Resistor R₃</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">{r3} Ω</span>
                  </div>
                  <input type="range" min={1} max={24} step={1} value={r3} onChange={(e) => setR3(Number(e.target.value))} className="mt-1 w-full accent-amber-500" />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total R', value: `${formatNumber(physics.rTotal, 2)} Ω` },
              { label: 'Total Current I', value: `${formatNumber(physics.iTotal, 2)} A` },
              { label: `Probe ${meterTarget} V / I`, value: `${formatNumber(voltReading, 1)}V · ${formatNumber(ampReading, 2)}A` },
              { label: 'Power P = VI', value: `${formatNumber(physics.powerTotal, 1)} W` },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</div>
                <div className="mt-0.5 font-mono text-sm font-extrabold text-slate-900 dark:text-white">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Ohmic vs Filament Lamp Mini V-I */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-white">
                <Zap className="h-3.5 w-3.5 text-amber-500" /> I–V Characteristic
              </span>
              <span className="text-[10px] font-normal text-slate-400">Ohmic vs. Filament</span>
            </div>
            <svg viewBox={`0 0 ${viW} ${viH}`} className="mt-2 w-full">
              <line x1={viPad} y1={10} x2={viPad} y2={viH - viPad} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
              <line x1={viPad} y1={viH - viPad} x2={viW - 10} y2={viH - viPad} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
              <path d={ohmicPath} fill="none" stroke="#2563eb" strokeWidth="2.5" />
              <polyline points={lampPts} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" />
              <text x={viW - 14} y={viH - 8} textAnchor="end" className="fill-slate-400 font-mono text-[9px]">V (V)</text>
              <text x={8} y={20} className="fill-slate-400 font-mono text-[9px]">I</text>
            </svg>
            <div className="flex gap-4 text-[10px] text-slate-500">
              <span className="flex items-center gap-1"><span className="h-0.5 w-3 bg-blue-600" /> Ohmic (R₁)</span>
              <span className="flex items-center gap-1"><span className="h-0.5 w-3 border-t-2 border-dashed border-amber-500" /> Filament lamp</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
