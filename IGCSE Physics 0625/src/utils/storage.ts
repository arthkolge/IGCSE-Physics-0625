import type { AppState } from '../types/syllabus';

export const STORAGE_KEY = 'igcse0625_studio_state_v1';
export const CURRENT_VERSION = 1;

export function loadAppState(fallback: AppState): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      ...fallback,
      ...parsed,
      version: CURRENT_VERSION,
      objectiveProgress: parsed.objectiveProgress ?? fallback.objectiveProgress,
      completedExamples: parsed.completedExamples ?? fallback.completedExamples,
      flashcardProgress: parsed.flashcardProgress ?? fallback.flashcardProgress,
      customFlashcards: parsed.customFlashcards ?? fallback.customFlashcards,
      pastPapers: parsed.pastPapers ?? fallback.pastPapers,
      mistakes: parsed.mistakes ?? fallback.mistakes,
      quizStats: parsed.quizStats ?? fallback.quizStats,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
