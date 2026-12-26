import type { MistakeEntry, PastPaperEntry, TierFilter, TopicData } from '../types/syllabus';

export interface RevisionSheetSections {
  objectives: boolean;
  formulas: boolean;
  examples: boolean;
  traps: boolean;
  mistakes: boolean;
}

export function generateRevisionMarkdown(
  topics: TopicData[],
  tierFilter: TierFilter,
  sections: RevisionSheetSections,
  mistakes: MistakeEntry[]
): string {
  const matchesTier = (tier: 'core' | 'extended') =>
    tierFilter === 'all' ? true : tierFilter === 'core' ? tier === 'core' : true;

  const lines: string[] = [
    `# IGCSE Physics (0625) Revision Sheet`,
    ``,
    `> Tier: **${tierFilter === 'core' ? 'Core' : tierFilter === 'extended' ? 'Extended (incl. Core)' : 'Core & Extended'}**`,
    `> Generated: ${new Date().toISOString().slice(0, 10)}`,
    ``,
  ];

  for (const topic of topics) {
    lines.push(`---`, ``, `## ${topic.syllabusNumber} ${topic.name}`, ``, topic.description, ``);

    if (sections.objectives) {
      const objs = topic.objectives.filter((o) => matchesTier(o.tier));
      if (objs.length) {
        lines.push(`### Syllabus Objectives`, ``);
        for (const o of objs) {
          lines.push(`- **[${o.code}]** (${o.tier.toUpperCase()}) **${o.title}** — ${o.summary}`);
          for (const kp of o.keyPoints) lines.push(`  - ${kp}`);
        }
        lines.push(``);
      }
    }

    if (sections.formulas) {
      const forms = topic.formulas.filter((f) => matchesTier(f.tier));
      if (forms.length) {
        lines.push(`### Key Formulas`, ``, `| Formula | Equation | Tier | Unit Note |`, `| --- | --- | --- | --- |`);
        for (const f of forms) {
          lines.push(`| ${f.name} | \`${f.equation}\` | ${f.tier.toUpperCase()} | ${f.unitNote ?? 'SI units'} |`);
        }
        lines.push(``);
      }
    }

    if (sections.examples) {
      const exs = topic.workedExamples.filter((e) => matchesTier(e.tier));
      if (exs.length) {
        lines.push(`### Worked Examples`, ``);
        for (const ex of exs) {
          lines.push(`#### ${ex.title} (${ex.paperStyle}, ${ex.totalMarks} marks)`, ``, ex.prompt, ``);
          ex.steps.forEach((s, idx) => {
            lines.push(`${idx + 1}. **${s.label}** ${s.marks}: \`${s.work}\``);
          });
          lines.push(``, `**Final Answer:** ${ex.finalAnswer}`, ``);
        }
      }
    }

    if (sections.traps) {
      const traps = topic.workedExamples
        .filter((e) => matchesTier(e.tier))
        .map((e) => `- **${e.title}:** ${e.examinerTrap}`);
      if (traps.length) {
        lines.push(`### Common Examiner Traps`, ``, ...traps, ``);
      }
    }
  }

  if (sections.mistakes && mistakes.length > 0) {
    lines.push(`---`, ``, `## Mistake Notebook Summary`, ``);
    for (const m of mistakes) {
      lines.push(
        `- **[${m.paperType} · ${m.cause}]** (${m.status}) ${m.prompt}`,
        `  - Your answer: ${m.yourAnswer}`,
        `  - Correct: ${m.correctAnswer}`,
        `  - Takeaway: ${m.lesson}`
      );
    }
    lines.push(``);
  }

  return lines.join('\n');
}

export function generatePastPapersCSV(entries: PastPaperEntry[]): string {
  const header = ['Date', 'Year', 'Session', 'Paper', 'Tier', 'Score', 'MaxScore', 'Percent', 'WeakTopics', 'Notes'];
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = entries.map((e) => {
    const pct = e.maxScore > 0 ? ((e.score / e.maxScore) * 100).toFixed(1) : '0';
    return [
      e.dateLogged,
      String(e.year),
      e.session,
      esc(e.paper),
      e.tier,
      String(e.score),
      String(e.maxScore),
      pct,
      esc(e.weakTopics.join('; ')),
      esc(e.notes),
    ].join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
