import React from 'react';
import { Gauge, Sparkles, Zap } from 'lucide-react';
import type { LabId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { KinematicsLab } from './KinematicsLab';
import { CircuitLab } from './CircuitLab';
import { RayOpticsLab } from './RayOpticsLab';

export const LabsHubView: React.FC = () => {
  const { activeLabId, setActiveLabId } = useApp();

  const labs: { id: LabId; title: string; subtitle: string; icon: React.ElementType; color: string }[] = [
    {
      id: 'kinematics',
      title: 'Kinematics Graph Builder',
      subtitle: 'd–t & v–t graphs, area, gradient & car track',
      icon: Gauge,
      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15',
    },
    {
      id: 'circuits',
      title: 'Circuit Simulator',
      subtitle: 'Series/parallel, Ohm’s law, ammeter & voltmeter',
      icon: Zap,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15',
    },
    {
      id: 'optics',
      title: 'Ray-Optics Explorer',
      subtitle: 'Lenses, mirrors, 3 principal rays & equations',
      icon: Sparkles,
      color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/15',
    },
  ];

  return (
    <div className="animate-fade-in space-y-5">
      <div className="grid gap-3 md:grid-cols-3">
        {labs.map((lab) => {
          const Icon = lab.icon;
          const active = activeLabId === lab.id;
          return (
            <button
              key={lab.id}
              onClick={() => setActiveLabId(lab.id)}
              className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-brand-500 bg-white shadow-card ring-1 ring-brand-500/20 dark:border-brand-500/60 dark:bg-slate-900'
                  : 'border-slate-200 bg-white/70 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900'
              }`}
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${lab.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-900 dark:text-white">{lab.title}</div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">{lab.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {activeLabId === 'kinematics' && <KinematicsLab />}
      {activeLabId === 'circuits' && <CircuitLab />}
      {activeLabId === 'optics' && <RayOpticsLab />}
    </div>
  );
};
