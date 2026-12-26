import type { FlashcardProgress } from '../types/syllabus';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * SM-2 inspired spaced-repetition scheduler.
 * Quality mapping:
 *  again -> 1 (resets repetitions, short relearn interval 10 min)
 *  hard  -> 3 (1.2x interval)
 *  good  -> 4 (standard ease factor progression)
 *  easy  -> 5 (bonus ease & longer interval)
 */
export function scheduleFlashcard(
  cardId: string,
  prev: FlashcardProgress | undefined,
  rating: ReviewRating,
  now = Date.now()
): FlashcardProgress {
  const ease = prev?.easeFactor ?? 2.5;
  const reps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;

  let newEase = ease;
  let newReps = reps;
  let newIntervalDays = 1;
  let nextReviewAt = now;

  if (rating === 'again') {
    newReps = 0;
    newIntervalDays = 0;
    newEase = Math.max(1.3, ease - 0.2);
    nextReviewAt = now + 10 * 60 * 1000; // 10 minutes
  } else if (rating === 'hard') {
    newReps = reps + 1;
    newEase = Math.max(1.3, ease - 0.15);
    newIntervalDays = reps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
    nextReviewAt = now + newIntervalDays * DAY_MS;
  } else if (rating === 'good') {
    newReps = reps + 1;
    if (reps === 0) newIntervalDays = 1;
    else if (reps === 1) newIntervalDays = 3;
    else newIntervalDays = Math.max(1, Math.round(prevInterval * ease));
    nextReviewAt = now + newIntervalDays * DAY_MS;
  } else {
    newReps = reps + 1;
    newEase = ease + 0.15;
    if (reps === 0) newIntervalDays = 4;
    else if (reps === 1) newIntervalDays = 7;
    else newIntervalDays = Math.max(1, Math.round(prevInterval * newEase * 1.3));
    nextReviewAt = now + newIntervalDays * DAY_MS;
  }

  return {
    cardId,
    intervalDays: newIntervalDays,
    easeFactor: Number(newEase.toFixed(2)),
    repetitions: newReps,
    nextReviewAt,
    lastRatedAt: now,
  };
}

export function isCardDue(progress: FlashcardProgress | undefined, now = Date.now()): boolean {
  if (!progress) return true;
  return progress.nextReviewAt <= now;
}

export function previewNextInterval(prev: FlashcardProgress | undefined, rating: ReviewRating): string {
  if (rating === 'again') return '10m';
  const simulated = scheduleFlashcard('tmp', prev, rating, 0);
  if (simulated.intervalDays === 1) return '1d';
  if (simulated.intervalDays < 30) return `${simulated.intervalDays}d`;
  return `${Math.round(simulated.intervalDays / 30)}mo`;
}
