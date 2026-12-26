import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Layers, Plus, RotateCw, Trash2 } from 'lucide-react';
import { TOPICS, TOPIC_MAP } from '../../data/topics';
import type { Tier, TopicId } from '../../types/syllabus';
import { useApp } from '../../context/AppContext';
import { isCardDue, previewNextInterval, type ReviewRating } from '../../utils/sm2';
import { TierBadge } from '../common/TierBadge';

export const FlashcardsView: React.FC = () => {
  const {
    allFlashcards,
    state,
    matchesTier,
    rateFlashcard,
    addCustomFlashcard,
    deleteCustomFlashcard,
  } = useApp();

  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [studyAll, setStudyAll] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [showCreator, setShowCreator] = useState(false);

  // Creator form
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newTopic, setNewTopic] = useState<TopicId>('motion');
  const [newTier, setNewTier] = useState<Tier>('core');

  const deck = useMemo(() => {
    return allFlashcards.filter((c) => {
      if (!matchesTier(c.tier)) return false;
      if (topicFilter !== 'all' && c.topicId !== topicFilter) return false;
      if (studyAll) return true;
      return isCardDue(state.flashcardProgress[c.id]);
    });
  }, [allFlashcards, matchesTier, topicFilter, studyAll, state.flashcardProgress]);

  const currentCard = deck[0];
  const currentProgress = currentCard ? state.flashcardProgress[currentCard.id] : undefined;

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return;
    rateFlashcard(currentCard.id, rating);
    setFlipped(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (!currentCard) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        if (e.key === '2') handleRate('hard');
        if (e.key === '3') handleRate('good');
        if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    addCustomFlashcard({
      topicId: newTopic,
      tier: newTier,
      front: newFront.trim(),
      back: newBack.trim(),
    });
    setNewFront('');
    setNewBack('');
    setShowCreator(false);
  };

  const ratings: { id: ReviewRating; label: string; key: string; cls: string }[] = [
    { id: 'again', label: 'Again', key: '1', cls: 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300' },
    { id: 'hard', label: 'Hard', key: '2', cls: 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300' },
    { id: 'good', label: 'Good', key: '3', cls: 'border-brand-300 bg-brand-50 text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-300' },
    { id: 'easy', label: 'Easy', key: '4', cls: 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300' },
  ];

  return (
    <div className="animate-fade-in mx-auto max-w-2xl space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value as TopicId | 'all');
              setFlipped(false);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">All Topics</option>
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortName}
              </option>
            ))}
          </select>
          <button
            onClick={() => setStudyAll((s) => !s)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              studyAll
                ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {studyAll ? 'Showing All Cards' : 'Due Cards Only'}
          </button>
        </div>

        <button
          onClick={() => setShowCreator((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Card
        </button>
      </div>

      {/* Custom Flashcard Form */}
      {showCreator && (
        <form
          onSubmit={handleCreate}
          className="animate-fade-in space-y-3 rounded-2xl border border-brand-200 bg-white p-5 shadow-card dark:border-brand-500/30 dark:bg-slate-900"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create Custom Flashcard</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value as TopicId)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              value={newTier}
              onChange={(e) => setNewTier(e.target.value as Tier)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="core">Core</option>
              <option value="extended">Extended</option>
            </select>
          </div>
          <input
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="Front (Question / Prompt)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <textarea
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            rows={2}
            placeholder="Back (Model answer / Definition)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreator(false)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Save Card
            </button>
          </div>
        </form>
      )}

      {/* Active Flashcard */}
      {currentCard ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Layers className="h-3.5 w-3.5 text-brand-500" />
              {deck.length} card{deck.length !== 1 ? 's' : ''} remaining in queue
            </span>
            <span className="hidden sm:inline">Space to flip · 1–4 to rate</span>
          </div>

          <div
            className="perspective-1000 h-72 w-full cursor-pointer sm:h-80"
            onClick={() => setFlipped((f) => !f)}
          >
            <div
              className={`transform-style-3d relative h-full w-full transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:shadow-card-dark">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {TOPIC_MAP[currentCard.topicId].shortName}
                    </span>
                    <TierBadge tier={currentCard.tier} compact />
                  </div>
                  {currentCard.isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCustomFlashcard(currentCard.id);
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                      title="Delete custom card"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="my-auto text-center">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Question</div>
                  <p className="mt-3 text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-white">
                    {currentCard.front}
                  </p>
                  {currentCard.hint && (
                    <p className="mt-3 text-xs italic text-slate-400">Hint: {currentCard.hint}</p>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  Tap card or press Space to reveal answer
                </div>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-7 shadow-card dark:border-brand-500/40 dark:from-brand-950/60 dark:to-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                    Answer
                  </span>
                  {currentProgress && (
                    <span className="font-mono text-[10px] text-slate-500">
                      EF {currentProgress.easeFactor} · Rep {currentProgress.repetitions}
                    </span>
                  )}
                </div>
                <div className="my-auto whitespace-pre-wrap text-center text-base font-semibold leading-relaxed text-slate-900 sm:text-lg dark:text-slate-100">
                  {currentCard.back}
                </div>
                <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                  How well did you recall this?
                </div>
              </div>
            </div>
          </div>

          {/* SM-2 Rating Buttons */}
          {flipped && (
            <div className="animate-fade-in grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ratings.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleRate(r.id)}
                  className={`rounded-xl border px-3 py-2.5 text-center transition ${r.cls}`}
                >
                  <div className="text-xs font-bold">
                    {r.label} <span className="font-mono opacity-60">[{r.key}]</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] opacity-80">
                    {previewNextInterval(currentProgress, r.id)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-10 text-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h3 className="mt-3 text-lg font-extrabold text-emerald-900 dark:text-emerald-200">
            All caught up!
          </h3>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300/80">
            You’ve reviewed every due card in this filter. Come back tomorrow or cram all cards now.
          </p>
          <button
            onClick={() => setStudyAll(true)}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Practice All Cards Anyway
          </button>
        </div>
      )}
    </div>
  );
};
