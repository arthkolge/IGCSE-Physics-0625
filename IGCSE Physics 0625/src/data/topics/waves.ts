import type { TopicData } from '../../types/syllabus';

export const wavesTopic: TopicData = {
  id: 'waves',
  syllabusNumber: '3.1–3.4',
  name: 'Waves, Light & Sound',
  shortName: 'Waves',
  description:
    'Transverse and longitudinal waves, reflection, refraction, Snell’s law, total internal reflection, thin converging/diverging lenses, EM spectrum, and sound.',
  color: 'cyan',
  icon: 'Waves',
  hasRichContent: true,
  linkedLab: 'optics',
  estimatedHours: 7,
  objectives: [
    {
      id: 'wav-3.1.1',
      code: '3.1.1',
      title: 'General Wave Properties',
      summary: 'Define amplitude, wavelength, frequency, period, and distinguish transverse vs. longitudinal waves.',
      tier: 'core',
      keyPoints: [
        'Waves transfer energy without transferring matter.',
        'Transverse: oscillations perpendicular to energy transfer (e.g., light, water ripples, EM waves).',
        'Longitudinal: oscillations parallel to energy transfer, with compressions and rarefactions (e.g., sound).',
      ],
    },
    {
      id: 'wav-3.1.2',
      code: '3.1.2',
      title: 'Wave Speed Equation & Diffraction',
      summary: 'Use v = fλ and describe how waves diffract around edges and through gaps.',
      tier: 'extended',
      keyPoints: [
        'v = f × λ (speed = frequency × wavelength).',
        'Maximum diffraction occurs when the gap width ≈ wavelength.',
        'During refraction, frequency stays constant; speed and wavelength change.',
      ],
      examinerTip: 'When a wave crosses into a new medium, its frequency NEVER changes.',
    },
    {
      id: 'wav-3.2.1',
      code: '3.2.1',
      title: 'Reflection & Plane Mirrors',
      summary: 'Apply the law of reflection (angle of incidence i = angle of reflection r) measured from the normal.',
      tier: 'core',
      keyPoints: [
        'Always measure angles between the ray and the NORMAL (90° to the surface).',
        'Image in a plane mirror is virtual, upright, same size, laterally inverted, and same distance behind the mirror.',
      ],
    },
    {
      id: 'wav-3.2.2',
      code: '3.2.2',
      title: 'Refraction, Snell’s Law & Critical Angle',
      summary: 'Describe bending of light at boundaries and calculate refractive index n and critical angle c.',
      tier: 'extended',
      keyPoints: [
        'n = sin i / sin r (light entering denser medium from air).',
        'Total internal reflection (TIR) occurs when light travels from denser → less dense medium AND i > critical angle c.',
        'sin c = 1 / n. Used in optical fibres, endoscopes, and prismatic periscopes.',
      ],
    },
    {
      id: 'wav-3.2.3',
      code: '3.2.3',
      title: 'Thin Converging & Diverging Lenses',
      summary: 'Draw principal ray diagrams to locate real/virtual images and state applications.',
      tier: 'extended',
      keyPoints: [
        'Three principal rays: (1) parallel → through F; (2) through optical centre → undeviated; (3) through near F → parallel.',
        'Object inside F of a converging lens → virtual, upright, magnified image (magnifying glass).',
        'Object beyond 2F → real, inverted, diminished image (camera, human eye).',
        'Diverging lens corrects short-sightedness (myopia); converging lens corrects long-sightedness (hyperopia).',
      ],
    },
    {
      id: 'wav-3.3.1',
      code: '3.3.1',
      title: 'Electromagnetic Spectrum & Sound',
      summary: 'Order EM waves by frequency/wavelength and know speed of sound in solids, liquids, and gases.',
      tier: 'core',
      keyPoints: [
        'Increasing frequency: Radio < Micro < IR < Visible < UV < X-rays < Gamma.',
        'All EM waves travel at 3.0 × 10⁸ m/s in vacuum.',
        'Sound travels fastest in solids, slower in liquids, slowest in gases (~330–340 m/s in air). Human hearing: 20 Hz – 20 kHz.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-wave-speed',
      topicId: 'waves',
      name: 'Wave Speed Equation',
      equation: 'v = f × λ',
      tier: 'core',
      triangle: ['v', 'f', 'λ'],
      unitNote: 'f in Hz, λ in m → v in m/s',
      variables: [
        { symbol: 'v', name: 'Wave speed', unit: 'm/s', unitCategory: 'speed', defaultValue: 340 },
        { symbol: 'f', name: 'Frequency', unit: 'Hz', unitCategory: 'frequency', defaultValue: 680 },
        { symbol: 'λ', name: 'Wavelength', unit: 'm', unitCategory: 'length', defaultValue: 0.5 },
      ],
      solver: {
        rearranged: {
          v: 'v = f × λ',
          f: 'f = v / λ',
          'λ': 'λ = v / f',
        },
        solve: (target, val) => {
          const wavelength = val['λ'];
          if (target === 'v') return val.f * wavelength;
          if (target === 'f') return wavelength === 0 ? null : val.v / wavelength;
          if (target === 'λ') return val.f === 0 ? null : val.v / val.f;
          return null;
        },
      },
    },
    {
      id: 'f-snell',
      topicId: 'waves',
      name: 'Refractive Index (Snell’s Law)',
      equation: 'n = sin(i) / sin(r)',
      tier: 'extended',
      unitNote: 'i, r in degrees from the normal; n has no units',
      examNote: 'Always ensure your calculator is in DEGREE (DEG) mode!',
      variables: [
        { symbol: 'n', name: 'Refractive index', unit: '—', unitCategory: 'dimensionless', defaultValue: 1.5 },
        { symbol: 'i', name: 'Angle of incidence', unit: '°', unitCategory: 'angle', defaultValue: 45 },
        { symbol: 'r', name: 'Angle of refraction', unit: '°', unitCategory: 'angle', defaultValue: 28.1 },
      ],
      solver: {
        rearranged: {
          n: 'n = sin(i) / sin(r)',
          i: 'i = sin⁻¹(n × sin(r))',
          r: 'r = sin⁻¹(sin(i) / n)',
        },
        solve: (target, val) => {
          const degToRad = Math.PI / 180;
          const radToDeg = 180 / Math.PI;
          if (target === 'n') {
            const sr = Math.sin(val.r * degToRad);
            return Math.abs(sr) < 1e-6 ? null : Math.sin(val.i * degToRad) / sr;
          }
          if (target === 'i') {
            const s = val.n * Math.sin(val.r * degToRad);
            return Math.abs(s) > 1 ? null : Math.asin(s) * radToDeg;
          }
          if (target === 'r') {
            if (val.n === 0) return null;
            const s = Math.sin(val.i * degToRad) / val.n;
            return Math.abs(s) > 1 ? null : Math.asin(s) * radToDeg;
          }
          return null;
        },
      },
    },
    {
      id: 'f-critical',
      topicId: 'waves',
      name: 'Critical Angle',
      equation: 'sin(c) = 1 / n',
      tier: 'extended',
      unitNote: 'c in degrees; n > 1 for optical media into air',
      variables: [
        { symbol: 'n', name: 'Refractive index', unit: '—', unitCategory: 'dimensionless', defaultValue: 1.5 },
        { symbol: 'c', name: 'Critical angle', unit: '°', unitCategory: 'angle', defaultValue: 41.8 },
      ],
      solver: {
        rearranged: {
          n: 'n = 1 / sin(c)',
          c: 'c = sin⁻¹(1 / n)',
        },
        solve: (target, val) => {
          const degToRad = Math.PI / 180;
          const radToDeg = 180 / Math.PI;
          if (target === 'n') {
            const sc = Math.sin(val.c * degToRad);
            return Math.abs(sc) < 1e-6 ? null : 1 / sc;
          }
          if (target === 'c') {
            if (val.n < 1) return null;
            return Math.asin(1 / val.n) * radToDeg;
          }
          return null;
        },
      },
    },
    {
      id: 'f-lens',
      topicId: 'waves',
      name: 'Thin Lens Equation (Bonus Check)',
      equation: '1/f = 1/u + 1/v',
      tier: 'extended',
      unitNote: 'All distances in same length unit (cm or m); virtual v is negative',
      examNote: 'Great mathematical check for your ray-optics diagram!',
      variables: [
        { symbol: 'f', name: 'Focal length', unit: 'm', unitCategory: 'length', defaultValue: 0.12, allowNegative: true },
        { symbol: 'u', name: 'Object distance', unit: 'm', unitCategory: 'length', defaultValue: 0.3 },
        { symbol: 'v', name: 'Image distance', unit: 'm', unitCategory: 'length', defaultValue: 0.2, allowNegative: true },
      ],
      solver: {
        rearranged: {
          f: 'f = (u × v) / (u + v)',
          v: 'v = (f × u) / (u − f)',
          u: 'u = (f × v) / (v − f)',
        },
        solve: (target, val) => {
          if (target === 'f') return val.u + val.v === 0 ? null : (val.u * val.v) / (val.u + val.v);
          if (target === 'v') return val.u - val.f === 0 ? null : (val.f * val.u) / (val.u - val.f);
          if (target === 'u') return val.v - val.f === 0 ? null : (val.f * val.v) / (val.v - val.f);
          return null;
        },
      },
    },
  ],
  workedExamples: [
    {
      id: 'we-wav-1',
      topicId: 'waves',
      objectiveCode: '3.2.2',
      title: 'Refraction & Critical Angle in Glass',
      tier: 'extended',
      paperStyle: 'Paper 4',
      totalMarks: 4,
      difficulty: 'Standard',
      prompt:
        'A ray of light passes from air into a glass block at an angle of incidence of 52° to the normal. The angle of refraction in the glass is 31°. Calculate (a) the refractive index of the glass, and (b) the critical angle for glass-to-air.',
      givenData: ['i = 52°', 'r = 31°'],
      steps: [
        {
          label: 'Apply Snell’s law',
          work: 'n = sin(52°) / sin(31°) = 0.7880 / 0.5150 = 1.53',
          marks: '[M1][A1]',
          hint: 'Use sin(i)/sin(r), NOT i/r!',
        },
        {
          label: 'Substitute n into critical angle formula',
          work: 'sin(c) = 1 / n = 1 / 1.53 = 0.6536',
          marks: '[M1]',
          hint: 'Rearrange n = 1 / sin(c).',
        },
        {
          label: 'Take inverse sine',
          work: 'c = sin⁻¹(0.6536) = 40.8° → 41° (2 s.f.)',
          marks: '[A1]',
          hint: 'Quote the angle in degrees with symbol °.',
        },
      ],
      finalAnswer: '(a) n = 1.5 (1.53)   (b) c = 41°',
      examinerTrap:
        'Never forget to check angles are measured from the NORMAL, not the glass surface (e.g., 38° to surface means i = 90° − 38° = 52°).',
    },
    {
      id: 'we-wav-2',
      topicId: 'waves',
      objectiveCode: '3.1.2',
      title: 'Calculating Wavelength of Radio Waves',
      tier: 'core',
      paperStyle: 'Paper 4',
      totalMarks: 3,
      difficulty: 'Standard',
      prompt: 'A radio station broadcasts at a frequency of 96.0 MHz. Calculate the wavelength of the radio waves in air.',
      givenData: ['c = 3.0 × 10⁸ m/s', 'f = 96.0 MHz = 9.60 × 10⁷ Hz'],
      steps: [
        {
          label: 'Convert MHz to Hz',
          work: 'f = 96.0 × 10⁶ Hz = 9.60 × 10⁷ Hz',
          marks: '[C1]',
          hint: 'Mega (M) = 10⁶.',
        },
        {
          label: 'Rearrange v = fλ for λ',
          work: 'λ = c / f = (3.0 × 10⁸) / (9.60 × 10⁷)',
          marks: '[M1]',
          hint: 'Speed of all EM waves in air/vacuum is 3.0 × 10⁸ m/s.',
        },
        {
          label: 'Compute result with unit',
          work: 'λ = 3.125 m → 3.1 m (2 s.f.)',
          marks: '[A1]',
          hint: 'Give 2 or 3 significant figures with unit m.',
        },
      ],
      finalAnswer: '3.1 m (or 3.13 m)',
      examinerTrap:
        'Students frequently use the speed of sound (340 m/s) instead of the speed of light (3.0 × 10⁸ m/s) for radio waves — radio waves are EM waves, NOT sound waves!',
    },
  ],
  quizQuestions: [
    {
      id: 'q-wav-1',
      topicId: 'waves',
      objectiveCode: '3.1.1',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Easy',
      question: 'Which row correctly classifies sound waves and visible light?',
      options: [
        { key: 'A', text: 'Sound: transverse | Light: transverse' },
        { key: 'B', text: 'Sound: longitudinal | Light: transverse' },
        { key: 'C', text: 'Sound: transverse | Light: longitudinal' },
        { key: 'D', text: 'Sound: longitudinal | Light: longitudinal' },
      ],
      correctOption: 'B',
      explanation: 'Sound waves are longitudinal (compressions & rarefactions); all electromagnetic waves including light are transverse.',
    },
    {
      id: 'q-wav-2',
      topicId: 'waves',
      objectiveCode: '3.1.2',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'A light ray travels from air into glass. Which property stays constant?',
      options: [
        { key: 'A', text: 'Wave speed' },
        { key: 'B', text: 'Wavelength' },
        { key: 'C', text: 'Frequency' },
        { key: 'D', text: 'Direction' },
      ],
      correctOption: 'C',
      explanation: 'Frequency is fixed by the source and never changes when a wave crosses a boundary. Both speed and wavelength decrease in glass.',
    },
    {
      id: 'q-wav-3',
      topicId: 'waves',
      objectiveCode: '3.2.2',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'What are the two necessary conditions for total internal reflection (TIR) to occur?',
      options: [
        { key: 'A', text: 'Light travels from air to glass and i < c' },
        { key: 'B', text: 'Light travels from denser to less dense medium and i > c' },
        { key: 'C', text: 'Light travels from denser to less dense medium and i < c' },
        { key: 'D', text: 'Light travels along the normal (i = 0°)' },
      ],
      correctOption: 'B',
      explanation: 'TIR only occurs when light travels from an optically denser medium towards a less dense medium at an angle of incidence greater than the critical angle c.',
    },
    {
      id: 'q-wav-4',
      topicId: 'waves',
      objectiveCode: '3.2.3',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Hard',
      question: 'An object is placed between F and 2F in front of a thin converging lens. Describe the image formed.',
      options: [
        { key: 'A', text: 'Virtual, upright, magnified' },
        { key: 'B', text: 'Real, inverted, diminished' },
        { key: 'C', text: 'Real, inverted, magnified' },
        { key: 'D', text: 'Real, upright, same size' },
      ],
      correctOption: 'C',
      explanation: 'When f < u < 2f, the rays converge beyond 2F on the far side, producing a real, inverted, magnified image (used in a slide/film projector).',
    },
    {
      id: 'q-wav-5',
      topicId: 'waves',
      objectiveCode: '3.2.2',
      tier: 'extended',
      paperType: 'paper4',
      marks: 3,
      difficulty: 'Medium',
      question: 'Explain why optical fibres are used in telecommunications and state the wave phenomenon that keeps light trapped inside the core.',
      expectedKeywords: ['total internal reflection', 'critical angle', 'denser', 'cladding', 'signals', 'attenuation'],
      modelAnswer:
        'Light travels through the denser glass core surrounded by lower-refractive-index cladding. Because the light hits the boundary at an angle greater than the critical angle, it undergoes repeated total internal reflection (TIR), keeping the signal trapped with very low energy loss over long distances.',
      markScheme: [
        { id: 'ms-w5-1', markCode: '[B1]', text: 'Names total internal reflection (TIR)', marks: 1 },
        { id: 'ms-w5-2', markCode: '[B1]', text: 'Angle of incidence > critical angle (denser core to less dense cladding)', marks: 1 },
        { id: 'ms-w5-3', markCode: '[B1]', text: 'Advantage: high data rate / low signal loss / flexible / immune to EM interference', marks: 1 },
      ],
      explanation: 'Always mention BOTH conditions of TIR: denser → less dense AND i > c.',
    },
  ],
  flashcards: [
    {
      id: 'fc-wav-1',
      topicId: 'waves',
      objectiveCode: '3.3.1',
      tier: 'core',
      front: 'List the EM spectrum in order of INCREASING frequency.',
      back: 'Radio → Microwaves → Infrared → Visible → Ultraviolet → X-rays → Gamma rays.',
      hint: 'Raging Martians Invaded Venus Using X-ray Guns',
    },
    {
      id: 'fc-wav-2',
      topicId: 'waves',
      objectiveCode: '3.2.2',
      tier: 'extended',
      front: 'What happens to speed, wavelength, and frequency when light enters glass from air?',
      back: 'Speed decreases, wavelength decreases, frequency remains CONSTANT.',
    },
    {
      id: 'fc-wav-3',
      topicId: 'waves',
      objectiveCode: '3.2.3',
      tier: 'extended',
      front: 'What type of image does a thin converging lens form when the object is closer than F?',
      back: 'Virtual, upright, magnified (on the same side as the object — magnifying glass).',
    },
    {
      id: 'fc-wav-4',
      topicId: 'waves',
      objectiveCode: '3.2.3',
      tier: 'extended',
      front: 'Which lens corrects short-sightedness (myopia) vs. long-sightedness (hyperopia)?',
      back: 'Myopia (short-sighted): Diverging (concave) lens.\nHyperopia (long-sighted): Converging (convex) lens.',
    },
  ],
};
