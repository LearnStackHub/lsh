/** One-year celebration campaign — safe to delete this folder when the drive ends. */

export const ANNIVERSARY_CAMPAIGN = {
  milestone: '1st Anniversary',
  headline: 'LearnStackHub 1st Anniversary – Industry-Ready Developer Cohorts',
  highlights: [
    'Live instructor-led training',
    'Daily hands-on coding',
    'Real-world projects',
    'Individual mentorship',
  ],
  schedule: '3 months · 5 days a week · 2 hours daily',
  tagline: 'Your Skills. Your Growth. Our Commitment.',
  dailyTimings: '7:30 PM – 9:30 PM IST',
  trainingDays: 'Monday – Friday',
  testDate: '25 January 2027',
  batchStart: 'February 2027',
  batchSize: 20,
  directSeats: 15,
  qualifierSeats: 5,
  scholarshipHeadline: '5 Merit-Based Scholarships per Track',
  scholarshipSubline: '100% training fee scholarship for the February 2027 cohort.',
};

export const ASSESSMENT_FEE = {
  disclaimer:
    'The assessment fee covers participation in the qualifier assessment only. It does not guarantee admission or scholarship selection.',
  refundPolicy:
    'Qualifier fee (₹399): non-refundable once your test slot is confirmed. Rescheduling is subject to availability before 22 January 2027.',
};

export const WHO_SHOULD_JOIN = {
  title: 'Who should join this program?',
  intro:
    'This cohort is intensive. Three months is enough to become interview-ready when you already have fundamentals — not to learn programming from absolute zero.',
  audience: [
    'Recent graduates looking to build practical development skills.',
    'Students who understand programming basics but lack implementation experience.',
    'Working professionals looking to upgrade their technical skills.',
    'Developers interested in AI-integrated application development.',
  ],
};

export const CAREER_SUPPORT = {
  title: 'Career Development & Placement Assistance',
  items: [
    'Resume preparation',
    'Technical mock interviews',
    'Interview preparation',
    'Career guidance',
    'Job opportunity referrals where available',
  ],
};

export const CORPORATE_COURSES = [
  {
    id: 'java-fullstack-ai',
    label: 'Java Full Stack Development with AI',
    prerequisites:
      'Core Java (OOP, collections, exceptions), basic SQL, and familiarity with HTML. Comfort writing small programs without step-by-step hand-holding.',
  },
  {
    id: 'aws-devops-ai',
    label: 'AWS DevOps with AI',
    prerequisites:
      'Linux basics, one programming language (Java/Python/JS), and idea of APIs/deployments. Prior exposure to Git and the command line recommended.',
  },
  {
    id: 'react',
    label: 'React Development with AI Integration',
    prerequisites:
      'JavaScript (ES6+, functions, arrays, async basics), HTML & CSS layout fundamentals, and basic HTTP/REST concepts.',
  },
];

/** One cross-track capstone — three track cohorts collaborate as a single product team. */
export const COHORT_TEAM_CAPSTONE = {
  title: 'Unified team capstone project',
  body: `Learners from all three tracks — Java Full Stack Development with AI, AWS DevOps with AI, and React Development with AI Integration — are organised into track-based squads that work together as **one product team** on a single, strong application.

• **Java squad:** APIs, data, security, and secure LLM integration on the backend.  
• **DevOps squad:** AWS infrastructure, Docker, CI/CD, Terraform, monitoring, rollback, security controls, and cost awareness.  
• **React squad:** client experience, AI chat/search/generation UX, streaming, and error handling.

The outcome is one **deployable, production-style system** — not separate milestone homework or a loose set of CRUD exercises — demonstrated together on demo day.`,
};

/** Month-wise syllabus — shown on the home page before payment. */
export const TRACK_SYLLABI = [
  {
    courseId: 'java-fullstack-ai',
    title: 'Java Full Stack Development with AI',
    months: [
      {
        title: 'Month 1',
        topics: [
          'Core Java: streams, lambda, collections internals, multithreading, Java 8+ features',
          'Spring Boot: dependency injection, configuration, profiles, DTOs, validation, global exception handling',
          'Database: SQL joins, indexing, transactions, query optimization',
          'Hibernate/JPA: entity relationships, lazy vs eager loading, N+1 problem and fixes',
          'Testing: JUnit 5, Mockito, Spring Boot integration tests',
          'Maven, REST design, Git workflow, API documentation (OpenAPI)',
        ],
      },
      {
        title: 'Month 2',
        topics: [
          'Security: Spring Security, JWT, refresh tokens, role-based access control (RBAC)',
          'React essentials for full-stack integration (consume your own APIs)',
          'Microservices: API Gateway, service discovery, inter-service communication, fault tolerance patterns',
          'Messaging intro and resilient integration between services',
          'Docker: containerizing Spring Boot services',
        ],
      },
      {
        title: 'Month 3',
        topics: [
          'Deployment: Docker, AWS deployment paths, environment configuration and secrets',
          'AI: integrate an LLM API through a secure backend, build an AI-powered feature, streaming responses, API error handling',
          'Performance tuning, structured logging, observability basics',
          'Code reviews, interview DSA touchpoints for Java roles, demo day and portfolio packaging',
        ],
      },
    ],
  },
  {
    courseId: 'aws-devops-ai',
    title: 'AWS DevOps with AI',
    months: [
      {
        title: 'Month 1',
        topics: [
          'Linux: commands, permissions, processes, shell scripting, troubleshooting',
          'Networking: subnets, route tables, Internet Gateway, NAT Gateway, security groups',
          'AWS: IAM policies, EC2, S3, RDS, Application Load Balancer, Auto Scaling, Route 53',
          'Hands-on: deploy and harden a web application on EC2',
        ],
      },
      {
        title: 'Month 2',
        topics: [
          'CI/CD: GitHub Actions or Jenkins — build pipelines, automated testing, deployment and rollback',
          'Docker: images, containers, volumes, networks, Docker Compose',
          'Terraform: providers, variables, remote state, modules and reusable infrastructure',
          'Hands-on: containerized app, automated pipeline, Terraform-provisioned AWS stack',
        ],
      },
      {
        title: 'Month 3',
        topics: [
          'Kubernetes: pods, deployments, services, ConfigMaps, Secrets, basic troubleshooting',
          'Monitoring: CloudWatch metrics, logs, alarms and dashboards',
          'Security: IAM least privilege, secrets management, secure deployment practices',
          'AI for DevOps: assisted log analysis, incident summaries, deployment documentation, infrastructure review',
          'Cost optimization, reliability practices, capstone demo and interview preparation',
        ],
      },
    ],
  },
  {
    courseId: 'react',
    title: 'React Development with AI Integration',
    months: [
      {
        title: 'Month 1',
        topics: [
          'Modern React: components, hooks, state, effects',
          'Routing, forms, client validation, API consumption',
          'CSS architecture, responsive layouts, accessibility basics',
          'Testing components with React Testing Library',
        ],
      },
      {
        title: 'Month 2',
        topics: [
          'State management patterns (Context, lightweight stores)',
          'Performance: memoization, lazy loading, profiling',
          'Auth flows, protected routes, error boundaries',
          'Integrating LLM APIs through a secure backend (keys never in the browser)',
          'AI chatbot interfaces: message history, input UX, and layout patterns',
          'Streaming AI responses with fetch/SSE and incremental UI updates',
          'Handling API errors, retries, and loading states for AI features',
          'AI-powered search and content generation flows in React',
        ],
      },
      {
        title: 'Month 3',
        topics: [
          'Capstone: production-style SPA with LLM-backed chat, search, or generation',
          'Build tooling, env config, deployment (static hosting / CDN)',
          'Code reviews and frontend system design discussions',
          'Demo day and interview-ready portfolio',
        ],
      },
    ],
  },
];

/** Program FAQ — edit copy here before go-live. */
export const CORPORATE_FAQ = [
  {
    id: 'curriculum',
    question: 'Detailed curriculum: What will I learn in each month?',
    answer: `Each track follows a 3-month arc. **Full month-wise syllabi for all three tracks are published on this page above the enrollment form** — review them before you pay.

Shared rhythm across tracks: Month 1 builds fundamentals and discipline; Month 2 goes deeper with stack-specific and AI-enabled workflows; Month 3 is capstone, reviews, and employability.`,
  },
  {
    id: 'schedule',
    question: 'Training schedule: Exact daily timings',
    answer: `• Duration: 3 months  
• **Mandatory live classes:** Monday – Friday (5 days per week), **2 hours per day — 7:30 PM – 9:30 PM IST**  
• **Sunday:** No scheduled live class. Optional mentor office hours may be offered on select Sundays for doubt-clearing (sign-up slots shared weekly). Sunday is otherwise for self-study and assignments.

Calendar adjustments for public holidays will be communicated in advance.`,
  },
  {
    id: 'projects',
    question: 'Projects: What will I build?',
    answer: `All three tracks collaborate on **one unified team capstone** (see Track syllabi on this page): Java backend, DevOps pipeline and AWS operations, and React client with AI integration — one deployable product with monitoring, rollback planning, security, and cost awareness.

Weekly labs support the shared roadmap; track leads mentor squad deliverables toward the same release.`,
  },
  {
    id: 'methodology',
    question: 'Learning methodology: How will assignments and code reviews work?',
    answer: `• Live instructor demos followed by guided hands-on coding in every session.  
• Daily/weekly assignments submitted via the cohort workspace.  
• Mentors provide written feedback and live code reviews on key milestones.  
• Peer review rotations on selected modules to mirror team practices.  
• Progress tracked through rubric-based assessments; support sessions offered if you fall behind.`,
  },
  {
    id: 'career',
    question: 'Career support: What exactly does placement assistance include?',
    answer: `Placement assistance is **support**, not a job guarantee. It includes resume preparation, technical mock interviews, interview preparation, career guidance, and job opportunity referrals **where available** through LearnStackHub and partner networks. Outcomes depend on your attendance, project quality, interview performance, and market conditions.`,
  },
  {
    id: 'qualifier',
    question: 'Assessment rules: Qualifier scholarship, eligibility and selection',
    answer: `**Scholarship:** Top **5 eligible performers per track** receive a **100% training scholarship** for the **February 2027** cohort (full program fee waived; qualifier registration fee is separate and not refunded).

**Eligibility**  
• You booked and paid for a qualifier test slot (₹399) for exactly one track.  
• You complete the online assessment on **25 January 2027** in your scheduled window.  
• You follow the published code of conduct (no plagiarism, no unauthorized assistance, stable identity on camera where required).  
• You are not already enrolled in the same cohort via direct paid enrollment.

**Selection**  
• Rankings are per track.  
• The **five highest overall scores** in each track earn the merit-based scholarship for that track.

**Tie-breaking** (same track, tied score)  
1. Shorter official completion time on the assessment.  
2. Fewer integrity or proctoring flags.  
3. If still tied, a proctored tie-break assessment scheduled by LearnStackHub.

**After selection:** Scholarship winners join the Feb 2027 cohort at no additional training fee. Remaining capacity in each track (15 seats) is open via direct enrollment at ₹18,999.`,
  },
  {
    id: 'terms',
    question: 'Terms and conditions: Refunds, attendance, recordings and certificates',
    answer: `• **Qualifier assessment fee:** ${ASSESSMENT_FEE.disclaimer}  
• **Qualifier refunds:** ${ASSESSMENT_FEE.refundPolicy}  
• **Training refunds:** ₹18,999 — full refund minus payment processing if you withdraw before the batch start date; no refund after **Day 7** of the batch unless required by law.  
• **Attendance:** Minimum **80%** live attendance required for certificate and placement assistance eligibility.  
• **Recordings:** Session recordings are for enrolled learners only, available for the cohort period; not for redistribution.  
• **Certificate:** Issued on successful completion of assignments, capstone demo, and attendance criteria.

Full terms are emailed with your payment receipt; contact careers@learnstackhub.com for clarifications.`,
  },
];

export const ANNIVERSARY_COUPON_PROMO = {
  code: 'LSH2027T',
  percentOff: 25,
  validUntilLabel: '1 January 2027',
  /** Keep in sync with api/_lib/anniversaryCorporate2027.js */
  validUntilMs: Date.parse('2027-01-01T23:59:59.999+05:30'),
};

export function normalizeCouponInput(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

/** UI preview only — checkout amount is enforced on the server. */
export function previewAnniversaryCoupon(couponCodeRaw, nowMs = Date.now()) {
  const code = normalizeCouponInput(couponCodeRaw);
  if (!code) return { status: 'empty' };
  if (code !== ANNIVERSARY_COUPON_PROMO.code) {
    return { status: 'invalid', message: 'Coupon not recognized' };
  }
  if (nowMs > ANNIVERSARY_COUPON_PROMO.validUntilMs) {
    return { status: 'expired', message: 'This coupon expired on 1 January 2027' };
  }
  return { status: 'valid', code, percentOff: ANNIVERSARY_COUPON_PROMO.percentOff };
}

export function formatInrPrice(amountInr) {
  return `₹${amountInr.toLocaleString('en-IN')}`;
}

export function discountedAmountInr(amountInr, percentOff) {
  return Math.max(1, Math.round((amountInr * (100 - percentOff)) / 100));
}

export function previewProductPrice(amountInr, couponPreview) {
  if (couponPreview.status !== 'valid') {
    return {
      displayInr: amountInr,
      originalInr: null,
      label: formatInrPrice(amountInr),
    };
  }
  const displayInr = discountedAmountInr(amountInr, couponPreview.percentOff);
  return {
    displayInr,
    originalInr: amountInr,
    label: formatInrPrice(displayInr),
    originalLabel: formatInrPrice(amountInr),
  };
}

export const BOOKING_SUCCESS_UI = {
  title: 'Your slot is booked',
  emailLine: 'You will receive a confirmation email shortly with your booking details.',
  emailHint: 'If it does not arrive within a few minutes, check your spam folder or contact careers@learnstackhub.com.',
  qualifierDetail: 'Your qualifier assessment slot for 25 January 2027 is reserved.',
  trainingDetail: 'Your training seat for the February 2027 cohort is reserved.',
  duplicateNote: 'This payment was already recorded — your slot remains confirmed.',
};

export const CORPORATE_PRODUCTS = {
  qualifier_test: {
    id: 'qualifier_test',
    title: 'Qualifier assessment',
    amountInr: 399,
    description:
      'Secure your slot for the online assessment on 25 Jan 2027. Top 5 eligible performers per track receive a 100% training scholarship for the February 2027 cohort.',
    cta: 'Reserve test slot',
    priceLabel: '₹399',
  },
  training_direct: {
    id: 'training_direct',
    title: 'Direct cohort enrollment',
    amountInr: 18999,
    description:
      'Confirm your place in the February 2027 batch without the qualifier pathway. Limited to 15 direct seats per track.',
    cta: 'Reserve training seat',
    priceLabel: '₹18,999',
  },
};

export function courseLabel(courseId) {
  return CORPORATE_COURSES.find((c) => c.id === courseId)?.label || courseId;
}

export function isAnniversaryCorporateVisible() {
  const flag = import.meta.env.VITE_SHOW_ANNIVERSARY_CORPORATE_TRAINING;
  if (flag === '0' || flag === 'false') return false;
  return true;
}