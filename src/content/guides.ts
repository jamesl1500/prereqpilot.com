export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  readMinutes: number;
  sections: GuideSection[];
  related: { href: string; label: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-calculate-science-gpa',
    title: 'How to calculate your science GPA',
    description: 'What counts as a science course, how repeats are handled, and a worked example you can copy.',
    updated: '2026-12-08',
    readMinutes: 4,
    sections: [
      {
        heading: 'Why programs separate it',
        paragraphs: [
          'Admissions committees use science GPA as a signal of how you will handle a dense, science-heavy curriculum. A strong overall GPA does not hide a weak run in chemistry.',
        ],
      },
      {
        heading: 'Decide which courses count',
        paragraphs: [
          'The definition depends on where you apply. AMCAS uses BCPM: biology, chemistry, physics and math. CASPA reports a science GPA without math. Always use the course classification guide for your application service.',
          'Classification follows course content, not the department code. A statistics course taught in a psychology department may still be classified as math.',
        ],
      },
      {
        heading: 'Do the math',
        paragraphs: ['For each science course, multiply grade points by credit hours, then divide the total by the total science credit hours.'],
        bullets: [
          'General Biology, 4 credits, B+ (3.3) = 13.2 quality points',
          'General Chemistry, 4 credits, A- (3.7) = 14.8 quality points',
          'Statistics, 3 credits, A (4.0) = 12.0 quality points',
          'Science GPA = 40.0 ÷ 11 = 3.64',
        ],
      },
      {
        heading: 'Include every attempt',
        paragraphs: [
          'Most health-professions application services average all attempts at a repeated course, even if your college replaces the old grade on your transcript. Your application GPA can therefore be lower than the one your registrar shows.',
          'Courses from other colleges, including dual-enrollment and summer classes, generally count too. Gather every transcript before you calculate.',
        ],
      },
    ],
    related: [
      { href: '/tools/science-gpa-calculator', label: 'Science GPA calculator' },
      { href: '/guides/should-you-retake-a-class', label: 'Should you retake a class?' },
    ],
  },
  {
    slug: 'plan-prerequisites-semester-by-semester',
    title: 'How to plan prerequisites semester by semester',
    description: 'Turn a list of required courses into a schedule that respects sequences, exam dates and your workload.',
    updated: '2026-12-08',
    readMinutes: 5,
    sections: [
      {
        heading: 'Start from your target programs',
        paragraphs: ['Write down the requirements for each program you are seriously considering, including minimum grades, lab requirements and how old a course may be. Then merge the lists. Plan for the strictest version of each course.'],
      },
      {
        heading: 'Map the chains',
        paragraphs: ['Chains determine your timeline far more than the number of courses.'],
        bullets: [
          'General Chemistry I → General Chemistry II → Organic Chemistry I → Organic Chemistry II → Biochemistry',
          'General Biology → Genetics, Microbiology and other upper-level biology',
          'Anatomy and Physiology I → Anatomy and Physiology II',
          'Physics I → Physics II',
        ],
      },
      {
        heading: 'Count back from your exam and application',
        paragraphs: ['If you need an entrance exam, the tested subjects should be done before you begin studying. Application cycles open months before programs start, so your deadline is earlier than it looks.'],
      },
      {
        heading: 'Balance each term',
        paragraphs: ['Two lab sciences in a term is a demanding but common load. Three is where grades often suffer. Use summer deliberately: it can shorten a chain, but compressed courses move fast.'],
      },
      {
        heading: 'Check availability',
        paragraphs: ['Many upper-level courses run only in fall or only in spring. Confirm with your registrar, and keep a backup for the term where one conflict would delay everything after it.'],
      },
    ],
    related: [
      { href: '/pathways', label: 'Prerequisites by pathway' },
      { href: '/tools/prerequisite-checker', label: 'Prerequisite checker' },
    ],
  },
  {
    slug: 'should-you-retake-a-class',
    title: 'Should you retake a class?',
    description: 'When a retake helps, when it does not, and what it can really do to your GPA.',
    updated: '2026-12-08',
    readMinutes: 4,
    sections: [
      {
        heading: 'Check whether you have to',
        paragraphs: ['If a program requires a minimum grade in a prerequisite and you are below it, a retake or an approved substitute is not optional.'],
      },
      {
        heading: 'Understand how it will be counted',
        paragraphs: ['Your college may replace the old grade. Application services such as AMCAS, AACOMAS and CASPA generally average every attempt. Replacing a D with an A in a 4-credit course raises your application GPA far less than your transcript GPA suggests.'],
      },
      {
        heading: 'Compare with new coursework',
        paragraphs: ['Where all attempts are averaged, a retake and a new upper-level science course with the same grade and credits move your GPA by the same amount. The new course may show more academic growth, while the retake repairs a foundation you will be tested on.'],
        bullets: [
          'Retake when the grade is below a program minimum, usually below C',
          'Retake when the material is central to your entrance exam and you did not learn it',
          'Take something new when you already passed comfortably and understand the content',
        ],
      },
      {
        heading: 'Do not repeat the same approach',
        paragraphs: ['A second low grade hurts twice. Before enrolling, change something concrete: lighter term, tutoring, a study schedule, or a different course format.'],
      },
    ],
    related: [
      { href: '/tools/target-gpa-calculator', label: 'Target GPA calculator' },
      { href: '/features', label: 'What-if scenarios' },
    ],
  },
  {
    slug: 'health-professions-application-checklist',
    title: 'Health professions application checklist',
    description: 'Everything to collect before you submit, and when to start on each piece.',
    updated: '2026-12-08',
    readMinutes: 4,
    sections: [
      {
        heading: 'A year or more ahead',
        paragraphs: ['Some pieces cannot be rushed.'],
        bullets: ['Confirm prerequisites and minimum grades for each program', 'Build clinical, observation or patient care hours', 'Get to know the people you may ask for letters', 'Plan your entrance exam date'],
      },
      {
        heading: 'Several months ahead',
        paragraphs: ['Application services open on set dates each cycle. Look up the current dates on the official site rather than relying on last year.'],
        bullets: ['Request transcripts from every college you attended', 'Ask for letters with a clear deadline', 'Draft your personal statement and get feedback', 'Decide your school list and budget for fees'],
      },
      {
        heading: 'Submitting',
        paragraphs: ['Many programs review applications as they arrive, so submitting well before the deadline helps. Check that coursework is entered exactly as it appears on your transcripts; errors can delay verification.'],
      },
      {
        heading: 'After you submit',
        paragraphs: ['Track supplemental applications and interview invitations in one place, and keep your grades up: offers are often conditional on finishing planned courses.'],
      },
    ],
    related: [
      { href: '/pathways', label: 'Prerequisites by pathway' },
      { href: '/signup?from=guide-checklist', label: 'Track applications free' },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
