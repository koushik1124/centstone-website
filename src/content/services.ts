export type ServiceSlug =
  | 'contract-hiring'
  | 'contract-to-direct-hiring'
  | 'direct-hiring';

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceStep {
  number: string;
  title: string;
  description: string;
}

export interface ServiceRecord {
  slug: ServiceSlug;
  href: `/services/${ServiceSlug}`;
  name: string;
  shortName: string;
  need: string;
  summary: string;
  homepageAdvice: string;
  theme: string;
  metaTitle: string;
  metaDescription: string;
  photo: {
    src: string;
    alt: string;
    width: number;
    height: number;
    objectPosition: string;
  };
  introDescription: string;
  faqHeading: string;
  fitHeading: string;
  scenarioLabel: string;
  processHeading: string;
  prepareHeading: string;
  prepareLead: string;
  ctaHeading: string;
  ctaLead: string;
  explanationHeading: string;
  explanationParagraphs: readonly string[];
  comparison: {
    bestSuitedFor: string;
    duration: string;
    flexibility: string;
    conversion: string;
    scenario: string;
  };
  whenItMakesSense: readonly string[];
  illustrativeScenario: {
    title: string;
    description: string;
  };
  process: readonly ServiceStep[];
  preparation: readonly string[];
  faqs: readonly ServiceFaq[];
}

export const SERVICES: readonly ServiceRecord[] = [
  {
    slug: 'contract-hiring',
    href: '/services/contract-hiring',
    name: 'Contract Hiring',
    shortName: 'Contract',
    need: 'I need someone for a specific project.',
    summary: 'For a set period',
    homepageAdvice: 'Cover a leave of absence or bring in specialist skills for a project. Share the start date, expected duration, location and hours so candidates know the commitment.',
    theme: 'Someone for a set period',
    metaTitle: 'Contract Hiring | Centstone Services',
    metaDescription: 'Bring in help for a project, a busy season or a leave of absence.',
    photo: {
      src: '/centstone/photos/manufacturing.webp',
      alt: 'Manufacturing specialist wearing protective eyewear and hearing protection in a production facility',
      width: 1672,
      height: 941,
      objectPosition: '78% 28%',
    },
    introDescription: 'Bring in help for a project, a busy season or a leave of absence.',
    explanationHeading: 'A clear assignment with an end date',
    explanationParagraphs: [
      'For a seasonal peak or a leave of absence, define the work and the end date. If the workload changes, discuss an extension or a new scope before the assignment ends.',
      'Agree on hours, location and handoff responsibilities up front. If you later want to make a permanent offer, talk with the contractor and Centstone first.',
    ],
    comparison: {
      bestSuitedFor: 'Seasonal work, leave coverage or a project with a clear finish.',
      duration: 'A set period based on the work or shifts you need covered.',
      flexibility: 'High — scale staffing up or down as workload and project phases change.',
      conversion: 'Optional only if both sides agree to discuss a longer-term arrangement.',
      scenario: 'Add machine operators for a seasonal order.',
    },
    whenItMakesSense: [
      'You need a specialist for one phase of a project.',
      'A team member is taking leave and the work can’t wait.',
      'Your budget covers a seasonal increase in orders.',
      'You’re still deciding how much help you’ll need after the rush.',
    ],
    illustrativeScenario: {
      title: 'An extra production shift',
      description: 'When a manufacturing facility needs an additional shift for eight weeks, contract hiring can provide experienced operators for the production period — with planned training and an orderly handoff once the order ships.',
    },
    process: [
      {
        number: '01',
        title: 'Tell us what you need',
        description: 'Walk us through the work, the schedule and the date you need coverage to begin.',
      },
      {
        number: '02',
        title: 'Meet your shortlisted candidates',
        description: 'Ask about similar assignments and check that each person can cover the full schedule.',
      },
      {
        number: '03',
        title: 'Bring your new hire on board',
        description: 'Introduce the supervisor, arrange site access and agree on what to finish before the last shift.',
      },
    ],
    preparation: [
      'The work to complete and who will sign off',
      'Equipment, software or credentials needed on day one',
      'Work location, shift hours and start date',
      'Expected end date and any handoff time',
    ],
    faqs: [
      {
        question: 'What if the project runs longer than planned?',
        answer: 'Contact us before the assignment ends. We’ll check the contractor’s availability and discuss any changes to the terms with you.',
      },
      {
        question: 'Can we offer a permanent job later?',
        answer: 'You can discuss it with the contractor and Centstone. If a permanent job is already part of the plan, consider Contract to Direct Hiring from the start.',
      },
      {
        question: 'What if we only need coverage a few days a week?',
        answer: 'Share the exact days, hours and any flexibility. A consistent schedule makes it easier for candidates to confirm their availability.',
      },
    ],
    faqHeading: 'Contract questions',
    fitHeading: 'Is contract hiring right for you?',
    scenarioLabel: 'Contract hiring in practice',
    processHeading: 'How contract hiring works',
    prepareHeading: 'Before the assignment starts',
    prepareLead: 'If the end date could change, tell us what would trigger an extension.',
    ctaHeading: 'Which dates do you need covered?',
    ctaLead: 'Tell us when the work starts and what needs to be done by the last day.',
  },
  {
    slug: 'contract-to-direct-hiring',
    href: '/services/contract-to-direct-hiring',
    name: 'Contract to Direct Hiring',
    shortName: 'Contract to Direct',
    need: 'I want to evaluate someone before hiring permanently.',
    summary: 'Start on contract with the option to hire',
    homepageAdvice: 'Start with a contract. Decide what you’ll review together, when you’ll meet and how the job could change if the person joins your team permanently.',
    theme: 'A contract with a path to a permanent job',
    metaTitle: 'Contract to Direct Hiring | Centstone Services',
    metaDescription: 'Start with a contract and decide together whether a permanent role makes sense.',
    photo: {
      src: '/centstone/photos/technology.webp',
      alt: 'Technology professional working attentively at a desktop monitor',
      width: 1672,
      height: 941,
      objectPosition: '80% 22%',
    },
    introDescription: 'Start with a contract and decide together whether a permanent role makes sense.',
    explanationHeading: 'A chance to work together first',
    explanationParagraphs: [
      'A contract lets you see how a candidate works with your team. The candidate also gets to experience the role before considering a permanent offer.',
      'Set a review date and agree on specific goals. Decide who will give feedback and how you’ll handle a possible move to a permanent position.',
    ],
    comparison: {
      bestSuitedFor: 'A role that could become permanent after a working trial.',
      duration: 'An initial contract with an agreed date to discuss a permanent offer.',
      flexibility: 'Balanced — confirms working fit in the actual role before long-term commitment.',
      conversion: 'Built in — designed around transitioning into a permanent position when aligned.',
      scenario: 'Work with a developer through a release before deciding on a hire.',
    },
    whenItMakesSense: [
      'You expect to hire permanently but want to see how the work goes first.',
      'The candidate wants to experience the schedule or team before committing.',
      'You can give feedback throughout the assignment.',
      'Someone on your team can make a hiring decision at the agreed review date.',
    ],
    illustrativeScenario: {
      title: 'A developer’s first release',
      description: 'When a software team brings in a developer for a product release, both sides can evaluate code quality, feedback, deadlines and support rotations during the engagement before discussing a permanent offer after launch.',
    },
    process: [
      {
        number: '01',
        title: 'Describe both roles',
        description: 'Explain what the contract covers and how the responsibilities could change after a permanent offer.',
      },
      {
        number: '02',
        title: 'Agree on a review plan',
        description: 'Choose a manager, set a date and tell the candidate how you’ll assess the work.',
      },
      {
        number: '03',
        title: 'Discuss the next step',
        description: 'Review progress with the candidate. If you both want to continue, confirm the terms with Centstone before making the change.',
      },
    ],
    preparation: [
      'The first assignment and potential permanent duties',
      'Specific work you’ll use to assess performance',
      'Who will give feedback and approve an offer',
      'A review date and any conditions for a permanent hire',
    ],
    faqs: [
      {
        question: 'Is a permanent job guaranteed?',
        answer: 'No. Both sides need to agree, and the employer must be able to offer a permanent position. Confirm the conditions with Centstone before the assignment begins.',
      },
      {
        question: 'What if the role changes during the contract?',
        answer: 'Talk with the candidate and Centstone before changing the work. Revisit the responsibilities, review date and criteria for a permanent offer.',
      },
      {
        question: 'What should we cover at the review?',
        answer: 'Discuss examples of the work, feedback from the manager and the candidate’s experience. Leave time for questions about pay, schedule and responsibilities in the permanent role.',
      },
    ],
    faqHeading: 'Before you make an offer',
    fitHeading: 'When is a contract a good first step?',
    scenarioLabel: 'Contract to direct in practice',
    processHeading: 'From contract to a hiring decision',
    prepareHeading: 'Set expectations before day one',
    prepareLead: 'Candidates should know what you’ll review and when they can expect a decision.',
    ctaHeading: 'What would make this a lasting hire?',
    ctaLead: 'Tell us about the first assignment and the job you’d like it to become.',
  },
  {
    slug: 'direct-hiring',
    href: '/services/direct-hiring',
    name: 'Direct Hiring',
    shortName: 'Direct Hire',
    need: 'I\'m building a permanent team.',
    summary: 'For permanent roles',
    homepageAdvice: 'Hire directly onto your team when you have an ongoing need. Outline the role, salary range, essential skills and interview process before the search begins.',
    theme: 'A permanent employee from day one',
    metaTitle: 'Direct Hiring | Centstone Services',
    metaDescription: 'Hire a permanent employee who joins your payroll from the first day.',
    photo: {
      src: '/centstone/photos/executive-staffing.webp',
      alt: 'Two professionals in an executive interview conversation across a conference table',
      width: 1536,
      height: 1024,
      objectPosition: '50% 24%',
    },
    introDescription: 'Hire a permanent employee who joins your payroll from the first day.',
    explanationHeading: 'Recruit for a lasting position',
    explanationParagraphs: [
      'The person joins your payroll as a permanent employee from day one. This works well for roles with ongoing responsibilities, from specialist positions to department leadership.',
      'Identify who will make the decision and which skills are essential. Share the salary range, interview stages and expected start date with candidates early.',
    ],
    comparison: {
      bestSuitedFor: 'A permanent position with responsibilities that continue year-round.',
      duration: 'Ongoing employment with your organization from day one.',
      flexibility: 'Structured — focused search against defined role scope, skills and selection criteria.',
      conversion: 'Permanent from day one with direct onboarding onto your team.',
      scenario: 'Recruit a department head to manage a growing team.',
    },
    whenItMakesSense: [
      'You have approval for a permanent position.',
      'The work continues beyond the current project.',
      'The person will manage a team or own an ongoing responsibility.',
      'You’re ready to discuss compensation and make an offer after interviews.',
    ],
    illustrativeScenario: {
      title: 'A new department head',
      description: 'When an operations director retires, direct hiring focuses the search on a permanent successor ready to oversee multiple shifts and plan the annual budget — giving the interview team concrete priorities to evaluate with each candidate.',
    },
    process: [
      {
        number: '01',
        title: 'Plan the search',
        description: 'Tell us what the new hire needs to accomplish, who they’ll report to and what you can offer.',
      },
      {
        number: '02',
        title: 'Interview the candidates',
        description: 'Meet people whose experience fits the job. Ask each person how they’ve handled a challenge your team faces.',
      },
      {
        number: '03',
        title: 'Make an offer',
        description: 'Confirm pay, benefits and a start date with your chosen candidate, then welcome them as your employee.',
      },
    ],
    preparation: [
      'First-year priorities and reporting relationships',
      'Required qualifications and skills you can teach',
      'Salary range, benefits and work location',
      'Interview stages, decision makers and preferred start date',
    ],
    faqs: [
      {
        question: 'When should we discuss salary?',
        answer: 'Share an approved range with your recruiter before the search. Include any bonus or shift pay that candidates should consider when comparing offers.',
      },
      {
        question: 'Is direct hiring just for senior positions?',
        answer: 'No. It can work for any permanent position, from a staff accountant to a plant manager.',
      },
      {
        question: 'How do we confirm search fees?',
        answer: 'Ask Centstone to review fees and terms with you before the search begins. Email hr@centstone.com or call (332) 255-7171.',
      },
    ],
    faqHeading: 'Direct hire FAQs',
    fitHeading: 'Should you hire directly?',
    scenarioLabel: 'Direct hiring in practice',
    processHeading: 'How direct hiring works',
    prepareHeading: 'What candidates will want to know',
    prepareLead: 'Give us enough detail to answer questions about the job from the first conversation.',
    ctaHeading: 'Who’s missing from your team?',
    ctaLead: 'Share the position, the salary range and the experience that matters most.',
  },
] as const;

export function getServiceBySlug(slug: string): ServiceRecord | undefined {
  return SERVICES.find(service => service.slug === slug);
}

export const SERVICES_OVERVIEW_FAQS: readonly ServiceFaq[] = [
  {
    question: 'Can we use different hiring models on the same team?',
    answer: 'Yes. For example, you might hire a permanent supervisor and bring in contract operators for a busy season.',
  },
  {
    question: 'What if we don’t know how long the work will last?',
    answer: 'Start with the work you can plan for now. If you expect the job to continue, talk with us about an extension or a possible permanent position.',
  },
  {
    question: 'What affects the cost of a search?',
    answer: 'The type of hire, the work involved and the experience you need all matter. Ask your recruiter to walk you through the fees and terms for your role.',
  },
] as const;
