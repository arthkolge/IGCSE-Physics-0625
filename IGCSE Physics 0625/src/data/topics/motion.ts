import type { TopicData } from '../../types/syllabus';

export const motionTopic: TopicData = {
  id: 'motion',
  syllabusNumber: '1.1–1.2',
  name: 'Motion & Kinematics',
  shortName: 'Motion',
  description:
    'Distance, displacement, speed, velocity, acceleration, distance–time and speed–time graphs, free fall, and terminal velocity.',
  color: 'blue',
  icon: 'Gauge',
  hasRichContent: true,
  linkedLab: 'kinematics',
  estimatedHours: 6,
  objectives: [
    {
      id: 'mot-1.1.1',
      code: '1.1.1',
      title: 'Measurement of Length, Volume & Time',
      summary: 'Select appropriate instruments (ruler, measuring cylinder, stopwatch, vernier/micrometer) and reduce random error using averages.',
      tier: 'core',
      keyPoints: [
        'Use a rule for lengths from ~1 mm to 1 m; record to nearest mm (avoid parallax error).',
        'Measure the time for 20 oscillations of a pendulum and divide by 20 to reduce human reaction-time error.',
        'Measure the volume of irregular solids by water displacement.',
      ],
      examinerTip: 'Always state reading the meniscus at eye level to avoid parallax error.',
    },
    {
      id: 'mot-1.2.1',
      code: '1.2.1',
      title: 'Speed, Velocity & Average Speed',
      summary: 'Define speed as distance travelled per unit time and distinguish scalar speed from vector velocity.',
      tier: 'core',
      keyPoints: [
        'speed = total distance / total time (v = s / t).',
        'Average speed over a whole journey = total distance ÷ total time (NOT the mean of two speeds if times differ).',
        'Velocity is speed in a stated direction (vector quantity).',
      ],
    },
    {
      id: 'mot-1.2.2',
      code: '1.2.2',
      title: 'Distance–Time Graphs',
      summary: 'Plot and interpret distance–time graphs including rest, constant speed, and changing speed.',
      tier: 'core',
      keyPoints: [
        'Horizontal line → object at rest (speed = 0).',
        'Straight sloping line → constant speed; gradient = speed.',
        'Curved line getting steeper → accelerating; getting flatter → decelerating.',
      ],
    },
    {
      id: 'mot-1.2.3',
      code: '1.2.3',
      title: 'Speed–Time Graphs & Area Under Graph',
      summary: 'Interpret speed–time graphs and calculate distance travelled from the area under the line.',
      tier: 'core',
      keyPoints: [
        'Gradient of a speed–time graph = acceleration (negative gradient = deceleration).',
        'Area under a speed–time graph = total distance travelled (split into rectangles & triangles).',
        'Horizontal line above zero → constant speed (acceleration = 0).',
      ],
    },
    {
      id: 'mot-1.2.4',
      code: '1.2.4',
      title: 'Acceleration Equation & Sign Convention',
      summary: 'Recall and use a = (v − u) / t and recognise deceleration as negative acceleration.',
      tier: 'extended',
      keyPoints: [
        'a = Δv / Δt = (v − u) / t, measured in m/s².',
        'Deceleration is a decrease in speed per unit time; quote magnitude positive if asked for "deceleration".',
        'For non-uniform acceleration, draw a tangent to the speed–time curve and compute its gradient.',
      ],
      examinerTip: 'If a question asks for "the deceleration", write 2.5 m/s² (positive), NOT −2.5 m/s².',
    },
    {
      id: 'mot-1.2.5',
      code: '1.2.5',
      title: 'Free Fall & Terminal Velocity',
      summary: 'Know g ≈ 9.8 m/s² near Earth and explain how air resistance leads to terminal velocity.',
      tier: 'extended',
      keyPoints: [
        'Near Earth’s surface without air resistance, all objects fall with uniform acceleration g ≈ 9.8 m/s² (some older papers use 10 m/s²).',
        'With air resistance: initially v = 0 so drag = 0, acceleration = g.',
        'As speed increases, upward air resistance increases until drag = weight → resultant force = 0 → constant terminal velocity.',
      ],
    },
  ],
  formulas: [
    {
      id: 'f-speed',
      topicId: 'motion',
      name: 'Average Speed',
      equation: 'v = s / t',
      tier: 'core',
      triangle: ['s', 'v', 't'],
      unitNote: 's in m, t in s → v in m/s',
      examNote: 'Convert km/h to m/s by dividing by 3.6.',
      variables: [
        { symbol: 'v', name: 'Average speed', unit: 'm/s', unitCategory: 'speed', defaultValue: 12 },
        { symbol: 's', name: 'Distance', unit: 'm', unitCategory: 'length', defaultValue: 240 },
        { symbol: 't', name: 'Time', unit: 's', unitCategory: 'time', defaultValue: 20 },
      ],
      solver: {
        rearranged: {
          v: 'v = s / t',
          s: 's = v × t',
          t: 't = s / v',
        },
        solve: (target, val) => {
          if (target === 'v') return val.t === 0 ? null : val.s / val.t;
          if (target === 's') return val.v * val.t;
          if (target === 't') return val.v === 0 ? null : val.s / val.v;
          return null;
        },
      },
    },
    {
      id: 'f-accel',
      topicId: 'motion',
      name: 'Acceleration',
      equation: 'a = (v − u) / t',
      tier: 'extended',
      unitNote: 'u, v in m/s, t in s → a in m/s²',
      examNote: 'Negative a means deceleration.',
      variables: [
        { symbol: 'a', name: 'Acceleration', unit: 'm/s²', unitCategory: 'acceleration', defaultValue: 2.5, allowNegative: true },
        { symbol: 'v', name: 'Final velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 20, allowZero: true, allowNegative: true },
        { symbol: 'u', name: 'Initial velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 5, allowZero: true, allowNegative: true },
        { symbol: 't', name: 'Time taken', unit: 's', unitCategory: 'time', defaultValue: 6 },
      ],
      solver: {
        rearranged: {
          a: 'a = (v − u) / t',
          v: 'v = u + a × t',
          u: 'u = v − a × t',
          t: 't = (v − u) / a',
        },
        solve: (target, val) => {
          if (target === 'a') return val.t === 0 ? null : (val.v - val.u) / val.t;
          if (target === 'v') return val.u + val.a * val.t;
          if (target === 'u') return val.v - val.a * val.t;
          if (target === 't') return val.a === 0 ? null : (val.v - val.u) / val.a;
          return null;
        },
      },
    },
    {
      id: 'f-suvat-s',
      topicId: 'motion',
      name: 'Distance with Uniform Acceleration',
      equation: 's = ½(u + v)t',
      tier: 'extended',
      unitNote: 'Area of trapezium on a v–t graph',
      examNote: 'Valid ONLY when acceleration is constant.',
      variables: [
        { symbol: 's', name: 'Distance', unit: 'm', unitCategory: 'length', defaultValue: 75, allowZero: true },
        { symbol: 'u', name: 'Initial velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 5, allowZero: true },
        { symbol: 'v', name: 'Final velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 20, allowZero: true },
        { symbol: 't', name: 'Time', unit: 's', unitCategory: 'time', defaultValue: 6 },
      ],
      solver: {
        rearranged: {
          s: 's = 0.5 × (u + v) × t',
          t: 't = 2s / (u + v)',
          v: 'v = (2s / t) − u',
          u: 'u = (2s / t) − v',
        },
        solve: (target, val) => {
          if (target === 's') return 0.5 * (val.u + val.v) * val.t;
          if (target === 't') return val.u + val.v === 0 ? null : (2 * val.s) / (val.u + val.v);
          if (target === 'v') return val.t === 0 ? null : (2 * val.s) / val.t - val.u;
          if (target === 'u') return val.t === 0 ? null : (2 * val.s) / val.t - val.v;
          return null;
        },
      },
    },
    {
      id: 'f-v2',
      topicId: 'motion',
      name: 'Velocity–Distance Relation',
      equation: 'v² = u² + 2as',
      tier: 'extended',
      unitNote: 'Useful when time t is not given',
      variables: [
        { symbol: 'v', name: 'Final velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 20, allowZero: true },
        { symbol: 'u', name: 'Initial velocity', unit: 'm/s', unitCategory: 'speed', defaultValue: 0, allowZero: true },
        { symbol: 'a', name: 'Acceleration', unit: 'm/s²', unitCategory: 'acceleration', defaultValue: 9.8, allowNegative: true },
        { symbol: 's', name: 'Displacement', unit: 'm', unitCategory: 'length', defaultValue: 20.4, allowZero: true },
      ],
      solver: {
        rearranged: {
          v: 'v = √(u² + 2as)',
          u: 'u = √(v² − 2as)',
          a: 'a = (v² − u²) / (2s)',
          s: 's = (v² − u²) / (2a)',
        },
        solve: (target, val) => {
          if (target === 'v') {
            const rad = val.u * val.u + 2 * val.a * val.s;
            return rad < 0 ? null : Math.sqrt(rad);
          }
          if (target === 'u') {
            const rad = val.v * val.v - 2 * val.a * val.s;
            return rad < 0 ? null : Math.sqrt(rad);
          }
          if (target === 'a') return val.s === 0 ? null : (val.v * val.v - val.u * val.u) / (2 * val.s);
          if (target === 's') return val.a === 0 ? null : (val.v * val.v - val.u * val.u) / (2 * val.a);
          return null;
        },
      },
    },
  ],
  workedExamples: [
    {
      id: 'we-mot-1',
      topicId: 'motion',
      objectiveCode: '1.2.1',
      title: 'Two-Stage Average Speed',
      tier: 'core',
      paperStyle: 'Paper 4',
      totalMarks: 3,
      difficulty: 'Standard',
      prompt:
        'A cyclist rides 1.8 km at a constant speed of 6.0 m/s, then rides a further 900 m in 3.0 minutes. Calculate the average speed for the entire journey.',
      givenData: ['s₁ = 1.8 km = 1800 m', 'v₁ = 6.0 m/s', 's₂ = 900 m', 't₂ = 3.0 min = 180 s'],
      steps: [
        {
          label: 'Convert all quantities to SI units and find t₁',
          work: 't₁ = s₁ / v₁ = 1800 / 6.0 = 300 s',
          marks: '[C1]',
          hint: 'Convert 1.8 km to 1800 m before dividing by 6.0 m/s.',
        },
        {
          label: 'Calculate total distance and total time',
          work: 's_total = 1800 + 900 = 2700 m;  t_total = 300 + 180 = 480 s',
          marks: '[M1]',
          hint: 'Add both distances and both times (including 3.0 × 60 = 180 s).',
        },
        {
          label: 'Compute average speed to appropriate s.f.',
          work: 'v_avg = 2700 / 480 = 5.625 m/s → 5.6 m/s (2 s.f.)',
          marks: '[A1]',
          hint: 'Divide total distance by total time and include units m/s.',
        },
      ],
      finalAnswer: '5.6 m/s',
      examinerTrap:
        'Do NOT calculate the two speeds (6.0 m/s and 5.0 m/s) and take their mean (5.5 m/s). That only works when both stages last the same time!',
    },
    {
      id: 'we-mot-2',
      topicId: 'motion',
      objectiveCode: '1.2.3',
      title: 'Braking Distance from Speed–Time Graph',
      tier: 'extended',
      paperStyle: 'Paper 4',
      totalMarks: 4,
      difficulty: 'Standard',
      prompt:
        'A train travels at 25 m/s for 8.0 s, then decelerates uniformly to rest in 10 s. Calculate (a) the deceleration while braking, and (b) the total distance travelled.',
      givenData: ['u = 25 m/s', 't_const = 8.0 s', 'v = 0 m/s', 't_brake = 10 s'],
      steps: [
        {
          label: 'Find braking deceleration using gradient',
          work: 'a = (0 − 25) / 10 = −2.5 m/s² → deceleration = 2.5 m/s²',
          marks: '[M1][A1]',
          hint: 'State deceleration as a positive magnitude (2.5 m/s²).',
        },
        {
          label: 'Find area of rectangle (constant speed) + triangle (braking)',
          work: 'd₁ = 25 × 8.0 = 200 m;   d₂ = ½ × 10 × 25 = 125 m',
          marks: '[M1]',
          hint: 'Remember the ½ factor for the triangular braking region!',
        },
        {
          label: 'Add the two areas',
          work: 'd_total = 200 + 125 = 325 m → 330 m (2 s.f.)',
          marks: '[A1]',
          hint: '325 m is exact; either 325 m or 330 m (2 s.f.) is usually credited.',
        },
      ],
      finalAnswer: '(a) 2.5 m/s²   (b) 325 m',
      examinerTrap:
        'Many candidates forget the ½ in the area of the triangle or accidentally use the total time (18 s) as the base of the braking triangle.',
    },
    {
      id: 'we-mot-3',
      topicId: 'motion',
      objectiveCode: '1.2.5',
      title: 'Explaining Terminal Velocity of a Skydiver',
      tier: 'extended',
      paperStyle: 'Paper 4',
      totalMarks: 4,
      difficulty: 'Challenging',
      prompt:
        'Describe and explain how the speed and acceleration of a skydiver change from the instant she jumps out of a helicopter until she reaches terminal velocity (before opening the parachute).',
      steps: [
        {
          label: 'At the instant of jumping',
          work: 'Speed = 0, so air resistance = 0. Only weight acts downwards → initial acceleration = g (9.8 m/s²).',
          marks: '[B1]',
          hint: 'Mention that initial air resistance is zero so downward resultant force equals weight.',
        },
        {
          label: 'As she accelerates downwards',
          work: 'Her speed increases, so upward air resistance increases. Resultant downward force decreases.',
          marks: '[B1]',
          hint: 'Link increasing speed → increasing drag → smaller resultant force.',
        },
        {
          label: 'Change in acceleration',
          work: 'Since F_res = ma decreases, acceleration decreases (still speeding up, but at a slower rate — curve flattens).',
          marks: '[B1]',
          hint: 'Crucial distinction: decreasing acceleration does NOT mean slowing down!',
        },
        {
          label: 'At terminal velocity',
          work: 'Air resistance equals weight → resultant force = 0 → acceleration = 0 → constant maximum speed (terminal velocity).',
          marks: '[B1]',
          hint: 'Explicitly state "air resistance equals weight" and "resultant force is zero".',
        },
      ],
      finalAnswer: 'Acceleration decreases from 9.8 m/s² to 0 as speed increases smoothly to constant terminal velocity.',
      examinerTrap:
        'Never say "the skydiver slows down" as air resistance increases before the parachute opens — she continues to speed up until drag equals weight.',
    },
  ],
  quizQuestions: [
    {
      id: 'q-mot-1',
      topicId: 'motion',
      objectiveCode: '1.2.2',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Easy',
      question: 'On a distance–time graph, what does a horizontal straight line above the time axis represent?',
      options: [
        { key: 'A', text: 'Constant non-zero speed' },
        { key: 'B', text: 'Uniform acceleration' },
        { key: 'C', text: 'The object is at rest' },
        { key: 'D', text: 'Constant deceleration' },
      ],
      correctOption: 'C',
      explanation: 'A horizontal line has zero gradient. On a distance–time graph, gradient = speed, so speed = 0 m/s (at rest).',
      examinerTrap: 'Confusing a distance–time graph with a speed–time graph, where a horizontal line means constant speed.',
    },
    {
      id: 'q-mot-2',
      topicId: 'motion',
      objectiveCode: '1.2.3',
      tier: 'core',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'A car accelerates uniformly from 0 to 16 m/s in 4.0 s. What distance does it travel in this time?',
      options: [
        { key: 'A', text: '4.0 m' },
        { key: 'B', text: '32 m' },
        { key: 'C', text: '64 m' },
        { key: 'D', text: '128 m' },
      ],
      correctOption: 'B',
      explanation: 'Distance = area under the speed–time triangle = ½ × base × height = ½ × 4.0 × 16 = 32 m.',
      examinerTrap: 'Multiplying 16 × 4.0 = 64 m forgets that the speed started at 0 (area of a triangle, not a rectangle).',
    },
    {
      id: 'q-mot-3',
      topicId: 'motion',
      objectiveCode: '1.2.4',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Medium',
      question: 'A runner slows uniformly from 8.0 m/s to 2.0 m/s in 3.0 s. What is the magnitude of the runner’s deceleration?',
      options: [
        { key: 'A', text: '0.50 m/s²' },
        { key: 'B', text: '2.0 m/s²' },
        { key: 'C', text: '3.3 m/s²' },
        { key: 'D', text: '6.0 m/s²' },
      ],
      correctOption: 'B',
      explanation: 'a = (v − u) / t = (2.0 − 8.0) / 3.0 = −2.0 m/s². The magnitude of deceleration is 2.0 m/s².',
    },
    {
      id: 'q-mot-4',
      topicId: 'motion',
      objectiveCode: '1.2.5',
      tier: 'extended',
      paperType: 'paper2',
      marks: 1,
      difficulty: 'Hard',
      question: 'A stone falls from rest near Earth’s surface with negligible air resistance. What is its speed after 3.0 s? (Use g = 9.8 m/s².)',
      options: [
        { key: 'A', text: '3.3 m/s' },
        { key: 'B', text: '14.7 m/s' },
        { key: 'C', text: '29.4 m/s' },
        { key: 'D', text: '44.1 m/s' },
      ],
      correctOption: 'C',
      explanation: 'v = u + gt = 0 + 9.8 × 3.0 = 29.4 m/s. (44.1 m is the distance fallen, not the speed!)',
      examinerTrap: 'Using ½gt² gives distance (44.1 m), a common distractor.',
    },
    {
      id: 'q-mot-5',
      topicId: 'motion',
      objectiveCode: '1.2.1',
      tier: 'core',
      paperType: 'paper4',
      marks: 3,
      difficulty: 'Medium',
      question:
        'A delivery drone flies 360 m in 45 s, hovers for 15 s, and then returns 360 m back to base in 60 s. Calculate the average speed of the drone for the entire trip.',
      expectedKeywords: ['720', '120', '6.0', '6'],
      modelAnswer:
        'Total distance = 360 + 360 = 720 m.\nTotal time = 45 + 15 + 60 = 120 s (include hovering time!).\nAverage speed = 720 / 120 = 6.0 m/s.',
      markScheme: [
        { id: 'ms-m5-1', markCode: '[C1]', text: 'Total distance = 720 m', marks: 1 },
        { id: 'ms-m5-2', markCode: '[M1]', text: 'Total time = 45 + 15 + 60 = 120 s (hovering included)', marks: 1 },
        { id: 'ms-m5-3', markCode: '[A1]', text: 'Average speed = 6.0 m/s (with correct unit)', marks: 1 },
      ],
      explanation: 'Average speed always uses the total journey time, including stops or hovering intervals.',
      examinerTrap: 'Leaving out the 15 s hovering time gives 720 / 105 = 6.9 m/s and loses marks.',
    },
    {
      id: 'q-mot-6',
      topicId: 'motion',
      objectiveCode: '1.2.5',
      tier: 'extended',
      paperType: 'paper4',
      marks: 3,
      difficulty: 'Hard',
      question:
        'Explain why a feather and a steel ball fall at the same acceleration in a vacuum tube, whereas the feather falls much slower in air.',
      expectedKeywords: ['no air resistance', 'weight', 'drag', 'resultant', 'terminal velocity'],
      modelAnswer:
        'In a vacuum there is no air resistance, so only weight acts; since a = F/m = mg/m = g, both accelerate at 9.8 m/s². In air, the feather experiences significant upward air resistance relative to its small weight, so resultant force rapidly falls to zero and it reaches a low terminal velocity.',
      markScheme: [
        { id: 'ms-m6-1', markCode: '[B1]', text: 'In vacuum, no air resistance; both fall with acceleration g (9.8 m/s²)', marks: 1 },
        { id: 'ms-m6-2', markCode: '[B1]', text: 'In air, upward air resistance balances feather’s small weight quickly', marks: 1 },
        { id: 'ms-m6-3', markCode: '[B1]', text: 'Resultant force becomes zero → feather reaches much lower terminal velocity', marks: 1 },
      ],
      explanation: 'Compare the relative size of drag to weight rather than saying "the feather is too light to fall".',
    },
  ],
  flashcards: [
    {
      id: 'fc-mot-1',
      topicId: 'motion',
      objectiveCode: '1.2.1',
      tier: 'core',
      front: 'Difference between speed and velocity?',
      back: 'Speed is a scalar (magnitude only). Velocity is a vector (speed in a stated direction).',
      hint: 'Think scalar vs. vector.',
    },
    {
      id: 'fc-mot-2',
      topicId: 'motion',
      objectiveCode: '1.2.2',
      tier: 'core',
      front: 'What does the gradient of a distance–time graph represent?',
      back: 'Speed (m/s). A steeper slope means a faster speed; a flat line means at rest.',
    },
    {
      id: 'fc-mot-3',
      topicId: 'motion',
      objectiveCode: '1.2.3',
      tier: 'core',
      front: 'What two quantities can you find from a speed–time graph?',
      back: '1) Gradient = acceleration (m/s²)\n2) Area under the line = distance travelled (m).',
    },
    {
      id: 'fc-mot-4',
      topicId: 'motion',
      objectiveCode: '1.2.4',
      tier: 'extended',
      front: 'How do you convert km/h to m/s quickly?',
      back: 'Divide by 3.6 (since 1000 m / 3600 s = 1 / 3.6). Example: 72 km/h = 20 m/s.',
    },
    {
      id: 'fc-mot-5',
      topicId: 'motion',
      objectiveCode: '1.2.5',
      tier: 'extended',
      front: 'State the force condition when a falling object reaches terminal velocity.',
      back: 'Upward air resistance (drag) equals downward weight, so the resultant force is zero and acceleration is zero.',
    },
  ],
};
