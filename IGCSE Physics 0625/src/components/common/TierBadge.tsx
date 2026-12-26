import React from 'react';
import type { Tier } from '../../types/syllabus';

export const TierBadge: React.FC<{ tier: Tier; compact?: boolean }> = ({ tier, compact }) => {
  if (tier === 'core') {
    return (
      <span
        className={`inline-flex items-center rounded-md border border-emerald-200/80 bg-emerald-50 font-semibold uppercase tracking-wide text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
        }`}
      >
        Core
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-md border border-violet-200/80 bg-violet-50 font-semibold uppercase tracking-wide text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300 ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      }`}
    >
      Ext
    </span>
  );
};
