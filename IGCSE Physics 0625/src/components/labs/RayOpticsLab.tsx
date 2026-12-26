import React, { useMemo, useRef, useState } from 'react';
import { formatNumber } from '../../utils/physics';

type OpticalElement = 'converging-lens' | 'diverging-lens' | 'concave-mirror' | 'convex-mirror';

export const RayOpticsLab: React.FC = () => {
  const [element, setElement] = useState<OpticalElement>('converging-lens');
  const [focalMag, setFocalMag] = useState(90); // px
  const [u, setU] = useState(190); // px (> 0, object distance on left)
  const [hObj, setHObj] = useState(56); // px object height
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 680;
  const H = 340;
  const cx = W / 2;
  const cy = H / 2;

  const isLens = element === 'converging-lens' || element === 'diverging-lens';
  const f =
    element === 'converging-lens' || element === 'concave-mirror' ? focalMag : -focalMag;

  const optics = useMemo(() => {
    const denom = u - f;
    const atFocus = Math.abs(denom) < 4;
    if (atFocus) {
      return {
        atFocus: true,
        v: Infinity,
        m: Infinity,
        hImg: 0,
        imgX: cx,
        isReal: false,
        nature: 'No image (rays parallel → at ∞)',
        application: 'Spotlight / Collimator beam',
      };
    }
    const v = (f * u) / denom;
    const m = -v / u;
    const hImg = hObj * m;
    const isReal = v > 0;
    const imgX = isLens ? cx + v : cx - v;

    let nature = isReal ? 'Real' : 'Virtual';
    nature += m < 0 ? ', Inverted' : ', Upright';
    const absM = Math.abs(m);
    if (Math.abs(absM - 1) < 0.08) nature += ', Same size';
    else if (absM > 1) nature += ', Magnified';
    else nature += ', Diminished';

    let application = 'Optical instrument';
    if (element === 'converging-lens') {
      if (u > 2 * focalMag) application = 'Camera / Human Eye (distant object)';
      else if (Math.abs(u - 2 * focalMag) < 10) application = 'Photocopier (1:1 copy)';
      else if (u > focalMag) application = 'Slide / Film Projector';
      else application = 'Magnifying Glass (loupe)';
    } else if (element === 'diverging-lens') {
      application = 'Correcting short-sightedness (Myopia) / Peephole';
    } else if (element === 'concave-mirror') {
      if (u > focalMag) application = 'Telescope primary / Solar concentrator';
      else application = 'Shaving / Dentist mirror';
    } else {
      application = 'Car wing / Rear-view / Shop security mirror';
    }

    return { atFocus: false, v, m, hImg, imgX, isReal, nature, application };
  }, [u, f, hObj, isLens, cx, element, focalMag]);

  const objX = cx - u;
  const objTopY = cy - hObj;

  // Handle dragging the object horizontally along the optical bench
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const newU = Math.max(30, Math.min(cx - 28, cx - px));
    setU(Math.round(newU));
  };

  // Build ray paths
  const rayColor1 = '#ef4444'; // Parallel -> Focus
  const rayColor2 = '#3b82f6'; // Optical centre / vertex
  const rayColor3 = '#10b981'; // Through F -> Parallel

  // Focal markers
  const farF = cx + focalMag;
  const nearF = cx - focalMag;
  const imgTipY = cy - optics.hImg;

  return (
    <div className="space-y-4">
      {/* Element Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'converging-lens', label: 'Converging (Convex) Lens' },
            { id: 'diverging-lens', label: 'Diverging (Concave) Lens' },
            { id: 'concave-mirror', label: 'Concave Mirror' },
            { id: 'convex-mirror', label: 'Convex Mirror' },
          ] as { id: OpticalElement; label: string }[]).map((opt) => (
            <button
              key={opt.id}
              onClick={() => setElement(opt.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                element === opt.id
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Drag the <strong className="text-slate-800 dark:text-white">object arrow</strong> horizontally along the axis
        </div>
      </div>

      {/* Main Optical Bench SVG */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          onPointerMove={onPointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
          className="w-full touch-none select-none rounded-xl bg-slate-50/70 dark:bg-slate-950/70"
        >
          {/* Subtle optical bench grid */}
          {Array.from({ length: 17 }, (_, i) => i * 40).map((x) => (
            <line key={x} x1={x} y1={0} x2={x} y2={H} className="stroke-slate-200/60 dark:stroke-slate-800/60" />
          ))}

          {/* Principal axis */}
          <line x1={0} y1={cy} x2={W} y2={cy} className="stroke-slate-400 dark:stroke-slate-600" strokeDasharray="6 4" strokeWidth="1.5" />

          {/* Focal markers F and 2F */}
          {[
            { x: nearF, label: 'F' },
            { x: farF, label: "F'" },
            { x: cx - 2 * focalMag, label: '2F' },
            { x: cx + 2 * focalMag, label: "2F'" },
          ]
            .filter((m) => m.x > 16 && m.x < W - 16)
            .map((m) => (
              <g key={m.label}>
                <circle cx={m.x} cy={cy} r="3.5" className="fill-violet-600 dark:fill-violet-400" />
                <text x={m.x} y={cy + 17} textAnchor="middle" className="fill-violet-700 font-mono text-[10px] font-bold dark:fill-violet-300">
                  {m.label}
                </text>
              </g>
            ))}

          {/* Optical element */}
          {element === 'converging-lens' && (
            <path
              d={`M ${cx} ${cy - 125} Q ${cx + 22} ${cy} ${cx} ${cy + 125} Q ${cx - 22} ${cy} ${cx} ${cy - 125}`}
              className="fill-cyan-300/30 stroke-cyan-600 dark:fill-cyan-400/20 dark:stroke-cyan-400"
              strokeWidth="2.5"
            />
          )}
          {element === 'diverging-lens' && (
            <path
              d={`M ${cx - 14} ${cy - 125} L ${cx + 14} ${cy - 125} Q ${cx + 2} ${cy} ${cx + 14} ${cy + 125} L ${cx - 14} ${cy + 125} Q ${cx - 2} ${cy} ${cx - 14} ${cy - 125}`}
              className="fill-cyan-300/30 stroke-cyan-600 dark:fill-cyan-400/20 dark:stroke-cyan-400"
              strokeWidth="2.5"
            />
          )}
          {element === 'concave-mirror' && (
            <path
              d={`M ${cx - 14} ${cy - 120} Q ${cx + 18} ${cy} ${cx - 14} ${cy + 120}`}
              fill="none"
              className="stroke-slate-700 dark:stroke-slate-200"
              strokeWidth="4"
            />
          )}
          {element === 'convex-mirror' && (
            <path
              d={`M ${cx + 14} ${cy - 120} Q ${cx - 18} ${cy} ${cx + 14} ${cy + 120}`}
              fill="none"
              className="stroke-slate-700 dark:stroke-slate-200"
              strokeWidth="4"
            />
          )}

          {/* Principal Rays */}
          {!optics.atFocus && (
            <g fill="none" strokeWidth="2">
              {isLens ? (
                <>
                  {/* Ray 1: Parallel to axis -> refracts through F' (or diverges from near F) */}
                  <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke={rayColor1} />
                  {element === 'converging-lens' ? (
                    <>
                      <line
                        x1={cx}
                        y1={objTopY}
                        x2={cx + (optics.isReal ? Math.max(optics.v + 30, 320) : 320)}
                        y2={objTopY + ((cy - objTopY) / focalMag) * (optics.isReal ? Math.max(optics.v + 30, 320) : 320)}
                        stroke={rayColor1}
                      />
                      {!optics.isReal && (
                        <line x1={cx} y1={objTopY} x2={optics.imgX} y2={imgTipY} stroke={rayColor1} strokeDasharray="5 4" opacity="0.7" />
                      )}
                    </>
                  ) : (
                    <>
                      <line
                        x1={cx}
                        y1={objTopY}
                        x2={W}
                        y2={objTopY - ((cy - objTopY) / focalMag) * (W - cx)}
                        stroke={rayColor1}
                      />
                      <line x1={cx} y1={objTopY} x2={nearF} y2={cy} stroke={rayColor1} strokeDasharray="5 4" opacity="0.75" />
                    </>
                  )}

                  {/* Ray 2: Straight through optical centre */}
                  <line
                    x1={objX}
                    y1={objTopY}
                    x2={W}
                    y2={objTopY + ((cy - objTopY) / u) * (W - objX)}
                    stroke={rayColor2}
                  />
                  {!optics.isReal && (
                    <line x1={objX} y1={objTopY} x2={optics.imgX} y2={imgTipY} stroke={rayColor2} strokeDasharray="5 4" opacity="0.7" />
                  )}

                  {/* Ray 3: Toward F (converging only, when clear) */}
                  {element === 'converging-lens' && (
                    <>
                      <line x1={objX} y1={objTopY} x2={cx} y2={imgTipY} stroke={rayColor3} opacity="0.8" />
                      <line x1={cx} y1={imgTipY} x2={optics.isReal ? W : optics.imgX} y2={imgTipY} stroke={rayColor3} strokeDasharray={!optics.isReal ? '5 4' : undefined} opacity="0.8" />
                    </>
                  )}
                </>
              ) : (
                <>
                  {/* Mirror Ray 1: Parallel -> reflects via F */}
                  <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke={rayColor1} />
                  {optics.isReal ? (
                    <line x1={cx} y1={objTopY} x2={optics.imgX} y2={imgTipY} stroke={rayColor1} />
                  ) : (
                    <>
                      <line x1={cx} y1={objTopY} x2={0} y2={objTopY + ((cy - objTopY) / (cx - (element === 'concave-mirror' ? nearF : farF))) * cx} stroke={rayColor1} />
                      <line x1={cx} y1={objTopY} x2={optics.imgX} y2={imgTipY} stroke={rayColor1} strokeDasharray="5 4" opacity="0.7" />
                    </>
                  )}
                  {/* Mirror Ray 2: To vertex -> reflects symmetrically */}
                  <line x1={objX} y1={objTopY} x2={cx} y2={cy} stroke={rayColor2} />
                  <line x1={cx} y1={cy} x2={0} y2={cy + ((cy - objTopY) / u) * cx} stroke={rayColor2} />
                  {!optics.isReal && (
                    <line x1={cx} y1={cy} x2={optics.imgX} y2={imgTipY} stroke={rayColor2} strokeDasharray="5 4" opacity="0.7" />
                  )}
                </>
              )}
            </g>
          )}

          {/* Object Arrow (Draggable) */}
          <g
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
            }}
            className="cursor-ew-resize"
          >
            <line x1={objX} y1={cy} x2={objX} y2={objTopY + 8} stroke="#0f172a" className="dark:stroke-white" strokeWidth="4" />
            <polygon points={`${objX},${objTopY} ${objX - 7},${objTopY + 12} ${objX + 7},${objTopY + 12}`} className="fill-slate-900 dark:fill-white" />
            <text x={objX} y={cy + 28} textAnchor="middle" className="fill-slate-700 font-mono text-[10px] font-bold dark:fill-slate-300">
              Object (u={u})
            </text>
          </g>

          {/* Image Arrow */}
          {!optics.atFocus && optics.imgX > 10 && optics.imgX < W - 10 && Math.abs(optics.hImg) < 155 && (
            <g>
              <line
                x1={optics.imgX}
                y1={cy}
                x2={optics.imgX}
                y2={imgTipY}
                stroke={optics.isReal ? '#e11d48' : '#8b5cf6'}
                strokeWidth="4"
                strokeDasharray={optics.isReal ? undefined : '5 3'}
              />
              <circle cx={optics.imgX} cy={imgTipY} r="4.5" fill={optics.isReal ? '#e11d48' : '#8b5cf6'} />
              <text
                x={optics.imgX}
                y={optics.m < 0 ? imgTipY + 18 : imgTipY - 10}
                textAnchor="middle"
                className="font-mono text-[10px] font-bold"
                fill={optics.isReal ? '#e11d48' : '#8b5cf6'}
              >
                {optics.isReal ? 'Real Image' : 'Virtual Image'}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Controls & Live Equations */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Bench Sliders</h3>
          <div className="mt-4 space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold">
                <span>Object Distance (u)</span>
                <span className="font-mono text-brand-600 dark:text-brand-400">{(u / 10).toFixed(1)} cm</span>
              </div>
              <input type="range" min={30} max={310} step={2} value={u} onChange={(e) => setU(Number(e.target.value))} className="mt-1 w-full accent-brand-600" />
            </div>
            <div>
              <div className="flex justify-between font-semibold">
                <span>Focal Length |f|</span>
                <span className="font-mono text-violet-600 dark:text-violet-400">{(focalMag / 10).toFixed(1)} cm</span>
              </div>
              <input type="range" min={45} max={140} step={5} value={focalMag} onChange={(e) => setFocalMag(Number(e.target.value))} className="mt-1 w-full accent-violet-600" />
            </div>
            <div>
              <div className="flex justify-between font-semibold">
                <span>Object Height (h₀)</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{(hObj / 10).toFixed(1)} cm</span>
              </div>
              <input type="range" min={25} max={85} step={1} value={hObj} onChange={(e) => setHObj(Number(e.target.value))} className="mt-1 w-full accent-slate-600" />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Image Properties</h3>
            <span className="font-mono text-[11px] text-slate-400">1/f = 1/u + 1/v</span>
          </div>
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 dark:bg-slate-950/70 dark:text-white">
            {optics.nature}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">Image v</div>
              <div className="font-mono text-xs font-extrabold">
                {optics.atFocus ? '∞' : `${formatNumber(optics.v / 10, 1)} cm`}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">Mag (m)</div>
              <div className="font-mono text-xs font-extrabold">
                {optics.atFocus ? '∞' : `${formatNumber(Math.abs(optics.m), 2)}×`}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="text-[10px] font-bold uppercase text-slate-400">Height hᵢ</div>
              <div className="font-mono text-xs font-extrabold">
                {optics.atFocus ? '—' : `${formatNumber(optics.hImg / 10, 1)} cm`}
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 px-3.5 py-2 text-xs text-cyan-900 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200">
            <strong>Real-World Application:</strong> {optics.application}
          </div>
        </div>
      </div>
    </div>
  );
};
