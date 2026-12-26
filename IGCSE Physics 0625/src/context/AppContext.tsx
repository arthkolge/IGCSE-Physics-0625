import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppState,
  AppView,
  Flashcard,
  LabId,
  MasteryStatus,
  MistakeEntry,
  MistakeStatus,
  PastPaperEntry,
  TierFilter,
  TopicId,
} from '../types/syllabus';
import { ALL_FLASHCARDS, TOPICS } from '../data/topics';
import { createSeedState } from '../data/seedData';
import { loadAppState, saveAppState } from '../utils/storage';
import { isCardDue, scheduleFlashcard, type ReviewRating } from '../utils/sm2';

interface AppContextValue {
  state: AppState;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  selectedTopicId: TopicId;
  setSelectedTopicId: (id: TopicId) => void;
  activeLabId: LabId;
  setActiveLabId: (id: LabId) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  openTopic: (id: TopicId) => void;
  openLab: (id: LabId) => void;
  // State mutators
  toggleTheme: () => void;
  setTierFilter: (tier: TierFilter) => void;
  setObjectiveStatus: (objectiveId: string, status: MasteryStatus) => void;
  toggleWorkedExampleComplete: (exampleId: string, objectiveId?: string) => void;
  recordQuizAttempt: (objectiveId: string, isCorrect: boolean) => void;
  rateFlashcard: (cardId: string, rating: ReviewRating) => void;
  addCustomFlashcard: (card: Omit<Flashcard, 'id' | 'isCustom'>) => void;
  deleteCustomFlashcard: (cardId: string) => void;
  addPastPaper: (entry: Omit<PastPaperEntry, 'id'>) => void;
  updatePastPaper: (entry: PastPaperEntry) => void;
  deletePastPaper: (id: string) => void;
  addMistake: (entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'status'>) => void;
  updateMistakeStatus: (id: string, status: MistakeStatus) => void;
  deleteMistake: (id: string) => void;
  importStateJSON: (json: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
  // Derived helpers
  allFlashcards: Flashcard[];
  dueFlashcardsCount: number;
  openMistakesCount: number;
  getObjectiveMasteryPercent: (objectiveId: string) => number;
  getTopicMasteryPercent: (topicId: TopicId) => number;
  overallMasteryPercent: number;
  matchesTier: (tier: 'core' | 'extended') => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState(createSeedState()));
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId>('motion');
  const [activeLabId, setActiveLabId] = useState<LabId>('kinematics');
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.theme]);

  // Cmd/Ctrl+K shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const openTopic = useCallback((id: TopicId) => {
    setSelectedTopicId(id);
    setActiveView('topics');
    setMobileNavOpen(false);
  }, []);

  const openLab = useCallback((id: LabId) => {
    setActiveLabId(id);
    setActiveView('labs');
    setMobileNavOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setTierFilter = useCallback((tierFilter: TierFilter) => {
    setState((prev) => ({ ...prev, tierFilter }));
  }, []);

  const matchesTier = useCallback(
    (tier: 'core' | 'extended') => {
      if (state.tierFilter === 'all') return true;
      if (state.tierFilter === 'core') return tier === 'core';
      return true; // Extended students also sit Core content
    },
    [state.tierFilter]
  );

  const setObjectiveStatus = useCallback((objectiveId: string, status: MasteryStatus) => {
    setState((prev) => {
      const current = prev.objectiveProgress[objectiveId] ?? {
        status: 'not-started',
        attempts: 0,
        correct: 0,
        completedExamples: false,
      };
      return {
        ...prev,
        objectiveProgress: {
          ...prev.objectiveProgress,
          [objectiveId]: { ...current, status },
        },
      };
    });
  }, []);

  const toggleWorkedExampleComplete = useCallback((exampleId: string, objectiveId?: string) => {
    setState((prev) => {
      const exists = prev.completedExamples.includes(exampleId);
      const completedExamples = exists
        ? prev.completedExamples.filter((id) => id !== exampleId)
        : [...prev.completedExamples, exampleId];
      const nextProgress = { ...prev.objectiveProgress };
      if (objectiveId && !exists) {
        const cur = nextProgress[objectiveId] ?? {
          status: 'not-started',
          attempts: 0,
          correct: 0,
          completedExamples: false,
        };
        nextProgress[objectiveId] = {
          ...cur,
          completedExamples: true,
          status: cur.status === 'not-started' ? 'revising' : cur.status,
        };
      }
      return { ...prev, completedExamples, objectiveProgress: nextProgress };
    });
  }, []);

  const recordQuizAttempt = useCallback((objectiveId: string, isCorrect: boolean) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const cur = prev.objectiveProgress[objectiveId] ?? {
        status: 'not-started',
        attempts: 0,
        correct: 0,
        completedExamples: false,
      };
      const attempts = cur.attempts + 1;
      const correct = cur.correct + (isCorrect ? 1 : 0);
      const accuracy = correct / attempts;
      const autoStatus: MasteryStatus =
        attempts >= 2 && accuracy >= 0.8 ? 'confident' : attempts >= 1 ? 'revising' : cur.status;
      const isSameDay = prev.quizStats.lastStudyDate === today;

      return {
        ...prev,
        objectiveProgress: {
          ...prev.objectiveProgress,
          [objectiveId]: {
            ...cur,
            attempts,
            correct,
            status: cur.status === 'confident' && isCorrect ? 'confident' : autoStatus,
          },
        },
        quizStats: {
          totalAnswered: prev.quizStats.totalAnswered + 1,
          totalCorrect: prev.quizStats.totalCorrect + (isCorrect ? 1 : 0),
          streak: isSameDay ? prev.quizStats.streak : prev.quizStats.streak + 1,
          lastStudyDate: today,
        },
      };
    });
  }, []);

  const rateFlashcard = useCallback((cardId: string, rating: ReviewRating) => {
    setState((prev) => ({
      ...prev,
      flashcardProgress: {
        ...prev.flashcardProgress,
        [cardId]: scheduleFlashcard(cardId, prev.flashcardProgress[cardId], rating),
      },
    }));
  }, []);

  const addCustomFlashcard = useCallback((card: Omit<Flashcard, 'id' | 'isCustom'>) => {
    const id = `fc-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      customFlashcards: [{ ...card, id, isCustom: true }, ...prev.customFlashcards],
    }));
  }, []);

  const deleteCustomFlashcard = useCallback((cardId: string) => {
    setState((prev) => ({
      ...prev,
      customFlashcards: prev.customFlashcards.filter((c) => c.id !== cardId),
    }));
  }, []);

  const addPastPaper = useCallback((entry: Omit<PastPaperEntry, 'id'>) => {
    const id = `pp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({ ...prev, pastPapers: [{ ...entry, id }, ...prev.pastPapers] }));
  }, []);

  const updatePastPaper = useCallback((entry: PastPaperEntry) => {
    setState((prev) => ({
      ...prev,
      pastPapers: prev.pastPapers.map((p) => (p.id === entry.id ? entry : p)),
    }));
  }, []);

  const deletePastPaper = useCallback((id: string) => {
    setState((prev) => ({ ...prev, pastPapers: prev.pastPapers.filter((p) => p.id !== id) }));
  }, []);

  const addMistake = useCallback((entry: Omit<MistakeEntry, 'id' | 'createdAt' | 'status'>) => {
    setState((prev) => {
      // Avoid exact duplicate of same quiz question while still needing review
      if (entry.questionId && prev.mistakes.some((m) => m.questionId === entry.questionId && m.status !== 'mastered')) {
        return prev;
      }
      const id = `mk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const createdAt = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        mistakes: [{ ...entry, id, createdAt, status: 'needs-review' }, ...prev.mistakes],
      };
    });
  }, []);

  const updateMistakeStatus = useCallback((id: string, status: MistakeStatus) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
  }, []);

  const deleteMistake = useCallback((id: string) => {
    setState((prev) => ({ ...prev, mistakes: prev.mistakes.filter((m) => m.id !== id) }));
  }, []);

  const importStateJSON = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.objectiveProgress) {
        return { ok: false, error: 'Invalid backup file format.' };
      }
      const seed = createSeedState();
      setState({
        ...seed,
        ...parsed,
        objectiveProgress: parsed.objectiveProgress ?? seed.objectiveProgress,
        completedExamples: parsed.completedExamples ?? [],
        flashcardProgress: parsed.flashcardProgress ?? {},
        customFlashcards: parsed.customFlashcards ?? [],
        pastPapers: parsed.pastPapers ?? [],
        mistakes: parsed.mistakes ?? [],
        quizStats: parsed.quizStats ?? seed.quizStats,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup.' };
    }
  }, []);

  const resetDemoData = useCallback(() => {
    setState(createSeedState());
  }, []);

  const allFlashcards = useMemo(
    () => [...state.customFlashcards, ...ALL_FLASHCARDS],
    [state.customFlashcards]
  );

  const dueFlashcardsCount = useMemo(
    () => allFlashcards.filter((c) => matchesTier(c.tier) && isCardDue(state.flashcardProgress[c.id])).length,
    [allFlashcards, matchesTier, state.flashcardProgress]
  );

  const openMistakesCount = useMemo(
    () => state.mistakes.filter((m) => m.status === 'needs-review').length,
    [state.mistakes]
  );

  const getObjectiveMasteryPercent = useCallback(
    (objectiveId: string): number => {
      const p = state.objectiveProgress[objectiveId];
      if (!p) return 0;
      const base = p.status === 'confident' ? 70 : p.status === 'revising' ? 35 : 0;
      const quizBonus = p.attempts > 0 ? Math.round((p.correct / p.attempts) * 20) : 0;
      const exampleBonus = p.completedExamples ? 10 : 0;
      return Math.min(100, base + quizBonus + exampleBonus);
    },
    [state.objectiveProgress]
  );

  const getTopicMasteryPercent = useCallback(
    (topicId: TopicId): number => {
      const topic = TOPICS.find((t) => t.id === topicId);
      if (!topic) return 0;
      const objs = topic.objectives.filter((o) => matchesTier(o.tier));
      if (objs.length === 0) return 0;
      const sum = objs.reduce((acc, o) => acc + getObjectiveMasteryPercent(o.id), 0);
      return Math.round(sum / objs.length);
    },
    [getObjectiveMasteryPercent, matchesTier]
  );

  const overallMasteryPercent = useMemo(() => {
    const objs = TOPICS.flatMap((t) => t.objectives).filter((o) => matchesTier(o.tier));
    if (objs.length === 0) return 0;
    const sum = objs.reduce((acc, o) => acc + getObjectiveMasteryPercent(o.id), 0);
    return Math.round(sum / objs.length);
  }, [getObjectiveMasteryPercent, matchesTier]);

  return (
    <AppContext.Provider
      value={{
        state,
        activeView,
        setActiveView,
        selectedTopicId,
        setSelectedTopicId,
        activeLabId,
        setActiveLabId,
        commandOpen,
        setCommandOpen,
        mobileNavOpen,
        setMobileNavOpen,
        openTopic,
        openLab,
        toggleTheme,
        setTierFilter,
        setObjectiveStatus,
        toggleWorkedExampleComplete,
        recordQuizAttempt,
        rateFlashcard,
        addCustomFlashcard,
        deleteCustomFlashcard,
        addPastPaper,
        updatePastPaper,
        deletePastPaper,
        addMistake,
        updateMistakeStatus,
        deleteMistake,
        importStateJSON,
        resetDemoData,
        allFlashcards,
        dueFlashcardsCount,
        openMistakesCount,
        getObjectiveMasteryPercent,
        getTopicMasteryPercent,
        overallMasteryPercent,
        matchesTier,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
