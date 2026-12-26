import type { TopicData } from '../../types/syllabus';

export const forcesAndEnergyTopic: TopicData = {
  id: 'forces-energy',
  syllabusNumber: '1.3–1.8',
  name: 'Forces, Momentum & Energy',
  shortName: 'Forces & Energy',
  description:
    'Mass & weight, density, resultant force (F = ma), Hooke’s law, moments, momentum, kinetic & GPE energy, work, power, efficiency, and pressure.',
  color: 'emerald',
  icon: 'Compass',
  hasRichContent: false,
  estimatedHours: 9,
  objectives: [
    {
      id: 'fe-1.3.1',
      code: '1.3.1',
      title: 'Mass, Weight & Density',
      summary: 'Distinguish mass (kg) from weight (N), use W = mg and ρ = m / V.',
      tier: 'core',
      keyPoints: [
        'Weight is the gravitational force on a mass: W = mg (g ≈ 9.8 N/kg on Earth).',
        'Density ρ = m / V; unit kg/m³ or g/cm³ (1 g/cm³ = 1000 kg/m³).',
      ],
    },
    {
      id: 'fe-1.5.1',
      code: '1.5.1',
      title: 'Resultant Force, Hooke’s Law & Moments',
      summary: 'Apply F = ma, F = kx (limit of proportionality), and principle of moments.',
      tier: 'extended',
      keyPoints: [
        'F = ma where F is resultant force in N.',
        'At equilibrium: sum of clockwise moments = sum of anticlockwise moments.',
      ],
    },
    {
      id: 'fe-1.6.1',
      code: '1.6.1',
      title: 'Momentum & Impulse',
      summary: 'Use p = mv, conservation of momentum, and impulse FΔt = Δp.',
      tier: 'extended',
      keyPoints: [
        'Total momentum before collision = total momentum after (in a closed system).',
        'Crumple zones and airbags increase collision time Δt, reducing average force F.',
      ],
    },
    {
      id: 'fe-1.7.1',
      code: '1.7.1',
      title: 'Energy Stores, Work Done & Power',
      summary: 'Calculate Ek = ½mv², ΔEp = mgΔh, W = Fd, efficiency, and P = W/t.',
      tier: 'core',
      keyPoints: [
        'Energy is conserved — transferred between stores (kinetic, GPE, elastic, thermal, chemical).',
        'Efficiency = (useful energy output / total energy input) × 100%.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-fma',
      topicId: 'forces-energy',
      name: 'Newton’s Second Law',
      equation: 'F = m × a',
      tier: 'extended',
      triangle: ['F', 'm', 'a'],
      unitNote: 'm in kg, a in m/s² → F in N',
      variables: [
        { symbol: 'F', name: 'Resultant force', unit: 'N', unitCategory: 'force', defaultValue: 30, allowNegative: true },
        { symbol: 'm', name: 'Mass', unit: 'kg', unitCategory: 'mass', defaultValue: 12 },
        { symbol: 'a', name: 'Acceleration', unit: 'm/s²', unitCategory: 'acceleration', defaultValue: 2.5, allowNegative: true },
      ],
      solver: {
        rearranged: { F: 'F = m × a', m: 'm = F / a', a: 'a = F / m' },
        solve: (t, v) => (t === 'F' ? v.m * v.a : t === 'm' ? (v.a === 0 ? null : v.F / v.a) : v.m === 0 ? null : v.F / v.m),
      },
    },
    {
      id: 'f-ke',
      topicId: 'forces-energy',
      name: 'Kinetic Energy',
      equation: 'Ek = ½mv²',
      tier: 'extended',
      unitNote: 'm in kg, v in m/s → Ek in J',
      variables: [
        { symbol: 'Ek', name: 'Kinetic energy', unit: 'J', unitCategory: 'energy', defaultValue: 200 },
        { symbol: 'm', name: 'Mass', unit: 'kg', unitCategory: 'mass', defaultValue: 4 },
        { symbol: 'v', name: 'Speed', unit: 'm/s', unitCategory: 'speed', defaultValue: 10 },
      ],
      solver: {
        rearranged: { Ek: 'Ek = 0.5 × m × v²', m: 'm = 2Ek / v²', v: 'v = √(2Ek / m)' },
        solve: (t, v) => {
          if (t === 'Ek') return 0.5 * v.m * v.v * v.v;
          if (t === 'm') return v.v === 0 ? null : (2 * v.Ek) / (v.v * v.v);
          return v.m <= 0 || v.Ek < 0 ? null : Math.sqrt((2 * v.Ek) / v.m);
        },
      },
    },
    {
      id: 'f-pressure',
      topicId: 'forces-energy',
      name: 'Pressure',
      equation: 'p = F / A',
      tier: 'core',
      triangle: ['F', 'p', 'A'],
      unitNote: 'F in N, A in m² → p in Pa',
      variables: [
        { symbol: 'p', name: 'Pressure', unit: 'Pa', unitCategory: 'pressure', defaultValue: 500 },
        { symbol: 'F', name: 'Force', unit: 'N', unitCategory: 'force', defaultValue: 250 },
        { symbol: 'A', name: 'Area', unit: 'm²', unitCategory: 'dimensionless', defaultValue: 0.5 },
      ],
      solver: {
        rearranged: { p: 'p = F / A', F: 'F = p × A', A: 'A = F / p' },
        solve: (t, v) => (t === 'p' ? (v.A === 0 ? null : v.F / v.A) : t === 'F' ? v.p * v.A : v.p === 0 ? null : v.F / v.p),
      },
    },
  ],
  workedExamples: [],
  quizQuestions: [],
  flashcards: [
    {
      id: 'fc-fe-1',
      topicId: 'forces-energy',
      objectiveCode: '1.6.1',
      tier: 'extended',
      front: 'How do seatbelts and airbags reduce injury in a collision?',
      back: 'They increase the stopping time Δt for the same change in momentum Δp. Since F = Δp / Δt, the average force on the passenger decreases.',
    },
  ],
};
