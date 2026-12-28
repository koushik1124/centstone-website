export type StaffingNeed =
  | 'temporary-project'
  | 'potential-long-term'
  | 'permanent-position'
  | 'not-sure';

export type EngagementDuration =
  | 'defined-period'
  | 'temporary-with-extension'
  | 'long-term'
  | 'not-sure';

export type EvaluateBeforePermanent = 'yes' | 'no' | 'not-sure';

export interface HiringModelAnswers {
  need: StaffingNeed;
  duration: EngagementDuration;
  evaluateFirst: EvaluateBeforePermanent;
}

export type HiringModelRecommendationKey =
  | 'contract-hiring'
  | 'contract-to-direct-hiring'
  | 'direct-hiring'
  | 'discuss';

export interface HiringModelRecommendation {
  key: HiringModelRecommendationKey;
  title: string;
  explanation: string;
  serviceHref: `/services/${Exclude<HiringModelRecommendationKey, 'discuss'>}` | null;
  reasonTag: 'clear-match' | 'mixed-signals' | 'ambiguous';
}

export const SELECTOR_QUESTIONS = [
  {
    id: 'need',
    prompt: 'What are you hiring for?',
    options: [
      { value: 'temporary-project', label: 'Temporary project' },
      { value: 'potential-long-term', label: 'A role that could become permanent' },
      { value: 'permanent-position', label: 'Permanent position' },
      { value: 'not-sure', label: 'Not sure yet' },
    ],
  },
  {
    id: 'duration',
    prompt: 'How long will you need someone?',
    options: [
      { value: 'defined-period', label: 'A set period' },
      {
        value: 'temporary-with-extension',
        label: 'A temporary assignment that could run longer',
      },
      { value: 'long-term', label: 'Long term' },
      { value: 'not-sure', label: 'Not sure yet' },
    ],
  },
  {
    id: 'evaluateFirst',
    prompt:
      'Would you like to work together on contract before making a permanent offer?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'not-sure', label: 'Not sure' },
    ],
  },
] as const;

export function recommendHiringModel(
  answers: HiringModelAnswers
): HiringModelRecommendation {
  const { need, duration, evaluateFirst } = answers;

  // 1. Explicit contradictions — never force an unsuitable model.
  if (need === 'temporary-project' && duration === 'long-term') {
    return {
      key: 'discuss',
      title: 'Discuss your requirements',
      explanation:
        'Your project has a long timeline. Will the work end at delivery, or will you need someone to maintain it afterward?',
      serviceHref: null,
      reasonTag: 'mixed-signals',
    };
  }

  if (need === 'permanent-position' && duration === 'defined-period') {
    return {
      key: 'discuss',
      title: 'Discuss your requirements',
      explanation:
        'You’ve described a permanent job with an end date. Is that the end of the assignment or the date you’d like someone to join your payroll?',
      serviceHref: null,
      reasonTag: 'mixed-signals',
    };
  }

  if (
    need === 'temporary-project' &&
    duration === 'defined-period' &&
    evaluateFirst === 'yes'
  ) {
    return {
      key: 'discuss',
      title: 'Discuss your requirements',
      explanation:
        'If the project could lead to a job, decide when you’ll review the work and discuss a permanent offer.',
      serviceHref: null,
      reasonTag: 'mixed-signals',
    };
  }

  if (
    need === 'potential-long-term' &&
    duration === 'defined-period' &&
    evaluateFirst === 'no'
  ) {
    return {
      key: 'discuss',
      title: 'Discuss your requirements',
      explanation:
        'The work has an end date but could continue. Tell us what would need to happen for you to keep the position open.',
      serviceHref: null,
      reasonTag: 'mixed-signals',
    };
  }

  // 2. Explicit Contract to Direct Hiring signals.
  if (need === 'potential-long-term') {
    if (duration === 'long-term' && evaluateFirst === 'no') {
      return {
        key: 'direct-hiring',
        title: 'Direct Hiring',
        explanation:
        'You expect the work to continue and want someone to join your team directly. Start with a permanent search.',
        serviceHref: '/services/direct-hiring',
        reasonTag: 'clear-match',
      };
    }

    return {
      key: 'contract-to-direct-hiring',
      title: 'Contract to Direct Hiring',
      explanation:
        'You see a possible long-term role. A contract gives you and the candidate time to work together before either of you commits.',
      serviceHref: '/services/contract-to-direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  if (need === 'permanent-position' && evaluateFirst === 'yes') {
    return {
      key: 'contract-to-direct-hiring',
      title: 'Contract to Direct Hiring',
      explanation:
        'You’re hiring for a permanent position and want to start with a contract. Agree on the work you’ll review and when you’ll discuss an offer.',
      serviceHref: '/services/contract-to-direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  if (
    need === 'temporary-project' &&
    evaluateFirst === 'yes' &&
    duration === 'temporary-with-extension'
  ) {
    return {
      key: 'contract-to-direct-hiring',
      title: 'Contract to Direct Hiring',
      explanation:
        'You may extend the assignment or hire permanently. Set a review date so the candidate knows when to expect a decision.',
      serviceHref: '/services/contract-to-direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  // 3. Explicit Direct Hiring signals.
  if (need === 'permanent-position') {
    return {
      key: 'direct-hiring',
      title: 'Direct Hiring',
      explanation:
        'You’re ready to offer a permanent job from day one. We can focus the search on people looking for that commitment.',
      serviceHref: '/services/direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  // 4. Explicit Contract Hiring signals.
  if (need === 'temporary-project') {
    if (evaluateFirst === 'yes' && duration === 'not-sure') {
      return {
        key: 'discuss',
        title: 'Discuss your requirements',
        explanation:
        'You need project help and might hire permanently. Tell us what work could continue once the project ends.',
        serviceHref: null,
        reasonTag: 'mixed-signals',
      };
    }

    return {
      key: 'contract-hiring',
      title: 'Contract Hiring',
      explanation:
        'A contract lets you bring in the skills you need for the project. Start by defining the work and the expected end date.',
      serviceHref: '/services/contract-hiring',
      reasonTag: 'clear-match',
    };
  }

  // 5. Need is "not-sure" — infer only when remaining answers agree clearly.
  if (duration === 'long-term' && evaluateFirst === 'no') {
    return {
      key: 'direct-hiring',
      title: 'Direct Hiring',
      explanation:
        'You expect ongoing work and prefer to hire directly. Start by outlining the responsibilities of the permanent position.',
      serviceHref: '/services/direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  if (duration === 'long-term' && evaluateFirst === 'yes') {
    return {
      key: 'contract-to-direct-hiring',
      title: 'Contract to Direct Hiring',
      explanation:
        'You’d like to work together first. Use the contract period to see how the candidate handles the responsibilities of the permanent role.',
      serviceHref: '/services/contract-to-direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  if (duration === 'temporary-with-extension' && evaluateFirst === 'yes') {
    return {
      key: 'contract-to-direct-hiring',
      title: 'Contract to Direct Hiring',
      explanation:
        'The assignment could continue. Discuss the conditions for a permanent offer before the contract starts.',
      serviceHref: '/services/contract-to-direct-hiring',
      reasonTag: 'clear-match',
    };
  }

  if (duration === 'defined-period' && evaluateFirst !== 'yes') {
    return {
      key: 'contract-hiring',
      title: 'Contract Hiring',
      explanation:
        'You need help for a set period. Share the start and end dates so candidates can confirm availability.',
      serviceHref: '/services/contract-hiring',
      reasonTag: 'clear-match',
    };
  }

  // 6. Genuinely ambiguous answers.
  return {
    key: 'discuss',
    title: 'Discuss your requirements',
    explanation:
        'More than one option could work. Tell us what needs to get done and whether you expect the job to continue.',
    serviceHref: null,
    reasonTag: 'ambiguous',
  };
}
