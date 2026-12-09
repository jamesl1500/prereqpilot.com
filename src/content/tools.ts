export interface Tool {
  slug: 'gpa-calculator' | 'science-gpa-calculator' | 'target-gpa-calculator' | 'prerequisite-checker';
  name: string;
  shortName: string;
  metaTitle: string;
  description: string;
  explainer: { heading: string; body: string }[];
}

export const TOOLS: Tool[] = [
  {
    slug: 'gpa-calculator',
    name: 'College GPA Calculator',
    shortName: 'GPA calculator',
    metaTitle: 'Free College GPA Calculator',
    description: 'Add your courses, credits and grades to see your GPA instantly. No account needed, and nothing leaves your browser.',
    explainer: [
      { heading: 'How GPA is calculated', body: 'Multiply each course’s grade points by its credit hours, add those up, and divide by the total graded credit hours. A 4-credit A- contributes 14.8 quality points.' },
      { heading: 'What does not count', body: 'Pass/fail marks, withdrawals and incomplete courses carry no grade points. Schools can differ on plus/minus scales and repeated courses, so your transcript is the official figure.' },
    ],
  },
  {
    slug: 'science-gpa-calculator',
    name: 'Science GPA (BCPM) Calculator',
    shortName: 'Science GPA calculator',
    metaTitle: 'Free Science GPA (BCPM) Calculator',
    description: 'Estimate your biology, chemistry, physics and math GPA separately from your overall GPA, the way many health-professions programs look at it.',
    explainer: [
      { heading: 'What is BCPM GPA?', body: 'BCPM stands for biology, chemistry, physics and math. AMCAS uses it as the science GPA for MD applicants. Other services define science GPA differently; CASPA, for example, reports math separately.' },
      { heading: 'How this tool classifies courses', body: 'Subjects are guessed from course titles, so treat the result as an estimate. The application service’s course classification guide is what counts.' },
    ],
  },
  {
    slug: 'target-gpa-calculator',
    name: 'Target GPA Calculator',
    shortName: 'Target GPA calculator',
    metaTitle: 'What GPA Do I Need? Target GPA Calculator',
    description: 'Find the average GPA you need across your remaining credits to reach a program’s minimum or your own goal.',
    explainer: [
      { heading: 'The formula', body: 'Required GPA = (target × total credits − current GPA × completed credits) ÷ remaining credits.' },
      { heading: 'If the answer is above 4.0', body: 'The target cannot be reached with those credits alone. Adding more credits, such as a post-baccalaureate year, lowers the average you need.' },
    ],
  },
  {
    slug: 'prerequisite-checker',
    name: 'Prerequisite Checker',
    shortName: 'Prerequisite checker',
    metaTitle: 'Free Prerequisite Checker for Health Programs',
    description: 'Choose a pathway, tick the courses you have finished, and see exactly which typical prerequisites remain.',
    explainer: [
      { heading: 'Typical, not universal', body: 'These lists reflect what programs commonly ask for. Individual schools add, drop or substitute courses and set their own minimum grades.' },
      { heading: 'Track real programs', body: 'With a free account you can import a program’s requirements from its web page and check your transcript against them.' },
    ],
  },
];

export function getTool(slug: string): Tool {
  const tool = TOOLS.find((entry) => entry.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
