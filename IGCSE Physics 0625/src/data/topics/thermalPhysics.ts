import type { TopicData } from '../../types/syllabus';

export const thermalPhysicsTopic: TopicData = {
  id: 'thermal-physics',
  syllabusNumber: '2.1–2.3',
  name: 'Thermal Physics',
  shortName: 'Thermal',
  description:
    'Particle model of solids/liquids/gases, gas laws (Boyle’s law), specific heat capacity, evaporation, conduction, convection, and infrared radiation.',
  color: 'rose',
  icon: 'Flame',
  hasRichContent: false,
  estimatedHours: 6,
  objectives: [
    {
      id: 'th-2.1.1',
      code: '2.1.1',
      title: 'Kinetic Particle Model & Pressure',
      summary: 'Explain states of matter, Brownian motion, absolute zero (−273 °C), and gas pressure using particle collisions.',
      tier: 'core',
      keyPoints: [
        'Temperature in kelvin: T(K) = θ(°C) + 273.',
        'Gas pressure arises from particles colliding with container walls and changing momentum.',
      ],
    },
    {
      id: 'th-2.2.2',
      code: '2.2.2',
      title: 'Specific Heat Capacity (c = ΔE / mΔθ)',
      summary: 'Define specific heat capacity and plan an experiment to measure c for a metal block or liquid.',
      tier: 'extended',
      keyPoints: [
        'c is the energy required per unit mass per unit temperature rise (J / (kg °C)).',
        'Insulate the block to reduce thermal energy losses to the surroundings.',
      ],
    },
    {
      id: 'th-2.3.1',
      code: '2.3.1',
      title: 'Conduction, Convection & Radiation',
      summary: 'Compare energy transfer mechanisms and explain good/poor emitters and absorbers of IR.',
      tier: 'core',
      keyPoints: [
        'Dull black surfaces are the best emitters and absorbers of IR; shiny white/silver surfaces are the worst.',
        'Convection occurs only in fluids (liquids & gases) due to density changes.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-shc',
      topicId: 'thermal-physics',
      name: 'Specific Heat Capacity',
      equation: 'ΔE = m × c × Δθ',
      tier: 'extended',
      unitNote: 'm in kg, c in J/(kg °C), Δθ in °C or K → ΔE in J',
      variables: [
        { symbol: 'E', name: 'Thermal energy (ΔE)', unit: 'J', unitCategory: 'energy', defaultValue: 8400 },
        { symbol: 'm', name: 'Mass', unit: 'kg', unitCategory: 'mass', defaultValue: 0.2 },
        { symbol: 'c', name: 'Specific heat capacity', unit: 'J/(kg·°C)', unitCategory: 'dimensionless', defaultValue: 4200 },
        { symbol: 'Δθ', name: 'Temp. change', unit: '°C', unitCategory: 'dimensionless', defaultValue: 10 },
      ],
      solver: {
        rearranged: { E: 'ΔE = m × c × Δθ', m: 'm = ΔE / (c × Δθ)', c: 'c = ΔE / (m × Δθ)', 'Δθ': 'Δθ = ΔE / (m × c)' },
        solve: (t, v) => {
          if (t === 'E') return v.m * v.c * v['Δθ'];
          if (t === 'm') return v.c * v['Δθ'] === 0 ? null : v.E / (v.c * v['Δθ']);
          if (t === 'c') return v.m * v['Δθ'] === 0 ? null : v.E / (v.m * v['Δθ']);
          return v.m * v.c === 0 ? null : v.E / (v.m * v.c);
        },
      },
    },
  ],
  workedExamples: [],
  quizQuestions: [],
  flashcards: [
    {
      id: 'fc-th-1',
      topicId: 'thermal-physics',
      objectiveCode: '2.1.1',
      tier: 'extended',
      front: 'State Boyle’s law for a fixed mass of gas at constant temperature.',
      back: 'p₁V₁ = p₂V₂ (pressure is inversely proportional to volume).',
    },
  ],
};
