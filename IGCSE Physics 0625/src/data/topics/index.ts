import type { Flashcard, Formula, QuizQuestion, TopicData, TopicId, WorkedExample } from '../../types/syllabus';
import { motionTopic } from './motion';
import { forcesAndEnergyTopic } from './forcesAndEnergy';
import { thermalPhysicsTopic } from './thermalPhysics';
import { wavesTopic } from './waves';
import { electricityTopic } from './electricity';
import { nuclearPhysicsTopic } from './nuclearPhysics';
import { spacePhysicsTopic } from './spacePhysics';

/**
 * Modular Syllabus Registry
 * To expand a remaining topic, simply populate its file in `src/data/topics/`
 * and set `hasRichContent: true`. Every view (Hub, Formulas, Quiz, Flashcards,
 * Command Search, Revision Sheet) picks it up automatically.
 */
export const TOPICS: TopicData[] = [
  motionTopic,
  forcesAndEnergyTopic,
  thermalPhysicsTopic,
  wavesTopic,
  electricityTopic,
  nuclearPhysicsTopic,
  spacePhysicsTopic,
];

export const TOPIC_MAP: Record<TopicId, TopicData> = TOPICS.reduce((acc, t) => {
  acc[t.id] = t;
  return acc;
}, {} as Record<TopicId, TopicData>);

export const ALL_FORMULAS: Formula[] = TOPICS.flatMap((t) => t.formulas);
export const ALL_WORKED_EXAMPLES: WorkedExample[] = TOPICS.flatMap((t) => t.workedExamples);
export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = TOPICS.flatMap((t) => t.quizQuestions);
export const ALL_FLASHCARDS: Flashcard[] = TOPICS.flatMap((t) => t.flashcards);

export function getTopicColorClasses(color: string) {
  switch (color) {
    case 'blue':
      return {
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
        border: 'border-blue-200 dark:border-blue-500/30',
        bar: 'bg-blue-500',
        badge: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
      };
    case 'cyan':
      return {
        bg: 'bg-cyan-50 dark:bg-cyan-500/10',
        text: 'text-cyan-600 dark:text-cyan-400',
        border: 'border-cyan-200 dark:border-cyan-500/30',
        bar: 'bg-cyan-500',
        badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300',
      };
    case 'amber':
      return {
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-200 dark:border-amber-500/30',
        bar: 'bg-amber-500',
        badge: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
      };
    case 'emerald':
      return {
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-200 dark:border-emerald-500/30',
        bar: 'bg-emerald-500',
        badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
      };
    case 'rose':
      return {
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        border: 'border-rose-200 dark:border-rose-500/30',
        bar: 'bg-rose-500',
        badge: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
      };
    case 'violet':
      return {
        bg: 'bg-violet-50 dark:bg-violet-500/10',
        text: 'text-violet-600 dark:text-violet-400',
        border: 'border-violet-200 dark:border-violet-500/30',
        bar: 'bg-violet-500',
        badge: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
      };
    default:
      return {
        bg: 'bg-indigo-50 dark:bg-indigo-500/10',
        text: 'text-indigo-600 dark:text-indigo-400',
        border: 'border-indigo-200 dark:border-indigo-500/30',
        bar: 'bg-indigo-500',
        badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
      };
  }
}
