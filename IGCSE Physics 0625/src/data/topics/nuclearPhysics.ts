import type { TopicData } from '../../types/syllabus';

export const nuclearPhysicsTopic: TopicData = {
  id: 'nuclear-physics',
  syllabusNumber: '5.1–5.2',
  name: 'Nuclear Physics',
  shortName: 'Nuclear',
  description:
    'Nuclear model of the atom, isotopes, fission & fusion, alpha/beta/gamma emissions, radioactive decay equations, half-life, and safety precautions.',
  color: 'violet',
  icon: 'Atom',
  hasRichContent: false,
  estimatedHours: 5,
  objectives: [
    {
      id: 'nuc-5.1.1',
      code: '5.1.1',
      title: 'Atomic Structure & Isotopes',
      summary: 'Use nuclide notation (A, Z), explain alpha scattering evidence, and compare fission vs. fusion.',
      tier: 'core',
      keyPoints: [
        'Proton number Z = atomic number; Nucleon number A = protons + neutrons.',
        'Isotopes share the same proton number Z but differ in neutron number.',
      ],
    },
    {
      id: 'nuc-5.2.1',
      code: '5.2.1',
      title: 'Alpha, Beta & Gamma Radiation',
      summary: 'Compare nature, charge, ionising power, penetrating power, and deflection in fields.',
      tier: 'extended',
      keyPoints: [
        'α (⁴₂He): high ionising, stopped by paper. β⁻ (⁰₋₁e): medium, stopped by ~5 mm Al. γ: low ionising, reduced by thick lead.',
      ],
    },
    {
      id: 'nuc-5.2.3',
      code: '5.2.3',
      title: 'Half-Life & Decay Curves',
      summary: 'Define half-life and subtract background radiation before plotting or calculating half-lives.',
      tier: 'core',
      keyPoints: [
        'Half-life = time for half the unstable nuclei to decay (or corrected count rate to halve).',
      ],
    },
  ],
  formulas: [],
  workedExamples: [],
  quizQuestions: [],
  flashcards: [
    {
      id: 'fc-nuc-1',
      topicId: 'nuclear-physics',
      objectiveCode: '5.2.3',
      tier: 'core',
      front: 'What must you always subtract before calculating half-life from a GM-tube count rate?',
      back: 'Background radiation count rate (giving the corrected count rate).',
    },
  ],
};
