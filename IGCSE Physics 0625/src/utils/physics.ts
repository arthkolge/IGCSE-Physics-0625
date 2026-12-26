import type { Tier } from '../types/syllabus';

/**
 * Counts significant figures in a numeric string as typed by a student.
 * Follows standard IGCSE physics rules:
 *  - Leading zeros are not significant (0.0045 -> 2 sf)
 *  - Embedded zeros are significant (1004 -> 4 sf)
 *  - Trailing zeros after a decimal point are significant (2.50 -> 3 sf)
 *  - Trailing zeros in an integer without decimal point are treated as ambiguous;
 *    returns the minimum guaranteed count unless scientific notation is used.
 */
export function countSigFigs(raw: string): number {
  const cleaned = raw.trim().replace(/,/g, '').replace(/^[+-]/, '');
  if (!cleaned || Number.isNaN(Number(cleaned))) return 0;

  // Handle scientific notation (e.g., 3.00e8 or 3.0x10^8)
  const normalized = cleaned.replace(/[x×]\s*10\^/i, 'e');
  const [mantissa] = normalized.toLowerCase().split('e');
  if (!mantissa) return 0;

  if (mantissa.includes('.')) {
    const noDot = mantissa.replace('.', '').replace(/^0+/, '');
    return noDot.length;
  }
  const stripped = mantissa.replace(/^0+/, '').replace(/0+$/, '');
  return stripped.length || 1;
}

/**
 * Format a number to a given number of significant figures cleanly
 * (avoids ugly floating-point artifacts like 2.0000000000000004).
 */
export function formatSigFigs(value: number, sf = 3): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e6 || abs < 1e-3) {
    return value.toExponential(Math.max(0, sf - 1));
  }
  const rounded = Number(value.toPrecision(sf));
  // Keep trailing zeros when useful for decimals
  if (Math.abs(rounded) < Math.pow(10, sf - 1)) {
    const magnitude = Math.floor(Math.log10(Math.abs(rounded)));
    const decimals = Math.max(0, sf - 1 - magnitude);
    return rounded.toFixed(decimals);
  }
  return String(rounded);
}

/** Format a neat numeric string for live readouts */
export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) < 1e-10) return '0';
  return Number(value.toFixed(decimals)).toString();
}

export interface SigFigCheckResult {
  valid: boolean;
  isExactEnough: boolean;
  userSf: number;
  expectedSf: number;
  expectedRounded: string;
  feedback: string;
  status: 'correct' | 'rounding-warning' | 'sf-warning' | 'incorrect';
}

export function checkStudentAnswer(
  rawInput: string,
  exactValue: number,
  expectedSf = 3
): SigFigCheckResult {
  const cleaned = rawInput.trim().replace(/[x×]\s*10\^/i, 'e').replace(/,/g, '');
  const numeric = Number(cleaned);
  const expectedRounded = formatSigFigs(exactValue, expectedSf);

  if (!cleaned || Number.isNaN(numeric) || !Number.isFinite(numeric)) {
    return {
      valid: false,
      isExactEnough: false,
      userSf: 0,
      expectedSf,
      expectedRounded,
      feedback: 'Enter a valid number (scientific notation like 3.0e8 is accepted).',
      status: 'incorrect',
    };
  }

  const userSf = countSigFigs(rawInput);
  const tolerance = exactValue === 0 ? 1e-6 : Math.abs(exactValue) * 0.02; // 2% Cambridge-style mark scheme tolerance
  const withinTolerance = Math.abs(numeric - exactValue) <= tolerance;
  const exactRoundedMatch = Math.abs(numeric - Number(expectedRounded)) <= Math.abs(exactValue) * 0.005;

  if (withinTolerance) {
    if (userSf === expectedSf || (exactRoundedMatch && (userSf === 2 || userSf === 3))) {
      return {
        valid: true,
        isExactEnough: true,
        userSf,
        expectedSf,
        expectedRounded,
        feedback: `Spot on! ${rawInput.trim()} uses ${userSf} s.f., matching Cambridge 0625 expectations (${expectedRounded} to ${expectedSf} s.f.).`,
        status: 'correct',
      };
    }
    if (userSf === 1) {
      return {
        valid: true,
        isExactEnough: true,
        userSf,
        expectedSf,
        expectedRounded,
        feedback: `Value is close, but ${userSf} s.f. is under-rounded. Cambridge 0625 normally requires 2–3 s.f.: write ${expectedRounded}.`,
        status: 'sf-warning',
      };
    }
    return {
      valid: true,
      isExactEnough: true,
      userSf,
      expectedSf,
      expectedRounded,
      feedback: `Numerically correct! However, you gave ${userSf} s.f. — consider rounding to 2 or 3 s.f. (${expectedRounded}) to match data precision.`,
      status: 'rounding-warning',
    };
  }

  return {
    valid: true,
    isExactEnough: false,
    userSf,
    expectedSf,
    expectedRounded,
    feedback: `Not quite. Check rearrangement, units (SI!), or powers of 10. Expected ≈ ${expectedRounded} (${expectedSf} s.f.).`,
    status: 'incorrect',
  };
}

/**
 * Approximate Cambridge IGCSE Physics 0625 grade boundary estimator
 * (illustrative thresholds based on recent typical series).
 */
export function estimateGrade(percent: number, tier: Tier): { grade: string; colorClass: string } {
  if (tier === 'core') {
    if (percent >= 66) return { grade: 'C', colorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15' };
    if (percent >= 55) return { grade: 'D', colorClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15' };
    if (percent >= 44) return { grade: 'E', colorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15' };
    if (percent >= 33) return { grade: 'F', colorClass: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-500/15' };
    return { grade: 'G/U', colorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15' };
  }
  if (percent >= 78) return { grade: 'A*', colorClass: 'text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15' };
  if (percent >= 66) return { grade: 'A', colorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15' };
  if (percent >= 55) return { grade: 'B', colorClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15' };
  if (percent >= 44) return { grade: 'C', colorClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/15' };
  if (percent >= 34) return { grade: 'D', colorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15' };
  return { grade: 'E/U', colorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15' };
}
