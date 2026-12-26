import type { TopicData } from '../../types/syllabus';

export const electricityTopic: TopicData = {
  id: 'electricity-magnetism',
  syllabusNumber: '4.1–4.5',
  name: 'Electricity & Magnetism',
  shortName: 'Electricity',
  description:
    'Current, charge, EMF and p.d., Ohm’s law, series & parallel circuits, electrical power & energy, safety, magnetism, and electromagnetic induction.',
  color: 'amber',
  icon: 'Zap',
  hasRichContent: true,
  linkedLab: 'circuits',
  estimatedHours: 8,
  objectives: [
    {
      id: 'elc-4.2.1',
      code: '4.2.1',
      title: 'Electric Charge, Current & I = Q / t',
      summary: 'Define electric current as the rate of flow of charge and distinguish conventional current from electron flow.',
      tier: 'core',
      keyPoints: [
        'I = Q / t (1 A = 1 C/s).',
        'Conventional current flows from positive (+) to negative (−); electrons flow from negative (−) to positive (+).',
        'An ammeter has very low resistance and is ALWAYS connected in series.',
      ],
    },
    {
      id: 'elc-4.2.2',
      code: '4.2.2',
      title: 'EMF, Potential Difference & Resistance',
      summary: 'Define EMF and p.d. as energy transferred per unit charge and apply Ohm’s law V = IR.',
      tier: 'extended',
      keyPoints: [
        'EMF (E) = work done by source in driving unit charge around a complete circuit (W / Q).',
        'p.d. (V) = work done by unit charge passing through a component (W / Q).',
        'A voltmeter has very high resistance and is ALWAYS connected in parallel across a component.',
        'For an ohmic resistor at constant temperature, current is directly proportional to p.d. (V = IR).',
      ],
      examinerTip: 'In a filament lamp, resistance increases as temperature rises — the V–I graph curves, so it is non-ohmic.',
    },
    {
      id: 'elc-4.3.1',
      code: '4.3.1',
      title: 'Series & Parallel Circuits',
      summary: 'Calculate combined resistance, currents, and potential differences in series and parallel networks.',
      tier: 'extended',
      keyPoints: [
        'Series: current is the same everywhere; V_total = V₁ + V₂; R_total = R₁ + R₂.',
        'Parallel: p.d. is the same across each branch; I_total = I₁ + I₂; 1/R_total = 1/R₁ + 1/R₂.',
        'Adding a resistor in parallel ALWAYS decreases the total combined resistance (less than the smallest branch).',
      ],
    },
    {
      id: 'elc-4.2.4',
      code: '4.2.4',
      title: 'Electrical Power & Energy',
      summary: 'Use P = IV = I²R = V²/R and E = IVt, and calculate kWh energy costs.',
      tier: 'extended',
      keyPoints: [
        'P = I × V (watts, W) and E = I × V × t (joules, J).',
        'Also P = I²R and P = V²/R (useful when either V or I is unknown).',
        '1 kWh = 1000 W × 3600 s = 3.6 MJ.',
      ],
    },
    {
      id: 'elc-4.4.1',
      code: '4.4.1',
      title: 'Electrical Safety (Fuses, Earthing & Circuit Breakers)',
      summary: 'Explain how fuses, RCDs, double insulation, and earth wires protect users and prevent fires.',
      tier: 'core',
      keyPoints: [
        'Fuse and switch must ALWAYS be placed in the LIVE wire.',
        'Choose a fuse rating slightly above the normal operating current (e.g., 5 A fuse for 3.2 A appliance).',
        'Earth wire provides a low-resistance path to ground if the metal casing becomes live, blowing the fuse.',
      ],
    },
    {
      id: 'elc-4.5.1',
      code: '4.5.1',
      title: 'Electromagnetic Induction & Transformers',
      summary: 'Describe how a changing magnetic field induces EMF and apply Vp/Vs = Np/Ns.',
      tier: 'extended',
      keyPoints: [
        'An EMF is induced whenever a conductor cuts magnetic field lines (or magnetic flux through a coil changes).',
        'Transformers only work with alternating current (a.c.) because a constantly changing magnetic field is required.',
        'Vp / Vs = Np / Ns, and for a 100% efficient transformer: Vp × Ip = Vs × Is.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-ohms-law',
      topicId: 'electricity-magnetism',
      name: 'Ohm’s Law',
      equation: 'V = I × R',
      tier: 'core',
      triangle: ['V', 'I', 'R'],
      unitNote: 'I in A, R in Ω → V in V',
      variables: [
        { symbol: 'V', name: 'Potential difference', unit: 'V', unitCategory: 'voltage', defaultValue: 12 },
        { symbol: 'I', name: 'Current', unit: 'A', unitCategory: 'current', defaultValue: 2 },
        { symbol: 'R', name: 'Resistance', unit: 'Ω', unitCategory: 'resistance', defaultValue: 6 },
      ],
      solver: {
        rearranged: {
          V: 'V = I × R',
          I: 'I = V / R',
          R: 'R = V / I',
        },
        solve: (target, val) => {
          if (target === 'V') return val.I * val.R;
          if (target === 'I') return val.R === 0 ? null : val.V / val.R;
          if (target === 'R') return val.I === 0 ? null : val.V / val.I;
          return null;
        },
      },
    },
    {
      id: 'f-charge',
      topicId: 'electricity-magnetism',
      name: 'Charge & Current',
      equation: 'Q = I × t',
      tier: 'core',
      triangle: ['Q', 'I', 't'],
      unitNote: 'I in A, t in s → Q in C (coulombs)',
      variables: [
        { symbol: 'Q', name: 'Charge', unit: 'C', unitCategory: 'charge', defaultValue: 120 },
        { symbol: 'I', name: 'Current', unit: 'A', unitCategory: 'current', defaultValue: 0.5 },
        { symbol: 't', name: 'Time', unit: 's', unitCategory: 'time', defaultValue: 240 },
      ],
      solver: {
        rearranged: {
          Q: 'Q = I × t',
          I: 'I = Q / t',
          t: 't = Q / I',
        },
        solve: (target, val) => {
          if (target === 'Q') return val.I * val.t;
          if (target === 'I') return val.t === 0 ? null : val.Q / val.t;
          if (target === 't') return val.I === 0 ? null : val.Q / val.I;
          return null;
        },
      },
    },
    {
      id: 'f-elec-power',
      topicId: 'electricity-magnetism',
      name: 'Electrical Power',
      equation: 'P = I × V',
      tier: 'extended',
      triangle: ['P', 'I', 'V'],
      unitNote: 'I in A, V in V → P in W',
      examNote: 'Also remember P = I²R and P = V²/R.',
      variables: [
        { symbol: 'P', name: 'Power', unit: 'W', unitCategory: 'power', defaultValue: 60 },
        { symbol: 'I', name: 'Current', unit: 'A', unitCategory: 'current', defaultValue: 0.25 },
        { symbol: 'V', name: 'Voltage', unit: 'V', unitCategory: 'voltage', defaultValue: 240 },
      ],
      solver: {
        rearranged: {
          P: 'P = I × V',
          I: 'I = P / V',
          V: 'V = P / I',
        },
        solve: (target, val) => {
          if (target === 'P') return val.I * val.V;
          if (target === 'I') return val.V === 0 ? null : val.P / val.V;
          if (target === 'V') return val.I === 0 ? null : val.P / val.I;
          return null;
        },
      },
    },
    {
      id: 'f-elec-energy',
      topicId: 'electricity-magnetism',
      name: 'Electrical Energy Transferred',
      equation: 'E = I × V × t',
      tier: 'extended',
      unitNote: 'I in A, V in V, t in s → E in J',
      variables: [
        { symbol: 'E', name: 'Energy', unit: 'J', unitCategory: 'energy', defaultValue: 7200 },
        { symbol: 'I', name: 'Current', unit: 'A', unitCategory: 'current', defaultValue: 2 },
        { symbol: 'V', name: 'Voltage', unit: 'V', unitCategory: 'voltage', defaultValue: 12 },
        { symbol: 't', name: 'Time', unit: 's', unitCategory: 'time', defaultValue: 300 },
      ],
      solver: {
        rearranged: {
          E: 'E = I × V × t',
          I: 'I = E / (V × t)',
          V: 'V = E / (I × t)',
          t: 't = E / (I × V)',
        },
        solve: (target, val) => {
          if (target === 'E') return val.I * val.V * val.t;
          if (target === 'I') return val.V * val.t === 0 ? null : val.E / (val.V * val.t);
          if (target === 'V') return val.I * val.t === 0 ? null : val.E / (val.I * val.t);
          if (target === 't') return val.I * val.V === 0 ? null : val.E / (val.I * val.V);
          return null;
        },
      },
    },
    {
      id: 'f-parallel-r',
      topicId: 'electricity-magnetism',
      name: 'Two Resistors in Parallel',
      equation: '1/R = 1/R₁ + 1/R₂',
      tier: 'extended',
      unitNote: 'Result R is ALWAYS smaller than both R₁ and R₂',
      variables: [
        { symbol: 'R', name: 'Combined R', unit: 'Ω', unitCategory: 'resistance', defaultValue: 4 },
        { symbol: 'R₁', name: 'Resistor 1', unit: 'Ω', unitCategory: 'resistance', defaultValue: 6 },
        { symbol: 'R₂', name: 'Resistor 2', unit: 'Ω', unitCategory: 'resistance', defaultValue: 12 },
      ],
      solver: {
        rearranged: {
          R: 'R = (R₁ × R₂) / (R₁ + R₂)',
          'R₁': 'R₁ = (R × R₂) / (R₂ − R)',
          'R₂': 'R₂ = (R × R₁) / (R₁ − R)',
        },
        solve: (target, val) => {
          const r1 = val['R₁'];
          const r2 = val['R₂'];
          if (target === 'R') return r1 + r2 === 0 ? null : (r1 * r2) / (r1 + r2);
          if (target === 'R₁') return r2 - val.R <= 0 ? null : (val.R * r2) / (r2 - val.R);
          if (target === 'R₂') return r1 - val.R <= 0 ? null : (val.R * r1) / (r1 - val.R);
          return null;
        },
      },
    },
  ],
  workedExamples: [
    {
      id: 'we-elc-1',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.3.1',
      title: 'Mixed Series–Parallel Resistor Network',
      tier: 'extended',
      paperStyle: 'Paper 4',
      totalMarks: 5,
      difficulty: 'Standard',
      prompt:
        'A 12 V battery drives a 4.0 Ω resistor in series with a parallel pair of 6.0 Ω and 12 Ω resistors. Calculate (a) the total resistance, (b) the current leaving the battery, and (c) the current through the 6.0 Ω resistor.',
      givenData: ['EMF = 12 V', 'R₁ = 4.0 Ω (series)', 'R₂ = 6.0 Ω || R₃ = 12 Ω'],
      steps: [
        {
          label: 'Combine the parallel pair',
          work: 'R_p = (6.0 × 12) / (6.0 + 12) = 72 / 18 = 4.0 Ω',
          marks: '[M1]',
          hint: 'Use product-over-sum or 1/R_p = 1/6 + 1/12 = 3/12 → invert!',
        },
        {
          label: 'Add the series resistor',
          work: 'R_total = 4.0 + 4.0 = 8.0 Ω',
          marks: '[A1]',
          hint: 'Add R₁ directly to R_p.',
        },
        {
          label: 'Calculate total battery current',
          work: 'I_total = V / R_total = 12 / 8.0 = 1.5 A',
          marks: '[M1][A1]',
          hint: 'Use Ohm’s law across the entire circuit.',
        },
        {
          label: 'Find voltage across parallel pair, then branch current',
          work: 'V_p = I_total × R_p = 1.5 × 4.0 = 6.0 V  →  I₂ = V_p / R₂ = 6.0 / 6.0 = 1.0 A',
          marks: '[A1]',
          hint: 'Sanity check: I₃ = 6.0 / 12 = 0.50 A, and 1.0 + 0.50 = 1.5 A!',
        },
      ],
      finalAnswer: '(a) 8.0 Ω   (b) 1.5 A   (c) 1.0 A',
      examinerTrap:
        'A classic error is forgetting to take the reciprocal at the end of 1/R_p = 1/6 + 1/12 = 0.25 (leaving R_p = 0.25 Ω instead of 4.0 Ω!).',
    },
    {
      id: 'we-elc-2',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.2.4',
      title: 'Choosing a Safe Fuse Rating',
      tier: 'core',
      paperStyle: 'Paper 2',
      totalMarks: 2,
      difficulty: 'Foundation',
      prompt:
        'An electric kettle rated at 2.3 kW operates on the 230 V mains supply. Fuses available are 3 A, 5 A, 10 A, and 13 A. Which fuse should be fitted?',
      givenData: ['P = 2.3 kW = 2300 W', 'V = 230 V'],
      steps: [
        {
          label: 'Calculate normal operating current',
          work: 'I = P / V = 2300 / 230 = 10 A',
          marks: '[M1]',
          hint: 'Always convert kW to W first!',
        },
        {
          label: 'Select the fuse just ABOVE operating current',
          work: '10 A fuse may blow during normal startup; choose 13 A fuse in the live wire.',
          marks: '[A1]',
          hint: 'Pick the lowest standard fuse rating strictly greater than normal operating current.',
        },
      ],
      finalAnswer: '13 A fuse (connected in the live wire)',
      examinerTrap:
        'Picking the 10 A fuse fails when current slightly fluctuates or surges at switch-on; always go one rating higher.',
    },
  ],
  quizQuestions: [
    {
      id: 'q-elc-1',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.2.1',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Easy',
      question: 'How must an ammeter and a voltmeter be connected to measure current through and p.d. across a resistor?',
      options: [
        { key: 'A', text: 'Ammeter in parallel, voltmeter in series' },
        { key: 'B', text: 'Both in series' },
        { key: 'C', text: 'Ammeter in series, voltmeter in parallel' },
        { key: 'D', text: 'Both in parallel' },
      ],
      correctOption: 'C',
      explanation: 'Ammeters have very low resistance and sit in series to carry the current; voltmeters have very high resistance and sit in parallel across the component.',
    },
    {
      id: 'q-elc-2',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.3.1',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'Two identical 10 Ω resistors are connected in parallel. What is their combined resistance?',
      options: [
        { key: 'A', text: '20 Ω' },
        { key: 'B', text: '10 Ω' },
        { key: 'C', text: '5.0 Ω' },
        { key: 'D', text: '0.20 Ω' },
      ],
      correctOption: 'C',
      explanation: '1/R = 1/10 + 1/10 = 2/10 = 1/5 → R = 5.0 Ω. (For two equal resistors in parallel, simply halve the value!)',
      examinerTrap: '0.20 Ω is 1/R before inverting — a very common slip.',
    },
    {
      id: 'q-elc-3',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.2.1',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'A current of 250 mA flows through an LED for 4.0 minutes. How much electric charge passes through it?',
      options: [
        { key: 'A', text: '1.0 C' },
        { key: 'B', text: '60 C' },
        { key: 'C', text: '1000 C' },
        { key: 'D', text: '60 000 C' },
      ],
      correctOption: 'B',
      explanation: 'Convert both units to SI: I = 0.250 A, t = 4.0 × 60 = 240 s. Q = I × t = 0.250 × 240 = 60 C.',
      examinerTrap: 'Forgetting to convert mA to A OR minutes to seconds produces 1.0 C or 60 000 C.',
    },
    {
      id: 'q-elc-4',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.4.1',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Easy',
      question: 'In a mains plug, in which wire must the fuse and on/off switch be connected?',
      options: [
        { key: 'A', text: 'Neutral wire' },
        { key: 'B', text: 'Earth wire' },
        { key: 'C', text: 'Live wire' },
        { key: 'D', text: 'Any wire gives identical protection' },
      ],
      correctOption: 'C',
      explanation: 'Placing the switch and fuse in the live wire ensures that when opened or blown, the appliance is completely disconnected from the high-voltage live supply.',
    },
    {
      id: 'q-elc-5',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.5.1',
      tier: 'extended',
      paperType: 'paper4',
      marks: 3,
      difficulty: 'Hard',
      question:
        'A step-down transformer has 1200 turns on the primary coil and 60 turns on the secondary coil. The primary is connected to 240 V a.c. Calculate the secondary voltage, and explain why the transformer does not work with a d.c. battery.',
      expectedKeywords: ['12', 'changing magnetic field', 'induction', 'a.c.', 'd.c.'],
      modelAnswer:
        'Vp/Vs = Np/Ns → Vs = 240 × (60 / 1200) = 12 V.\nA direct current (d.c.) produces a steady, unchanging magnetic field in the iron core. Since electromagnetic induction requires a changing magnetic field cutting the secondary coil, no EMF is induced.',
      markScheme: [
        { id: 'ms-e5-1', markCode: '[M1]', text: 'Substitutes into Vp/Vs = Np/Ns correctly', marks: 1 },
        { id: 'ms-e5-2', markCode: '[A1]', text: 'Secondary voltage Vs = 12 V', marks: 1 },
        { id: 'ms-e5-3', markCode: '[B1]', text: 'States d.c. gives constant magnetic field; changing field needed to induce EMF', marks: 1 },
      ],
      explanation: 'Always link transformers to a *changing* magnetic field in the soft-iron core.',
    },
  ],
  flashcards: [
    {
      id: 'fc-elc-1',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.2.1',
      tier: 'core',
      front: 'Direction of conventional current vs. electron flow?',
      back: 'Conventional current: + to −.\nElectron flow: − to +.',
    },
    {
      id: 'fc-elc-2',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.3.1',
      tier: 'extended',
      front: 'What happens to total resistance when you add another resistor in PARALLEL?',
      back: 'Total resistance ALWAYS decreases — it becomes smaller than the smallest individual branch resistor.',
    },
    {
      id: 'fc-elc-3',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.2.2',
      tier: 'extended',
      front: 'Why does a filament lamp not obey Ohm’s law?',
      back: 'As current rises, the filament heats up; its resistance increases, so the V–I curve flattens (I is not proportional to V).',
    },
    {
      id: 'fc-elc-4',
      topicId: 'electricity-magnetism',
      objectiveCode: '4.5.1',
      tier: 'extended',
      front: 'Why must transformers use alternating current (a.c.)?',
      back: 'Only a.c. produces a continuously changing magnetic field in the soft-iron core needed to induce an EMF in the secondary coil.',
    },
  ],
};
