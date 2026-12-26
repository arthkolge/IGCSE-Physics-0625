import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Target } from 'lucide-react';
import { formatNumber } from '../../utils/physics';

interface VelocityPoint {
  t: number; // seconds [0..20]
  v: number; // m/s [-10..20]
}

const PRESETS: { name: string; points: VelocityPoint[]; desc: string }[] = [
  {
    name: 'Accelerate, Cruise & Brake',
    desc: 'Classic IGCSE trapezium speed–time graph.',
    points: [
      { t: 0, v: 0 },
      { t: 5, v: 15 },
      { t: 12, v: 15 },
      { t: 18, v: 0 },
      { t: 20, v: 0 },
    ],
  },
  {
    name: 'Constant Speed',
    desc: 'Zero acceleration, straight-line d–t graph.',
    points: [
      { t: 0, v: 10 },
      { t: 5, v: 10 },
      { t: 10, v: 10 },
      { t: 15, v: 10 },
      { t: 20, v: 10 },
    ],
  },
  {
    name: 'Stop & Go',
    desc: 'Accelerates, stops at lights, then continues.',
    points: [
      { t: 0, v: 0 },
      { t: 4, v: 12 },
      { t: 8, v: 0 },
      { t: 12, v: 0 },
      { t: 20, v: 16 },
    ],
  },
  {
    name: 'Reverse Journey',
    desc: 'Moves forward then reverses (negative velocity).',
    points: [
      { t: 0, v: 12 },
      { t: 6, v: 12 },
      { t: 10, v: 0 },
      { t: 15, v: -10 },
      { t: 20, v: 0 },
    ],
  },
];

const T_MAX = 20;
const V_MIN = -12;
const V_MAX = 20;

export const KinematicsLab: React.FC = () => {
  const [points, setPoints] = useState<VelocityPoint[]>(PRESETS[0].points);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [scrubTime, setScrubTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showArea, setShowArea] = useState(true);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const vtSvgRef = useRef<SVGSVGElement>(null);

  // Sample displacement & distance by integrating piecewise-linear v(t)
  const samples = useMemo(() => {
    const dt = 0.2;
    const out: { t: number; v: number; disp: number; dist: number; a: number }[] = [];
    let disp = 0;
    let dist = 0;

    const getVAndA = (t: number) => {
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        if (t >= p1.t && t <= p2.t) {
          const span = Math.max(0.001, p2.t - p1.t);
          const frac = (t - p1.t) / span;
          return { v: p1.v + frac * (p2.v - p1.v), a: (p2.v - p1.v) / span };
        }
      }
      return { v: points[points.length - 1].v, a: 0 };
    };

    for (let i = 0; i <= Math.round(T_MAX / dt); i++) {
      const t = i * dt;
      const { v, a } = getVAndA(t);
      if (i > 0) {
        const prev = out[i - 1];
        const dDisp = 0.5 * (prev.v + v) * dt;
        disp += dDisp;
        dist += Math.abs(dDisp);
      }
      out.push({ t, v, disp, dist, a });
    }
    return out;
  }, [points]);

  // Animation loop
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setScrubTime((prev) => {
        const next = prev + delta * 2.2;
        if (next >= T_MAX) {
          setPlaying(false);
          return T_MAX;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const currentSample = useMemo(() => {
    const idx = Math.min(samples.length - 1, Math.max(0, Math.round(scrubTime / 0.2)));
    return samples[idx];
  }, [samples, scrubTime]);

  const totalDist = samples[samples.length - 1]?.dist ?? 0;
  const finalDisp = samples[samples.length - 1]?.disp ?? 0;
  const avgSpeed = totalDist / T_MAX;

  const minDisp = Math.min(0, ...samples.map((s) => s.disp));
  const maxDisp = Math.max(50, ...samples.map((s) => s.disp));
  const dispPad = (maxDisp - minDisp) * 0.1;
  const dMin = minDisp - dispPad;
  const dMax = maxDisp + dispPad;

  // SVG dimensions
  const W = 440;
  const H = 240;
  const PAD = { l: 42, r: 16, t: 18, b: 32 };
  const plotW = W - PAD.l - PAD.r;
  const plotH = H - PAD.t - PAD.b;

  const tx = (t: number) => PAD.l + (t / T_MAX) * plotW;
  const vy = (v: number) => PAD.t + ((V_MAX - v) / (V_MAX - V_MIN)) * plotH;
  const dy = (d: number) => PAD.t + ((dMax - d) / (dMax - dMin)) * plotH;

  // Drag handler for v-t points
  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx === null || !vtSvgRef.current) return;
    const rect = vtSvgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const rawV = V_MAX - ((py - PAD.t) / plotH) * (V_MAX - V_MIN);
    const snappedV = Math.max(V_MIN, Math.min(V_MAX, Math.round(rawV)));

    let snappedT = points[draggingIdx].t;
    if (draggingIdx > 0 && draggingIdx < points.length - 1) {
      const rawT = ((px - PAD.l) / plotW) * T_MAX;
      const minT = points[draggingIdx - 1].t + 1;
      const maxT = points[draggingIdx + 1].t - 1;
      snappedT = Math.max(minT, Math.min(maxT, Math.round(rawT)));
    }

    setPoints((prev) => prev.map((pt, i) => (i === draggingIdx ? { t: snappedT, v: snappedV } : pt)));
  };

  const vtPolyline = points.map((p) => `${tx(p.t)},${vy(p.v)}`).join(' ');
  const vtArea = `M ${tx(0)},${vy(0)} ${points.map((p) => `L ${tx(p.t)},${vy(p.v)}`).join(' ')} L ${tx(T_MAX)},${vy(0)} Z`;
  const dtPath = samples.map((s, i) => `${i === 0 ? 'M' : 'L'} ${tx(s.t)},${dy(s.disp)}`).join(' ');

  // Track position mapped [0..100%]
  const trackRange = Math.max(10, dMax - dMin);
  const carPct = Math.max(2, Math.min(96, ((currentSample.disp - dMin) / trackRange) * 92 + 2));

  // Challenge check: total distance between 140m and 160m and ends at rest (v=0)
  const challengePassed = totalDist >= 140 && totalDist <= 160 && points[points.length - 1].v === 0;

  return (
    <div className="space-y-4">
      {/* Preset & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => {
                setPoints(p.points);
                setScrubTime(0);
                setPlaying(false);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArea((s) => !s)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
              showArea
                ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-700'
            }`}
          >
            Shade Area
          </button>
          <button
            onClick={() => setChallengeOpen((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Target className="h-3.5 w-3.5" />
            Challenge
          </button>
        </div>
      </div>

      {challengeOpen && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
            challengePassed
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200'
          }`}
        >
          <span>
            <strong>Exam Challenge:</strong> Drag the blue control points on the <em>v–t</em> graph so the car travels{' '}
            <strong>140 m – 160 m total distance</strong> and finishes <strong>at rest (v = 0 m/s at t = 20 s)</strong>.
          </span>
          {challengePassed && (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> Passed!
            </span>
          )}
        </div>
      )}

      {/* Dual Synchronized Graphs */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Velocity-Time (Editable) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Velocity–Time (v–t) Graph</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Drag dots to reshape · Gradient = a · Area = displacement
              </p>
            </div>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              a = {formatNumber(currentSample.a, 1)} m/s²
            </span>
          </div>
          <svg
            ref={vtSvgRef}
            viewBox={`0 0 ${W} ${H}`}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingIdx(null)}
            onPointerLeave={() => setDraggingIdx(null)}
            className="w-full touch-none select-none"
          >
            {/* Grid */}
            {[-10, -5, 0, 5, 10, 15, 20].map((v) => (
              <g key={v}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={vy(v)}
                  y2={vy(v)}
                  className={v === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-100 dark:stroke-slate-800'}
                  strokeWidth={v === 0 ? 1.5 : 1}
                />
                <text x={PAD.l - 6} y={vy(v) + 3.5} textAnchor="end" className="fill-slate-400 font-mono text-[9px]">
                  {v}
                </text>
              </g>
            ))}
            {[0, 5, 10, 15, 20].map((t) => (
              <g key={t}>
                <line
                  x1={tx(t)}
                  x2={tx(t)}
                  y1={PAD.t}
                  y2={H - PAD.b}
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <text x={tx(t)} y={H - 14} textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
                  {t}s
                </text>
              </g>
            ))}
            <text x={12} y={H / 2} transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
              v (m/s)
            </text>

            {/* Area shade */}
            {showArea && <path d={vtArea} className="fill-blue-500/15 dark:fill-blue-400/20" />}

            {/* Main line */}
            <polyline points={vtPolyline} fill="none" stroke="#2563eb" strokeWidth="2.8" strokeLinejoin="round" />

            {/* Scrub line */}
            <line
              x1={tx(scrubTime)}
              x2={tx(scrubTime)}
              y1={PAD.t}
              y2={H - PAD.b}
              className="stroke-rose-500"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <circle cx={tx(scrubTime)} cy={vy(currentSample.v)} r="4.5" className="fill-rose-500" />

            {/* Draggable nodes */}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={tx(p.t)}
                cy={vy(p.v)}
                r={draggingIdx === i ? 8 : 6.5}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingIdx(i);
                }}
                className="cursor-grab fill-white stroke-blue-600 transition-transform active:cursor-grabbing dark:fill-slate-900 dark:stroke-blue-400"
                strokeWidth="2.5"
              />
            ))}
          </svg>
        </div>

        {/* Displacement-Time (Auto-integrated) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Displacement–Time (s–t) Graph</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Computed automatically · Gradient = instantaneous v
              </p>
            </div>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              s = {formatNumber(currentSample.disp, 1)} m
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const val = dMin + f * (dMax - dMin);
              return (
                <g key={f}>
                  <line
                    x1={PAD.l}
                    x2={W - PAD.r}
                    y1={dy(val)}
                    y2={dy(val)}
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <text x={PAD.l - 6} y={dy(val) + 3.5} textAnchor="end" className="fill-slate-400 font-mono text-[9px]">
                    {Math.round(val)}
                  </text>
                </g>
              );
            })}
            {[0, 5, 10, 15, 20].map((t) => (
              <g key={t}>
                <line
                  x1={tx(t)}
                  x2={tx(t)}
                  y1={PAD.t}
                  y2={H - PAD.b}
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <text x={tx(t)} y={H - 14} textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
                  {t}s
                </text>
              </g>
            ))}
            <text x={12} y={H / 2} transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
              s (m)
            </text>
            <path d={dtPath} fill="none" stroke="#10b981" strokeWidth="2.8" />
            <line
              x1={tx(scrubTime)}
              x2={tx(scrubTime)}
              y1={PAD.t}
              y2={H - PAD.b}
              className="stroke-rose-500"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <circle cx={tx(scrubTime)} cy={dy(currentSample.disp)} r="4.5" className="fill-rose-500" />
          </svg>
        </div>
      </div>

      {/* Animated Track + Readouts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (scrubTime >= T_MAX - 0.1) setScrubTime(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setScrubTime(0);
              }}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              title="Reset"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <span className="ml-2 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
              t = {formatNumber(scrubTime, 1)} s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={T_MAX}
            step={0.2}
            value={scrubTime}
            onChange={(e) => {
              setPlaying(false);
              setScrubTime(Number(e.target.value));
            }}
            className="h-2 w-full max-w-xs accent-brand-600"
          />
        </div>

        {/* Motion Track */}
        <div className="relative mt-4 h-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950">
          <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-slate-300 dark:border-slate-700" />
          <div
            className="absolute top-1/2 flex h-7 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg bg-brand-600 text-[10px] font-bold text-white shadow-md transition-none"
            style={{ left: `${carPct}%` }}
          >
            {currentSample.v >= 0 ? '→' : '←'}
          </div>
        </div>

        {/* Stats Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Distance', value: `${formatNumber(totalDist, 1)} m`, note: 'Scalar (area |v|)' },
            { label: 'Net Displacement', value: `${formatNumber(finalDisp, 1)} m`, note: 'Vector (signed area)' },
            { label: 'Average Speed', value: `${formatNumber(avgSpeed, 2)} m/s`, note: 'Distance ÷ 20 s' },
            { label: 'Instantaneous v', value: `${formatNumber(currentSample.v, 1)} m/s`, note: `At t = ${formatNumber(scrubTime, 1)} s` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{stat.label}</div>
              <div className="mt-0.5 font-mono text-base font-extrabold text-slate-900 dark:text-white">
                {stat.value}
              </div>
              <div className="text-[10px] text-slate-500">{stat.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
