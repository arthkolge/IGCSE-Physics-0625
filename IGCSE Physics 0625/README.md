# IGCSE Physics (0625) Studio

A feature-rich, responsive React + TypeScript + Tailwind CSS web application for Cambridge IGCSE Physics (0625 Core & Extended) revision, practice, and interactive simulation — persisted entirely in browser `localStorage`.

## Features

- **Topic Hub**: All 7 requested syllabus areas (Motion, Forces & Energy, Thermal Physics, Waves, Electricity & Magnetism, Nuclear Physics, Space Physics) with global Core / Extended toggles and per-objective mastery bars.
- **Rich Starter Data**: **Motion**, **Waves**, and **Electricity & Magnetism** ship with complete objectives, formulas, step-by-step mark-scheme worked examples, examiner traps, Paper 2/4 quiz questions, and flashcards. Remaining topics are cleanly scaffolded under `src/data/topics/`.
- **Interactive Formula Sheet & Solver**: Pick the unknown variable, enter values with live unit dropdowns, inspect the rearranged equation, convert SI units, and verify your own answer against Cambridge 2–3 s.f. rules.
- **Timed Exam Quiz**: Paper 2 MCQ & Paper 4 structured self-grading checklist (`[M1]`, `[A1]`, `[B1]`), countdown timer, instant explanations, and auto-logging of missed questions to the Mistake Notebook.
- **Past-Paper Tracker**: Log year, session, paper, tier, score, and weak topics with an SVG score trend chart, grade-boundary indicator, weak-topic breakdown, and CSV export.
- **Spaced-Repetition Flashcards**: SM-2 scheduling (Again / Hard / Good / Easy), keyboard shortcuts (`Space`, `1–4`), flip animation, and custom card creation.
- **Mistake Notebook**: Track missed questions with root cause tags, review statuses, manual logging, and print support.
- **Three Interactive Physics Labs (SVG)**:
  - **Kinematics Graph Builder**: Drag *v–t* points, toggle area shading, inspect integrated *s–t* graph, animate a cart along the track, and complete an exam challenge.
  - **Circuit Simulator**: Series, Parallel, and Mixed topologies with Ohm's law readouts, animated conventional/electron current flow, meter-placement safety checks, and *I–V* curves.
  - **Ray-Optics Explorer**: Converging/diverging lenses & concave/convex mirrors with draggable object, 3 principal rays, lens/mirror equation readout, and optical application matching.
- **UX & Polish**: Light/dark mode, `Cmd/Ctrl + K` command search palette, JSON backup/restore, Markdown export, and print-ready A4 revision sheets.

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Adding Remaining Syllabus Topics

Each topic lives in its own module inside `src/data/topics/`:
- `forcesAndEnergy.ts`
- `thermalPhysics.ts`
- `nuclearPhysics.ts`
- `spacePhysics.ts`

Populate `objectives`, `formulas`, `workedExamples`, `quizQuestions`, and `flashcards`, then flip `hasRichContent: true`. Every view (Topic Hub, Formulas, Quiz, Flashcards, Command Search, Revision Sheet) registers the new content automatically via `src/data/topics/index.ts`.
