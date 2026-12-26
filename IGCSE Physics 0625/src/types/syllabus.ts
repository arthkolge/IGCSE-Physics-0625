export type Tier = 'core' | 'extended';
export type TierFilter = 'all' | 'core' | 'extended';

export type TopicId =
  | 'motion'
  | 'forces-energy'
  | 'thermal-physics'
  | 'waves'
  | 'electricity-magnetism'
  | 'nuclear-physics'
  | 'space-physics';

export type AppView =
  | 'dashboard'
  | 'topics'
  | 'formulas'
  | 'quiz'
  | 'tracker'
  | 'flashcards'
  | 'mistakes'
  | 'labs'
  | 'revision';

export type LabId = 'kinematics' | 'circuits' | 'optics';

export type MasteryStatus = 'not-started' | 'revising' | 'confident';

export interface SyllabusObjective {
  id: string;
  code: string; // e.g., "1.2.4"
  title: string;
  summary: string;
  tier: Tier;
  keyPoints: string[];
  examinerTip?: string;
}

export interface FormulaVariable {
  symbol: string;
  name: string;
  unit: string;
  unitCategory: UnitCategoryId;
  defaultValue: number;
  min?: number;
  allowZero?: boolean;
  allowNegative?: boolean;
}

export interface FormulaSolverConfig {
  /** Given SI-converted variable values, solve for targetSymbol. */
  solve: (targetSymbol: string, values: Record<string, number>) => number | null;
  /** Human-readable rearranged equation string for the target symbol. */
  rearranged: Record<string, string>;
  /** Optional formula-specific hint shown during solving. */
  hint?: string;
}

export interface Formula {
  id: string;
  topicId: TopicId;
  name: string;
  equation: string; // Display string, e.g. "v = u + at"
  tier: Tier;
  variables: FormulaVariable[];
  unitNote?: string;
  triangle?: [string, string, string]; // optional [top, bottomLeft, bottomRight]
  solver?: FormulaSolverConfig;
  examNote?: string;
}

export interface WorkedStep {
  label: string;
  work: string;
  marks: string; // e.g., "[M1]", "[A1]", "[C1]", "[B1]"
  hint: string;
}

export interface WorkedExample {
  id: string;
  topicId: TopicId;
  objectiveCode: string;
  title: string;
  tier: Tier;
  paperStyle: 'Paper 2' | 'Paper 4' | 'Paper 6';
  totalMarks: number;
  prompt: string;
  givenData?: string[];
  steps: WorkedStep[];
  finalAnswer: string;
  examinerTrap: string;
  difficulty: 'Foundation' | 'Standard' | 'Challenging';
}

export interface MarkSchemePoint {
  id: string;
  markCode: string; // "[M1]", "[A1]", "[B1]"
  text: string;
  marks: number;
}

export interface QuizQuestion {
  id: string;
  topicId: TopicId;
  objectiveCode: string;
  tier: Tier;
  paperType: 'paper2' | 'paper4';
  marks: number;
  question: string;
  // Paper 2 (MCQ)
  options?: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctOption?: 'A' | 'B' | 'C' | 'D';
  // Paper 4 (Structured)
  expectedKeywords?: string[];
  modelAnswer?: string;
  markScheme?: MarkSchemePoint[];
  explanation: string;
  examinerTrap?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface Flashcard {
  id: string;
  topicId: TopicId;
  objectiveCode?: string;
  tier: Tier;
  front: string;
  back: string;
  hint?: string;
  isCustom?: boolean;
}

export interface TopicData {
  id: TopicId;
  syllabusNumber: string; // e.g. "1.1–1.2"
  name: string;
  shortName: string;
  description: string;
  color: string; // Tailwind color token name: blue, cyan, amber, emerald, violet, rose, indigo
  icon: string;
  hasRichContent: boolean;
  linkedLab?: LabId;
  estimatedHours: number;
  objectives: SyllabusObjective[];
  formulas: Formula[];
  workedExamples: WorkedExample[];
  quizQuestions: QuizQuestion[];
  flashcards: Flashcard[];
}

export type UnitCategoryId =
  | 'length'
  | 'time'
  | 'mass'
  | 'speed'
  | 'acceleration'
  | 'force'
  | 'energy'
  | 'power'
  | 'pressure'
  | 'current'
  | 'voltage'
  | 'resistance'
  | 'charge'
  | 'frequency'
  | 'angle'
  | 'temperature'
  | 'dimensionless';

export interface FlashcardProgress {
  cardId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: number; // epoch ms
  lastRatedAt?: number;
}

export interface PastPaperEntry {
  id: string;
  year: number;
  session: 'Feb/Mar' | 'May/Jun' | 'Oct/Nov';
  paper: string; // e.g. "Paper 22 (MCQ Ext)"
  tier: Tier;
  score: number;
  maxScore: number;
  timeMinutes?: number;
  weakTopics: TopicId[];
  notes: string;
  dateLogged: string; // YYYY-MM-DD
}

export type MistakeCause =
  | 'Concept Gap'
  | 'Unit Error'
  | 'Sig Fig / Rounding'
  | 'Formula Rearrangement'
  | 'Misread Question'
  | 'Graph Reading';

export type MistakeStatus = 'needs-review' | 'reviewed' | 'mastered';

export interface MistakeEntry {
  id: string;
  questionId?: string;
  topicId: TopicId;
  objectiveCode?: string;
  paperType: 'Paper 2' | 'Paper 4' | 'Paper 6' | 'Past Paper';
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
  cause: MistakeCause;
  lesson: string;
  status: MistakeStatus;
  createdAt: string; // YYYY-MM-DD
}

export interface ObjectiveMastery {
  status: MasteryStatus;
  attempts: number;
  correct: number;
  completedExamples: boolean;
}

export interface AppState {
  version: number;
  theme: 'light' | 'dark';
  tierFilter: TierFilter;
  objectiveProgress: Record<string, ObjectiveMastery>;
  completedExamples: string[];
  flashcardProgress: Record<string, FlashcardProgress>;
  customFlashcards: Flashcard[];
  pastPapers: PastPaperEntry[];
  mistakes: MistakeEntry[];
  quizStats: {
    totalAnswered: number;
    totalCorrect: number;
    streak: number;
    lastStudyDate: string;
  };
}
