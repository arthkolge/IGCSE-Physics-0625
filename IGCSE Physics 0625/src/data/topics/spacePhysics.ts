import type { TopicData } from '../../types/syllabus';

export const spacePhysicsTopic: TopicData = {
  id: 'space-physics',
  syllabusNumber: '6.1–6.2',
  name: 'Space Physics',
  shortName: 'Space',
  description:
    'Earth’s motion & seasons, Solar System & orbital speed, life cycle of stars, redshift, Big Bang theory, and Hubble’s law.',
  color: 'indigo',
  icon: 'Orbit',
  hasRichContent: false,
  estimatedHours: 4,
  objectives: [
    {
      id: 'sp-6.1.1',
      code: '6.1.1',
      title: 'Earth, Solar System & Orbital Speed',
      summary: 'Explain day/night, seasons, lunar phases, and calculate orbital speed v = 2πr / T.',
      tier: 'core',
      keyPoints: [
        'Seasons are caused by the 23.5° tilt of Earth’s axis as it orbits the Sun — NOT distance to the Sun.',
      ],
    },
    {
      id: 'sp-6.2.1',
      code: '6.2.1',
      title: 'Stars, Redshift & Hubble’s Law',
      summary: 'Describe stellar evolution, Big Bang CMBR evidence, and apply H₀ = v / d.',
      tier: 'extended',
      keyPoints: [
        'Redshift shows distant galaxies are receding — wavelength shifts towards the red end of the spectrum.',
        'H₀ ≈ 2.2 × 10⁻¹⁸ s⁻¹; age of the Universe ≈ 1 / H₀ ≈ 13.8 billion years.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-orbital',
      topicId: 'space-physics',
      name: 'Orbital Speed',
      equation: 'v = 2πr / T',
      tier: 'core',
      unitNote: 'r in m, T in s → v in m/s',
      variables: [
        { symbol: 'v', name: 'Orbital speed', unit: 'm/s', unitCategory: 'speed', defaultValue: 29780 },
        { symbol: 'r', name: 'Orbital radius', unit: 'm', unitCategory: 'length', defaultValue: 1.496e11 },
        { symbol: 'T', name: 'Orbital period', unit: 's', unitCategory: 'time', defaultValue: 3.156e7 },
      ],
      solver: {
        rearranged: { v: 'v = 2πr / T', r: 'r = vT / (2π)', T: 'T = 2πr / v' },
        solve: (t, v) =>
          t === 'v'
            ? v.T === 0
              ? null
              : (2 * Math.PI * v.r) / v.T
            : t === 'r'
            ? (v.v * v.T) / (2 * Math.PI)
            : v.v === 0
            ? null
            : (2 * Math.PI * v.r) / v.v,
      },
    },
  ],
  workedExamples: [],
  quizQuestions: [],
  flashcards: [],
};
