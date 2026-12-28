import type { ServiceSlug } from '@/content/services';

export type IndustrySlug =
  | 'healthcare'
  | 'information-technology'
  | 'engineering'
  | 'finance'
  | 'pharma-scientific'
  | 'executive-staffing'
  | 'aerospace'
  | 'manufacturing'
  | 'federal-state';

export interface IndustryFaq {
  question: string;
  answer: string;
}

export interface IndustryModelFit {
  slug: ServiceSlug;
  context: string;
}

interface IndustryBase {
  href: `/industries/${IndustrySlug}`;
  name: string;
  shortName: string;
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  photo: {
    stem: string;
    src: string;
    alt: string;
    width: number;
    height: number;
    crop: string;
  };
  overview: string;
  modelsHeading: string;
  modelsLead: string;
  ctaHeading: string;
  ctaLead: string;
  faqHeading: string;
  roleCategories: readonly string[];
  considerations: readonly string[];
  hiringModels: readonly IndustryModelFit[];
  faqs: readonly IndustryFaq[];
}

interface HealthcareEditorial {
  slug: 'healthcare';
  editorialPhotos: {
    expertise: { src: string; alt: string };
    roles: { src: string; alt: string };
  };
  rolesHeading: string;
  rolesLead: string;
  considerationsHeading: string;
  considerationsLead: string;
  introHeading: string;
  introParagraphs: readonly string[];
}

export type IndustryRecord = IndustryBase & (
  | HealthcareEditorial
  | { slug: Exclude<IndustrySlug, 'healthcare'> }
);

export const INDUSTRIES: readonly IndustryRecord[] = [
  {
    slug: 'healthcare',
    href: '/industries/healthcare',
    name: 'Healthcare',
    shortName: 'Healthcare',
    featured: true,
    metaTitle: 'Healthcare Staffing | Centstone Services',
    metaDescription: 'Staff a hospital unit, outpatient clinic or care team with clinicians who know the setting and can work the shifts you need.',
    photo: {
      stem: 'healthcare',
      src: '/centstone/photos/healthcare.webp',
      alt: 'Clinician speaking with a colleague in a hospital corridor',
      width: 1672,
      height: 941,
      crop: '74% 38%',
    },
    overview: 'Staff a hospital unit, outpatient clinic or care team with clinicians who know the setting and can work the shifts you need.',
    editorialPhotos: {
      expertise: {
        src: '/centstone/photos/healthcare-team.webp',
        alt: 'Three healthcare professionals discussing care in a hospital corridor',
      },
      roles: {
        src: '/centstone/photos/healthcare-patient.webp',
        alt: 'A nurse listening to a patient at his bedside',
      },
    },
    introHeading: 'Healthcare Staffing Expertise',
    introParagraphs: [
      'Centstone connects healthcare organizations with nursing, allied health and clinical support professionals. Our recruitment approach considers specialty experience, licensing requirements and patient care environments to support immediate and long-term staffing needs.',
    ],
    roleCategories: [
      'Registered nurses and specialty nurses',
      'Radiologic technologists and respiratory therapists',
      'Patient care technicians',
      'Unit coordinators',
      'Medical records specialists',
    ],
    considerations: [
      'Patient population, level of care and recent specialty experience',
      'License requirements for the work location and any facility credentials',
      'Shift length, weekend rotation, floating and on-call duties',
      'Orientation dates and the number of shifts that need coverage',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Cover a leave of absence or add staff when patient volume rises.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Give a clinician and the unit time to assess the schedule and workload before discussing a permanent offer.',
      },
      {
        slug: 'direct-hiring',
        context: 'Hire a charge nurse to supervise the unit or a clinic coordinator to manage daily scheduling.',
      },
    ],
    faqs: [
      {
        question: 'What should I include in a request for a travel nurse?',
        answer: 'Include the unit, location, shift pattern, expected dates and required specialty experience. Mention whether the nurse may float to other units.',
      },
      {
        question: 'Does my experience in another care setting count?',
        answer: 'Describe the patients you cared for and the procedures you performed. Ask the recruiter which skills transfer and which recent unit experience the facility requires.',
      },
      {
        question: 'How do I check license requirements before applying?',
        answer: 'Review the listing for the work location and required license. If anything is unclear, confirm the facility’s requirements with the recruiter before accepting an assignment.',
      },
    ],
    rolesHeading: 'Clinical and Support Professionals',
    rolesLead: 'Healthcare teams depend on skilled professionals across patient care, diagnostics and clinical administration.',
    considerationsHeading: 'Our Approach to Healthcare Recruitment',
    considerationsLead: 'We assess clinical experience, credential requirements, shift availability and facility-specific expectations when identifying suitable candidates.',
    modelsHeading: 'Staffing around patient demand',
    modelsLead: 'Is the gap on the next schedule or on every schedule?',
    ctaHeading: 'Looking for coverage or a shift?',
    ctaLead: 'Tell us where you need help or check the latest clinical openings.',
    faqHeading: 'Healthcare staffing questions',
  },
  {
    slug: 'information-technology',
    href: '/industries/information-technology',
    name: 'Information Technology',
    shortName: 'Technology',
    featured: true,
    metaTitle: 'Information Technology Staffing | Centstone Services',
    metaDescription: 'Find developers, cloud engineers and infrastructure specialists for the systems you run and the software you’re building.',
    photo: {
      stem: 'technology',
      src: '/centstone/photos/technology.webp',
      alt: 'Technology professional focused on software work at a desktop monitor',
      width: 1672,
      height: 941,
      crop: '80% 24%',
    },
    overview: 'Find developers, cloud engineers and infrastructure specialists for the systems you run and the software you’re building.',
    roleCategories: [
      'Software developers and full-stack engineers',
      'Cloud engineers and DevOps specialists',
      'Data engineers and database administrators',
      'Network and systems administrators',
      'Software test engineers and technical project managers',
    ],
    considerations: [
      'Languages, frameworks, databases and cloud platforms in use',
      'Development work versus infrastructure and production support',
      'Release dates, time zone overlap and on-call rotation',
      'Code reviews, technical interviews and any work sample you’ll request',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Add a specialist for a cloud migration, integration or testing cycle.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Work with a developer through a release and review their code, documentation and collaboration before an offer.',
      },
      {
        slug: 'direct-hiring',
        context: 'Hire a long-term owner for a product, internal platform or network.',
      },
    ],
    faqs: [
      {
        question: 'Do candidates need every tool on our list?',
        answer: 'Pick the tools they’ll use without training in the first few weeks. If experience with a similar framework is enough, say so in the job description.',
      },
      {
        question: 'How should I describe a migration on my resume?',
        answer: 'Name the original and new platforms, explain the part you handled and describe how you tested the change. Leave out private code and customer data.',
      },
      {
        question: 'What should we tell remote candidates about on-call work?',
        answer: 'Share the time zone, rotation frequency, response expectations and any required trips to the office or data center.',
      },
    ],
    modelsHeading: 'From migration to maintenance',
    modelsLead: 'Who takes responsibility for the system once it goes live?',
    ctaHeading: 'Who will own your next release?',
    ctaLead: 'Tell us where you need technical help or find an opening that matches your stack.',
    faqHeading: 'Questions about technology roles',
  },
  {
    slug: 'engineering',
    href: '/industries/engineering',
    name: 'Engineering',
    shortName: 'Engineering',
    featured: true,
    metaTitle: 'Engineering Staffing | Centstone Services',
    metaDescription: 'Bring in mechanical, electrical or controls engineers for design reviews, testing and work at the project site.',
    photo: {
      stem: 'engineering',
      src: '/centstone/photos/engineering.webp',
      alt: 'Engineer wearing safety glasses inspecting precision machining equipment',
      width: 1536,
      height: 1024,
      crop: '50% 35%',
    },
    overview: 'Bring in mechanical, electrical or controls engineers for design reviews, testing and work at the project site.',
    roleCategories: [
      'Mechanical design engineers',
      'Electrical, controls and instrumentation engineers',
      'Civil and structural engineers',
      'CAD technicians and drafters',
      'Test and reliability engineers',
    ],
    considerations: [
      'Engineering discipline and level of design responsibility',
      'CAD, modeling or controls software and the versions your team uses',
      'Prototype, test, installation or commissioning milestones',
      'Site access, travel, field hours and required safety training',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Bring in a designer to finish a drawing package or a field engineer for commissioning.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'See how an engineer handles design changes and field feedback before discussing a permanent role.',
      },
      {
        slug: 'direct-hiring',
        context: 'Hire a technical lead to maintain design standards across projects.',
      },
    ],
    faqs: [
      {
        question: 'Can we recruit for several disciplines on one project?',
        answer: 'Yes. Give us the shared schedule, then list the deliverables and start dates for each discipline. Design and field teams may need to start at different times.',
      },
      {
        question: 'How specific should we be about design software?',
        answer: 'Name the file formats, tools and versions the team uses. Explain whether someone must edit existing models immediately or can learn the software during onboarding.',
      },
      {
        question: 'What should I ask about a field assignment?',
        answer: 'Ask how often you’ll be on site, how far you’ll travel and whether startup work involves nights or weekends. Confirm which site training you’ll need.',
      },
    ],
    modelsHeading: 'Hiring around project milestones',
    modelsLead: 'Decide who needs to stay involved after the handoff to operations.',
    ctaHeading: 'What’s the next milestone?',
    ctaLead: 'Share a project need or look for engineering work in your specialty.',
    faqHeading: 'Engineering hiring questions',
  },
  {
    slug: 'finance',
    href: '/industries/finance',
    name: 'Finance',
    shortName: 'Finance',
    featured: true,
    metaTitle: 'Finance Staffing | Centstone Services',
    metaDescription: 'Get accounting and financial reporting support for month-end close, audit season and year-round operations.',
    photo: {
      stem: 'finance',
      src: '/centstone/photos/finance.webp',
      alt: 'Two finance professionals reviewing a chart together at a conference table',
      width: 1536,
      height: 1024,
      crop: '56% 36%',
    },
    overview: 'Get accounting and financial reporting support for month-end close, audit season and year-round operations.',
    roleCategories: [
      'Staff, senior and cost accountants',
      'Financial planning and analysis specialists',
      'Accounts payable and receivable specialists',
      'Internal auditors and controls analysts',
      'Finance managers and controllers',
    ],
    considerations: [
      'Month-end, quarterly and year-end reporting dates',
      'Accounting software, ERP systems and spreadsheet skills',
      'Accounts to reconcile and reports to prepare',
      'Review responsibilities, approval limits and peak hours',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Prepare audit schedules, reconcile accounts or support a financial system changeover.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Review accuracy and communication through a close cycle before considering a permanent offer.',
      },
      {
        slug: 'direct-hiring',
        context: 'Recruit a controller or analyst to take responsibility for recurring reports and forecasts.',
      },
    ],
    faqs: [
      {
        question: 'How do we estimate the help we need for an audit?',
        answer: 'List the schedules still outstanding, the due dates and who will review each item. Note any work that needs an experienced accountant rather than data entry support.',
      },
      {
        question: 'What financial information should we share?',
        answer: 'The type of reporting, software and deadlines are enough to start. Keep account numbers, payroll files and confidential statements out of the inquiry.',
      },
      {
        question: 'How can I show my month-end experience?',
        answer: 'Name the reconciliations or journal entries you handled, the software you used and the point in the close when you handed work to a reviewer.',
      },
    ],
    modelsHeading: 'Coverage for one close or many',
    modelsLead: 'A short reporting backlog and an open controller position need different searches.',
    ctaHeading: 'A deadline on the calendar?',
    ctaLead: 'Tell us what’s due or browse accounting and finance openings.',
    faqHeading: 'Finance staffing questions',
  },
  {
    slug: 'pharma-scientific',
    href: '/industries/pharma-scientific',
    name: 'Pharma & Scientific',
    shortName: 'Pharma & Scientific',
    featured: false,
    metaTitle: 'Pharma & Scientific Staffing | Centstone Services',
    metaDescription: 'Find laboratory and research staff with experience in your methods, instruments and documentation requirements.',
    photo: {
      stem: 'pharma-scientific',
      src: '/centstone/photos/pharma-scientific.webp',
      alt: 'Scientist wearing protective eyewear adjusting a laboratory microscope',
      width: 1536,
      height: 1024,
      crop: '55% 32%',
    },
    overview: 'Find laboratory and research staff with experience in your methods, instruments and documentation requirements.',
    roleCategories: [
      'Laboratory technicians and research associates',
      'Analytical and quality control scientists',
      'Formulation scientists',
      'Laboratory documentation specialists',
      'Clinical research coordinators',
    ],
    considerations: [
      'Research phase, sample types and testing volume',
      'Methods, instruments and software used at the bench',
      'Lab notebooks, sample records and review procedures',
      'On-site hours, training and coverage for time-sensitive work',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Add bench support during a testing backlog or a defined phase of a study.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Review technique, recordkeeping and teamwork during an assignment before discussing a permanent position.',
      },
      {
        slug: 'direct-hiring',
        context: 'Hire a scientist to develop methods or lead an ongoing research program.',
      },
    ],
    faqs: [
      {
        question: 'How should we describe instrument experience?',
        answer: 'Name the instrument and method. Specify whether the person will prepare samples, operate the instrument, troubleshoot runs or interpret results.',
      },
      {
        question: 'What should I include about documentation on my resume?',
        answer: 'Describe the records you maintained, the software you used and any review duties. Keep study participants, proprietary methods and unpublished results private.',
      },
      {
        question: 'Can we request help for one phase of a study?',
        answer: 'Yes. Share the expected dates, required training and the point at which another researcher will take over the work.',
      },
    ],
    modelsHeading: 'Staffing a study or a standing lab',
    modelsLead: 'Consider how the workload changes between research phases.',
    ctaHeading: 'Where is the research headed?',
    ctaLead: 'Discuss laboratory staffing or explore scientific openings.',
    faqHeading: 'Questions from labs and researchers',
  },
  {
    slug: 'executive-staffing',
    href: '/industries/executive-staffing',
    name: 'Executive Staffing',
    shortName: 'Executive Staffing',
    featured: false,
    metaTitle: 'Executive Staffing | Centstone Services',
    metaDescription: 'Recruit a department head, director or senior executive with experience making the decisions your organization faces next.',
    photo: {
      stem: 'executive-staffing',
      src: '/centstone/photos/executive-staffing.webp',
      alt: 'Executive candidate speaking thoughtfully in a conference room meeting',
      width: 1536,
      height: 1024,
      crop: '50% 22%',
    },
    overview: 'Recruit a department head, director or senior executive with experience making the decisions your organization faces next.',
    roleCategories: [
      'Department heads and functional directors',
      'Operations and program directors',
      'Technology and engineering leaders',
      'Senior finance executives',
    ],
    considerations: [
      'Immediate business priorities and first-year goals',
      'Team size, budget authority and reporting relationships',
      'Decisions the leader can make independently',
      'Interview participants and when to share sensitive details',
    ],
    hiringModels: [
      {
        slug: 'direct-hiring',
        context: 'Recruit a permanent leader to build the team, set budgets and take responsibility for results.',
      },
      {
        slug: 'contract-hiring',
        context: 'Bring in an interim leader to guide a department through a transition while you plan the permanent search.',
      },
    ],
    faqs: [
      {
        question: 'How can we start a confidential search?',
        answer: 'Call (332) 255-7171 to discuss who should be involved and what can be shared. Leave names and details about current employees out of the online form.',
      },
      {
        question: 'How do we compare candidates with different titles?',
        answer: 'Ask each person about a decision similar to one the new leader will face. Compare the resources they controlled, the tradeoffs they weighed and the results they tracked.',
      },
      {
        question: 'What should I ask before pursuing an executive role?',
        answer: 'Ask why the position is open, who sets priorities and which decisions you’ll own. Find out how the organization will assess the first year.',
      },
    ],
    modelsHeading: 'Permanent or interim leadership?',
    modelsLead: 'Consider whether the business needs someone to set a long-term direction or manage a transition.',
    ctaHeading: 'Planning a leadership change?',
    ctaLead: 'Discuss your search with a recruiter or browse publicly listed leadership roles.',
    faqHeading: 'Executive search questions',
  },
  {
    slug: 'aerospace',
    href: '/industries/aerospace',
    name: 'Aerospace',
    shortName: 'Aerospace',
    featured: false,
    metaTitle: 'Aerospace Staffing | Centstone Services',
    metaDescription: 'Recruit engineers, technicians and inspectors for aircraft systems, production, testing and maintenance.',
    photo: {
      stem: 'aerospace',
      src: '/centstone/photos/aerospace.webp',
      alt: 'Aerospace technician wearing safety glasses inspecting a turbine assembly',
      width: 1672,
      height: 941,
      crop: '78% 34%',
    },
    overview: 'Recruit engineers, technicians and inspectors for aircraft systems, production, testing and maintenance.',
    roleCategories: [
      'Structures and systems engineers',
      'Avionics and maintenance technicians',
      'Quality inspectors',
      'Manufacturing and tooling engineers',
      'Technical writers and program coordinators',
    ],
    considerations: [
      'Aircraft system, component or technical discipline',
      'Engineering drawings, test procedures and inspection tools',
      'Hangar, production floor or lab location and shift schedule',
      'Documentation, site access and qualifications required for the program',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Add test engineers for a verification phase or technicians for a maintenance window.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Assess practical troubleshooting and handoff notes before considering a permanent position.',
      },
      {
        slug: 'direct-hiring',
        context: 'Build a core team responsible for systems engineering, quality or maintenance planning.',
      },
    ],
    faqs: [
      {
        question: 'Which project details can we share initially?',
        answer: 'A general description of the system, the work site and the project phase is enough. Leave restricted drawings, program identifiers and technical files out of the form.',
      },
      {
        question: 'Does every position require a clearance?',
        answer: 'Requirements vary by role and site. Check the listing and confirm any eligibility or access requirements with the hiring organization.',
      },
      {
        question: 'How should I describe my engineering experience?',
        answer: 'Explain what you designed, tested or inspected and how you documented the work. Separate hands-on experience from design review or supervisory duties.',
      },
    ],
    modelsHeading: 'Hiring through a program cycle',
    modelsLead: 'Consider where the work goes after testing or delivery.',
    ctaHeading: 'Planning the next program phase?',
    ctaLead: 'Discuss a technical assignment or look for aerospace openings.',
    faqHeading: 'Aerospace hiring questions',
  },
  {
    slug: 'manufacturing',
    href: '/industries/manufacturing',
    name: 'Manufacturing',
    shortName: 'Manufacturing',
    featured: false,
    metaTitle: 'Manufacturing Staffing | Centstone Services',
    metaDescription: 'Staff a production line, cover a shift or hire the technicians who keep your equipment running.',
    photo: {
      stem: 'manufacturing',
      src: '/centstone/photos/manufacturing.webp',
      alt: 'Manufacturing specialist in safety vest and hearing protection on a production floor',
      width: 1672,
      height: 941,
      crop: '78% 28%',
    },
    overview: 'Staff a production line, cover a shift or hire the technicians who keep your equipment running.',
    roleCategories: [
      'Machine operators and assemblers',
      'Quality inspectors and test technicians',
      'Maintenance and reliability technicians',
      'Process and manufacturing engineers',
      'Shift leads and production coordinators',
    ],
    considerations: [
      'Start and end times, overtime and weekend rotations',
      'Machine types, setup duties and equipment experience',
      'Inspection methods, gauges and quality checks',
      'Plant conditions, protective equipment and safety orientation',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Add operators for a seasonal order or bring in technicians during a line changeover.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Review machine setup, quality checks and shift handoffs together before a permanent offer.',
      },
      {
        slug: 'direct-hiring',
        context: 'Hire a shift supervisor or maintenance lead to support the line year-round.',
      },
    ],
    faqs: [
      {
        question: 'Can we hire for a single production run?',
        answer: 'Yes. Share the run dates, headcount by shift and training time. Include any setup or cleanup work before and after production.',
      },
      {
        question: 'What equipment details help narrow the search?',
        answer: 'List the machines and controls in use. Specify whether the operator loads parts, changes tooling, adjusts settings or troubleshoots faults.',
      },
      {
        question: 'What should I ask about rotating shifts?',
        answer: 'Ask how often the rotation changes, whether weekends are scheduled and when overtime is required. Check if training takes place on a different shift.',
      },
    ],
    modelsHeading: 'Staffing for changes in output',
    modelsLead: 'Look at the order schedule beyond the next production run.',
    ctaHeading: 'Which shift needs coverage?',
    ctaLead: 'Tell us about your production schedule or find work on the plant floor.',
    faqHeading: 'Manufacturing staffing questions',
  },
  {
    slug: 'federal-state',
    href: '/industries/federal-state',
    name: 'Federal & State',
    shortName: 'Federal & State',
    featured: false,
    metaTitle: 'Federal & State Staffing | Centstone Services',
    metaDescription: 'Define the duties, work location and eligibility requirements for administrative, technical and public program roles.',
    photo: {
      stem: 'federal-state',
      src: '/centstone/photos/federal-state.webp',
      alt: 'Two professionals reviewing project plans outside a civic building',
      width: 1536,
      height: 1024,
      crop: '50% 32%',
    },
    overview: 'Define the duties, work location and eligibility requirements for administrative, technical and public program roles.',
    roleCategories: [
      'Administrative assistants and records specialists',
      'Program coordinators',
      'IT support and systems specialists',
      'Budget and reporting analysts',
      'Project coordinators',
    ],
    considerations: [
      'Program duties, work location and on-site expectations',
      'Authorized dates and any limits on the assignment',
      'Required qualifications, documents and review steps',
      'Who confirms eligibility and approves a start date',
    ],
    hiringModels: [
      {
        slug: 'contract-hiring',
        context: 'Plan coverage for a records project or reporting period with an approved end date.',
      },
      {
        slug: 'contract-to-direct-hiring',
        context: 'Discuss a possible move to a permanent role only if the hiring process allows it.',
      },
      {
        slug: 'direct-hiring',
        context: 'Consider an ongoing position when the organization has approval to hire directly.',
      },
    ],
    faqs: [
      {
        question: 'Where can I confirm eligibility requirements?',
        answer: 'Use the official posting and contact the hiring organization if a requirement is unclear. A job title alone doesn’t tell you which checks or documents apply.',
      },
      {
        question: 'What if a program has a fixed end date?',
        answer: 'Include the authorized dates in the position description. If additional funding is pending, explain that an extension is uncertain.',
      },
      {
        question: 'What information belongs in a staffing request?',
        answer: 'Share the duties, location and expected dates. Keep personnel records, identification numbers and restricted agency information out of the form.',
      },
    ],
    modelsHeading: 'How long is the work authorized?',
    modelsLead: 'The hiring organization’s rules determine which arrangements are available.',
    ctaHeading: 'Questions about a public role?',
    ctaLead: 'Discuss the position or review available postings for application instructions.',
    faqHeading: 'Public-sector hiring questions',
  },
] as const;

export const FEATURED_INDUSTRIES = INDUSTRIES.filter(i => i.featured);

export function getIndustryBySlug(slug: string): IndustryRecord | undefined {
  return INDUSTRIES.find(industry => industry.slug === slug);
}

export function getOtherIndustries(slug: IndustrySlug): readonly IndustryRecord[] {
  return INDUSTRIES.filter(industry => industry.slug !== slug);
}
