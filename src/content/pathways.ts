/**
 * Health-professions pathway pages.
 *
 * Course lists are *typical* prerequisites, not any one school's requirements.
 * Keep claims general and send readers to the official source. Review yearly.
 */
export interface PathwayCourse {
  title: string;
  credits: number;
  note?: string;
}

export interface Pathway {
  slug: string;
  name: string;
  degree: string;
  metaTitle: string;
  description: string;
  intro: string;
  courses: PathwayCourse[];
  applicationService: { name: string; url: string };
  beyondCoursework: string[];
  tips: { title: string; body: string }[];
  faqs: { question: string; answer: string }[];
}

export const CONTENT_REVIEWED = '2026-12-08';

export const PATHWAYS: Pathway[] = [
  {
    slug: 'pre-med',
    name: 'Pre-Med',
    degree: 'MD / DO',
    metaTitle: 'Pre-Med Prerequisites Checklist (MD & DO)',
    description: 'The courses medical schools typically require, how science GPA is counted, and a free checklist to see what you still need.',
    intro: 'Medical school preparation is mostly a sequencing problem: several two-semester lab sciences have to be finished, in order, before you sit the MCAT.',
    courses: [
      { title: 'General Biology I', credits: 4 },
      { title: 'General Biology II', credits: 4 },
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Organic Chemistry I', credits: 4 },
      { title: 'Organic Chemistry II', credits: 4 },
      { title: 'Biochemistry', credits: 3 },
      { title: 'Physics I', credits: 4 },
      { title: 'Physics II', credits: 4 },
      { title: 'Statistics', credits: 3, note: 'Some schools ask for calculus instead or as well' },
      { title: 'English Composition', credits: 3 },
      { title: 'Psychology', credits: 3, note: 'Covered on the MCAT' },
      { title: 'Sociology', credits: 3, note: 'Covered on the MCAT' },
    ],
    applicationService: { name: 'AAMC (AMCAS)', url: 'https://students-residents.aamc.org' },
    beyondCoursework: ['MCAT score', 'Clinical experience', 'Physician shadowing', 'Service and research', 'Letters of evaluation'],
    tips: [
      { title: 'Work backwards from the MCAT', body: 'Pick a test date first. Biology, general chemistry, organic chemistry, biochemistry, physics, psychology and sociology should be complete or in progress before you study seriously.' },
      { title: 'Watch your BCPM GPA', body: 'AMCAS reports a separate science GPA covering biology, chemistry, physics and math, and it counts every attempt at a course.' },
      { title: 'DO applications are separate', body: 'Osteopathic programs use AACOMAS. Texas public medical schools use TMDSAS. Prerequisites overlap but are not identical.' },
    ],
    faqs: [
      { question: 'Do I need to major in a science to apply to medical school?', answer: 'No. Medical schools accept any major as long as you complete their prerequisite courses and demonstrate readiness for science coursework.' },
      { question: 'Does AP credit count as a prerequisite?', answer: 'Policies differ by school. Some accept AP credit that appears on your college transcript, especially if you take a higher-level course in the same subject. Check each school.' },
    ],
  },
  {
    slug: 'pre-pa',
    name: 'Pre-PA',
    degree: 'Physician Assistant',
    metaTitle: 'PA School Prerequisites Checklist',
    description: 'Typical physician assistant program prerequisites, patient care experience, and a free checklist of what you have left.',
    intro: 'PA programs vary more than most health professions in what they require, so tracking each target program separately matters.',
    courses: [
      { title: 'General Biology I', credits: 4 },
      { title: 'Human Anatomy', credits: 4, note: 'Often taken as A&P I and II' },
      { title: 'Human Physiology', credits: 4 },
      { title: 'Microbiology', credits: 4 },
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Organic Chemistry I', credits: 4, note: 'Some programs accept biochemistry instead' },
      { title: 'Biochemistry', credits: 3 },
      { title: 'Statistics', credits: 3 },
      { title: 'Psychology', credits: 3 },
    ],
    applicationService: { name: 'PAEA (CASPA)', url: 'https://paeaonline.org' },
    beyondCoursework: ['Hands-on patient care experience hours', 'PA shadowing', 'Entrance exam if the program asks for one', 'Letters of reference'],
    tips: [
      { title: 'Check recency rules', body: 'Many programs require science prerequisites to have been completed within a set number of years.' },
      { title: 'Start patient care hours early', body: 'Hours accumulate slowly alongside classes, and program minimums can be substantial.' },
      { title: 'Apply early in the cycle', body: 'Many programs review applications on a rolling basis.' },
    ],
    faqs: [
      { question: 'Can prerequisites be in progress when I apply?', answer: 'Many programs allow a limited number of in-progress or planned prerequisites, but limits differ. Confirm with each program.' },
      { question: 'Are online science labs accepted?', answer: 'Some programs accept them and some do not. Verify before enrolling.' },
    ],
  },
  {
    slug: 'nursing',
    name: 'Nursing',
    degree: 'BSN / ABSN',
    metaTitle: 'Nursing School Prerequisites Checklist (BSN & ABSN)',
    description: 'Common BSN and accelerated nursing prerequisites, entrance exams, and a free checklist to plan what to take next.',
    intro: 'Nursing programs usually set minimum grades in each science prerequisite, so one low grade can matter more than your overall average.',
    courses: [
      { title: 'Anatomy and Physiology I', credits: 4 },
      { title: 'Anatomy and Physiology II', credits: 4 },
      { title: 'Microbiology', credits: 4 },
      { title: 'Chemistry', credits: 4 },
      { title: 'Statistics', credits: 3 },
      { title: 'Nutrition', credits: 3 },
      { title: 'Developmental Psychology', credits: 3, note: 'Sometimes titled Lifespan Development' },
      { title: 'Psychology', credits: 3 },
      { title: 'Sociology', credits: 3 },
      { title: 'English Composition', credits: 3 },
    ],
    applicationService: { name: 'NursingCAS', url: 'https://www.nursingcas.org' },
    beyondCoursework: ['TEAS or HESI A2 exam where required', 'Healthcare experience or certification', 'Background check and immunizations'],
    tips: [
      { title: 'Know the minimum grade per course', body: 'A C may satisfy a degree requirement but not a nursing prerequisite.' },
      { title: 'Check repeat limits', body: 'Some programs limit how many times a science prerequisite can be repeated.' },
      { title: 'Not every school uses NursingCAS', body: 'Many programs take applications directly, so keep each deadline in one place.' },
    ],
    faqs: [
      { question: 'Do nursing prerequisites expire?', answer: 'Often, particularly anatomy, physiology and microbiology. Check the age limit for each program.' },
      { question: 'What is an ABSN?', answer: 'An accelerated BSN for students who already hold a bachelor degree in another field. Prerequisites usually must be complete before it starts.' },
    ],
  },
  {
    slug: 'pre-pt',
    name: 'Pre-PT',
    degree: 'Doctor of Physical Therapy',
    metaTitle: 'DPT Prerequisites Checklist (Physical Therapy School)',
    description: 'Typical physical therapy school prerequisites and observation hours, with a free checklist of your remaining courses.',
    intro: 'DPT programs ask for a broad science base, with two-semester sequences in several subjects.',
    courses: [
      { title: 'Anatomy and Physiology I', credits: 4 },
      { title: 'Anatomy and Physiology II', credits: 4 },
      { title: 'General Biology I', credits: 4 },
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Physics I', credits: 4 },
      { title: 'Physics II', credits: 4 },
      { title: 'Statistics', credits: 3 },
      { title: 'Psychology', credits: 3 },
      { title: 'Developmental Psychology', credits: 3 },
    ],
    applicationService: { name: 'PTCAS', url: 'https://www.ptcas.org' },
    beyondCoursework: ['Observation hours in physical therapy settings', 'Letters of reference', 'Entrance exam if the program asks for one'],
    tips: [
      { title: 'Vary your observation settings', body: 'Programs often value hours across outpatient, inpatient and other settings.' },
      { title: 'Plan physics early', body: 'It is a two-course sequence that is not always offered every term.' },
    ],
    faqs: [
      { question: 'Do I need a specific major?', answer: 'No. Kinesiology and biology are common, but any major works if you complete the prerequisites.' },
    ],
  },
  {
    slug: 'pre-pharmacy',
    name: 'Pre-Pharmacy',
    degree: 'PharmD',
    metaTitle: 'Pharmacy School Prerequisites Checklist (PharmD)',
    description: 'Common PharmD prerequisites and a free checklist to see which courses you still need before applying.',
    intro: 'Pharmacy preparation leans heavily on chemistry, so the general-to-organic sequence sets your timeline.',
    courses: [
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Organic Chemistry I', credits: 4 },
      { title: 'Organic Chemistry II', credits: 4 },
      { title: 'General Biology I', credits: 4 },
      { title: 'Microbiology', credits: 4 },
      { title: 'Anatomy and Physiology I', credits: 4 },
      { title: 'Calculus', credits: 3 },
      { title: 'Statistics', credits: 3 },
      { title: 'English Composition', credits: 3 },
    ],
    applicationService: { name: 'PharmCAS', url: 'https://www.pharmcas.org' },
    beyondCoursework: ['Pharmacy experience or shadowing', 'Letters of reference', 'Interview'],
    tips: [
      { title: 'The PCAT has been retired', body: 'Programs now lean more on coursework, which makes prerequisite grades more important.' },
      { title: 'Some programs admit before a degree', body: 'Several PharmD programs accept students who have finished prerequisites without a bachelor degree.' },
    ],
    faqs: [
      { question: 'Is biochemistry required?', answer: 'Some programs require it and others include it in the curriculum. Check your targets.' },
    ],
  },
  {
    slug: 'pre-dental',
    name: 'Pre-Dental',
    degree: 'DDS / DMD',
    metaTitle: 'Dental School Prerequisites Checklist (DDS & DMD)',
    description: 'Typical dental school prerequisites, the DAT timeline, and a free checklist of your remaining courses.',
    intro: 'Dental school prerequisites resemble pre-med, and the DAT sets the pace for finishing biology and chemistry.',
    courses: [
      { title: 'General Biology I', credits: 4 },
      { title: 'General Biology II', credits: 4 },
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Organic Chemistry I', credits: 4 },
      { title: 'Organic Chemistry II', credits: 4 },
      { title: 'Biochemistry', credits: 3 },
      { title: 'Physics I', credits: 4 },
      { title: 'Physics II', credits: 4 },
      { title: 'English Composition', credits: 3 },
    ],
    applicationService: { name: 'ADEA (AADSAS)', url: 'https://www.adea.org' },
    beyondCoursework: ['DAT score', 'Dental shadowing', 'Manual dexterity experience', 'Letters of evaluation'],
    tips: [
      { title: 'Finish DAT subjects first', body: 'Biology, general chemistry and organic chemistry are all tested.' },
      { title: 'Texas uses TMDSAS', body: 'Apply through TMDSAS for Texas public dental schools.' },
    ],
    faqs: [
      { question: 'When should I take the DAT?', answer: 'Many applicants test the spring before applying so scores are ready when the cycle opens.' },
    ],
  },
  {
    slug: 'pre-vet',
    name: 'Pre-Vet',
    degree: 'DVM / VMD',
    metaTitle: 'Vet School Prerequisites Checklist (DVM)',
    description: 'Common veterinary school prerequisites and experience, with a free checklist to track what is left.',
    intro: 'Veterinary programs have some of the longest prerequisite lists, and they differ noticeably between colleges.',
    courses: [
      { title: 'General Biology I', credits: 4 },
      { title: 'General Biology II', credits: 4 },
      { title: 'General Chemistry I', credits: 4 },
      { title: 'General Chemistry II', credits: 4 },
      { title: 'Organic Chemistry I', credits: 4 },
      { title: 'Biochemistry', credits: 3 },
      { title: 'Physics I', credits: 4 },
      { title: 'Microbiology', credits: 4 },
      { title: 'Genetics', credits: 3 },
      { title: 'Statistics', credits: 3 },
    ],
    applicationService: { name: 'AAVMC (VMCAS)', url: 'https://www.aavmc.org' },
    beyondCoursework: ['Veterinary and animal experience hours', 'Research where relevant', 'Letters of evaluation'],
    tips: [
      { title: 'Build a per-college list', body: 'Courses such as animal nutrition or upper-level biology are required by some colleges only.' },
      { title: 'Log experience as you go', body: 'Record dates, hours and supervisors while they are fresh.' },
    ],
    faqs: [
      { question: 'Is the GRE required for vet school?', answer: 'Many colleges no longer require it, but check each one for the current cycle.' },
    ],
  },
  {
    slug: 'pre-ot',
    name: 'Pre-OT',
    degree: 'OTD / MOT',
    metaTitle: 'Occupational Therapy School Prerequisites Checklist',
    description: 'Typical occupational therapy prerequisites and observation hours, plus a free checklist of your remaining courses.',
    intro: 'OT programs balance life sciences with behavioral sciences, so psychology coursework carries real weight.',
    courses: [
      { title: 'Human Anatomy', credits: 4 },
      { title: 'Human Physiology', credits: 4 },
      { title: 'Statistics', credits: 3 },
      { title: 'Psychology', credits: 3 },
      { title: 'Developmental Psychology', credits: 3 },
      { title: 'Abnormal Psychology', credits: 3 },
      { title: 'Sociology', credits: 3, note: 'Anthropology is often accepted' },
      { title: 'Medical Terminology', credits: 1 },
    ],
    applicationService: { name: 'AOTA', url: 'https://www.aota.org' },
    beyondCoursework: ['Occupational therapy observation hours', 'Letters of reference', 'Personal statement'],
    tips: [
      { title: 'Compare OTD and master programs', body: 'Length, cost and capstone expectations differ.' },
      { title: 'Confirm lab expectations', body: 'Anatomy and physiology commonly need a lab.' },
    ],
    faqs: [
      { question: 'Which application service do OT programs use?', answer: 'Many use OTCAS, while some take applications directly.' },
    ],
  },
];

export function getPathway(slug: string): Pathway | undefined {
  return PATHWAYS.find((pathway) => pathway.slug === slug);
}
