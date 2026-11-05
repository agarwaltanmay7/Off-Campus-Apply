export type OutreachCategory =
  | 'hm_cold_pitch'
  | 'referral_request'
  | 'recruiter_direct'
  | 'founder_pitch'
  | 'alumni_connect';

export interface StudentProfile {
  fullName: string;
  email: string;
  university: string;
  graduationYear: string;
  academicHighlight: string;
  resumeUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  topSkills: string;
}

export interface StudentRoleTrackPreset {
  id: string;
  label: string;
  shortTag: string;
  resumeUrl: string;
  topSkills: string;
  academicHighlight: string;
}

export const STUDENT_ROLE_TRACKS: StudentRoleTrackPreset[] = [
  {
    id: 'track-sde-backend',
    label: 'Backend & Distributed Systems SDE',
    shortTag: 'SDE / Backend',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-sde-backend-2026',
    topSkills: 'Go, TypeScript, Distributed Systems, PostgreSQL, Redis, Kafka, Docker',
    academicHighlight: '8.94 CGPA · GSoC Contributor · Knight on LeetCode (2180)'
  },
  {
    id: 'track-fullstack-product',
    label: 'Full-Stack & Product Engineering',
    shortTag: 'Full-Stack / DX',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-fullstack-product-2026',
    topSkills: 'TypeScript, React 19, Next.js, Node.js, Tailwind CSS, GraphQL, Postgres',
    academicHighlight: '8.94 CGPA · Winner @ Smart India Hackathon · 600+ GitHub Stars'
  },
  {
    id: 'track-ai-ml',
    label: 'Applied AI, RAG & ML Systems',
    shortTag: 'AI / ML Eng',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-ai-systems-2026',
    topSkills: 'Python, PyTorch, FastAPI, Hybrid Vector Search, vLLM, TypeScript, CUDA',
    academicHighlight: '8.94 CGPA · Published Workshop Paper on Low-Latency RAG · Kaggle Expert'
  },
  {
    id: 'track-mba-pm',
    label: 'MBA — Product Management & Growth (PM)',
    shortTag: 'MBA / Product',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-pm-2026',
    topSkills: 'Product Strategy, PRD & GTM, Funnel Analytics, SQL, Pricing, AI Product Design',
    academicHighlight: 'Dean’s List (Top 5%) · National Winner @ ProdMania Case Challenge · Ex-SDE'
  },
  {
    id: 'track-mba-strategy',
    label: 'MBA — Strategy, Consulting & Founders’ Office',
    shortTag: 'MBA / Strategy',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-strategy-2026',
    topSkills: 'Market Entry, Unit Economics, Financial Modeling, P&L Ownership, M&A Due Diligence',
    academicHighlight: 'Top 5% Cohort · Placement Committee · National Finalist @ Strategy Case Cup'
  },
  {
    id: 'track-mba-finance',
    label: 'MBA — Venture Capital, PE & Corp Dev / IB',
    shortTag: 'MBA / VC & IB',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-vc-ib-2026',
    topSkills: 'DCF & LBO Valuation, SaaS Cohort Benchmarking, Deal Sourcing, Term Sheets, Due Diligence',
    academicHighlight: 'CFA Level II Candidate · Student Investment Fund Lead · Winner @ Valuation Olympiad'
  }
];

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  fullName: 'Tanmay Agarwal',
  email: 'agarwaltanmay7@gmail.com',
  university: 'B.Tech Computer Science & Engineering (Class of 2026)',
  graduationYear: '2026 Batch · Available for Intern & Full-Time SDE',
  academicHighlight: '8.94 CGPA · GSoC Contributor · Knight on LeetCode (2180)',
  resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-sde-backend-2026',
  githubUrl: 'https://github.com/tanmayagarwal',
  portfolioUrl: 'https://linkedin.com/in/tanmay-agarwal',
  topSkills: 'Go, TypeScript, Distributed Systems, PostgreSQL, Redis, Kafka, Docker'
};

export interface EmailPatternCandidate {
  label: string;
  email: string;
  likelihood: string;
}

export function generateCorporateEmailPatterns(
  firstName: string,
  lastName: string,
  company: string,
  existingEmail?: string
): EmailPatternCandidate[] {
  const cleanFirst = (firstName || 'alex').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanLast = (lastName || 'smith').toLowerCase().replace(/[^a-z0-9]/g, '');
  const firstInitial = cleanFirst[0] || 'a';

  let domain = '';
  if (existingEmail && existingEmail.includes('@')) {
    domain = existingEmail.split('@')[1].trim().toLowerCase();
  }
  if (!domain || domain === 'company.com' || domain === 'example.com') {
    const cleanCo = (company || 'company')
      .toLowerCase()
      .replace(/\b(inc|corp|llc|ltd|technologies|labs|ai|club|app)\b/g, '')
      .replace(/[^a-z0-9]/g, '');
    domain = `${cleanCo || 'company'}.com`;
  }

  return [
    {
      label: 'first.last (Enterprise Standard)',
      email: cleanLast ? `${cleanFirst}.${cleanLast}@${domain}` : `${cleanFirst}@${domain}`,
      likelihood: 'Most Common (68%)'
    },
    {
      label: 'first (YC / Modern Startup)',
      email: `${cleanFirst}@${domain}`,
      likelihood: 'Startups (22%)'
    },
    {
      label: 'flast (Tech Giant / Engineering)',
      email: cleanLast ? `${firstInitial}${cleanLast}@${domain}` : `${cleanFirst}@${domain}`,
      likelihood: 'FAANG / Systems (7%)'
    },
    {
      label: 'first_last (Underscore Format)',
      email: cleanLast ? `${cleanFirst}_${cleanLast}@${domain}` : `${cleanFirst}@${domain}`,
      likelihood: 'Legacy (3%)'
    }
  ];
}

export function generateLinkedInConnectionNote(
  row: ProspectRow,
  student: StudentProfile
): string {
  const raw = `Hi ${row.firstName}, I'm ${student.fullName} (${student.university}). Loved your team's work at ${row.company} & recently ${row.painPoint.slice(0, 75)}. Applying for ${row.role} (${row.jobId})—would love to connect! Resume: ${student.resumeUrl}`;
  return raw.length <= 298 ? raw : `${raw.slice(0, 295)}...`;
}

export interface MbaCaseTeardownSlide {
  slideNumber: string;
  title: string;
  bullet: string;
}

export interface MbaCoffeeChatKit {
  questions: string[];
  postCallFollowUpEmail: string;
}

export function generateMbaCaseTeardownOutline(
  row: ProspectRow,
  student: StudentProfile
): {
  slides: MbaCaseTeardownSlide[];
  injectableSummary: string;
} {
  const slides: MbaCaseTeardownSlide[] = [
    {
      slideNumber: 'Slide 01 · Strategic Context & Bottleneck',
      title: `Why ${row.company} (${row.role}) Now`,
      bullet: `Observed how ${row.company} ${row.observation}. Identified key lever to accelerate conversion, retention, and unit-margin expansion across target cohorts.`
    },
    {
      slideNumber: 'Slide 02 · Proof-of-Work & Hypothesis',
      title: 'Actionable Benchmark & Prototype',
      bullet: `Built comparable model where I ${row.painPoint}. Demonstrates immediate applicability using ${student.topSkills}.`
    },
    {
      slideNumber: 'Slide 03 · First 60-Day Internship / Role Impact',
      title: '30-60-90 Day Execution Roadmap',
      bullet: `Weeks 1–2: Baseline funnel & cohort audit with ${row.firstName}'s team. Weeks 3–6: Ship pilot experiment + KPI dashboard. Weeks 7–8: Present full rollout playbook.`
    }
  ];

  const injectableSummary = `3-Slide Case Tear-Down Summary for ${row.company} (${row.role}):
• Slide 1 (Context): Analyzed how ${row.company} ${row.observation}.
• Slide 2 (Proof of Work): I recently ${row.painPoint} (Deck/Repo: ${student.githubUrl}).
• Slide 3 (First 60 Days): Ready to own cohort benchmarking, experiment scoping, and execution (${student.topSkills}) from week one.`;

  return { slides, injectableSummary };
}

export function generateCoffeeChatPrepKit(
  row: ProspectRow,
  student: StudentProfile
): MbaCoffeeChatKit {
  const questions = [
    `1. [Roadmap & Priorities]: Having ${row.observation}, what is the single highest-leverage problem your team at ${row.company} is prioritizing over the next two quarters?`,
    `2. [Role Differentiation]: For someone joining as ${row.role} (${row.jobId}), what separates a top-1% performer in their first 60 days from an average hire?`,
    `3. [Candid Advice]: Given my background in ${student.topSkills} (where I ${row.painPoint}), which specific team or initiative at ${row.company} would you recommend I focus my preparation on?`
  ];

  const postCallFollowUpEmail = `Hi ${row.firstName},

Thank you so much for carving out 12 minutes today to share your perspective on ${row.company}'s roadmap—especially your point on how the team ${row.observation}.

Following your advice, I refined my 1-page CV (${student.resumeUrl}) and case tear-down (${student.githubUrl}) specifically for the ${row.role} opening (Job ID: ${row.jobId}).

If you feel my profile is a strong match for the team, would you be comfortable submitting an internal referral for ${row.jobId}? Here is a quick 3rd-person blurb in case the portal asks:
"${student.fullName} (${student.university}, ${student.academicHighlight}) brings strong execution in ${student.topSkills} and recently ${row.painPoint}."

Grateful again for your mentorship and time!

Warm regards,
${student.fullName}`;

  return { questions, postCallFollowUpEmail };
}

export function generateExecutiveSubjectVariants(
  row: ProspectRow,
  student: StudentProfile
): Array<{ label: string; subject: string }> {
  return [
    {
      label: '12-Min Coffee Chat',
      subject: `${student.university.split(' ')[0]} student — 12-min coffee chat on ${row.company} (${row.role})?`
    },
    {
      label: '3-Slide Tear-Down',
      subject: `Built a 3-slide tear-down for ${row.company} (${row.role} · ${row.jobId})`
    },
    {
      label: 'Direct Referral + Req ID',
      subject: `Quick referral check for ${row.role} (${row.jobId}) at ${row.company} — ${student.fullName}`
    },
    {
      label: 'Founders’ Office / Impact',
      subject: `${row.role} at ${row.company} — ${student.fullName} (${student.academicHighlight.split('·')[0].trim()})`
    }
  ];
}

export interface ProspectRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  contactTitle: string;
  role: string; // Target Role applying for (e.g. SDE Intern / New Grad SWE / MBA PM Intern)
  jobId: string; // Job ID / Requisition code
  outreachType: OutreachCategory;
  observation: string; // Company engineering blog / launch / why this team ({{CompanyHook}} / {{Observation}})
  painPoint: string; // Student's matched project / proof-of-work / case teardown ({{MatchedProject}} / {{PainPoint}})
  customHook: string; // Alumni note / mutual context / icebreaker ({{CustomHook}})
}

export interface EmailTemplate {
  id: string;
  name: string;
  categoryLabel: string;
  description: string;
  subjectTemplate: string;
  bodyTemplate: string;
}

export type DraftStatus = 'needs_review' | 'approved' | 'sent' | 'replied';

export interface EmailDraft {
  id: string;
  prospectId: string;
  toEmail: string;
  recipientName: string;
  company: string;
  contactTitle: string;
  role: string;
  jobId: string;
  outreachType: OutreachCategory;
  subject: string;
  body: string;
  status: DraftStatus;
  templateId: string;
  updatedAt: string;
  hasManualEdits: boolean;
  gmailDraftId?: string;
  lastSavedToGmailAt?: string;
  followUpDueAt?: string;
  followUpNote?: string;
  repliedAt?: string;
  replySnippet?: string;
  replySubject?: string;
  replyFrom?: string;
  replyThreadId?: string;
}

export interface DeliverabilityAnalysis {
  wordCount: number;
  charCount: number;
  readingTimeSec: number;
  wordCountState: 'too_short' | 'optimal' | 'too_long';
  wordCountLabel: string;
  spamTriggersFound: string[];
  unmergedTagsFound: string[];
  missingEmailValid: boolean;
  mobileSnippet: string;
  missingSheetFields: string[];
  hasResumeReference: boolean;
  hasProofOfWorkLink: boolean;
  mentionsPdfAttachment: boolean;
}

const SPAM_TRIGGER_WORDS = [
  'guaranteed',
  '100%',
  'act now',
  'limited time',
  'urgent',
  'dear sir/madam',
  'to whom it may concern',
  'click here',
  'once in a lifetime',
  '$$$',
  'begging',
  'any job opening'
];

export const OUTREACH_CATEGORY_LABELS: Record<OutreachCategory, string> = {
  hm_cold_pitch: 'Hiring Manager Pitch',
  referral_request: 'Employee Referral Ask',
  recruiter_direct: 'University Recruiter',
  founder_pitch: 'Startup Founder Pitch',
  alumni_connect: 'College Alumni Connect'
};

export function analyzeDeliverability(
  draft: EmailDraft,
  prospect?: ProspectRow,
  studentProfile?: StudentProfile
): DeliverabilityAnalysis {
  const words = draft.body.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const charCount = draft.body.length;
  const readingTimeSec = Math.max(3, Math.round((wordCount / 200) * 60));

  let wordCountState: 'too_short' | 'optimal' | 'too_long' = 'optimal';
  let wordCountLabel = 'Sweet spot for recruiters (55–145 words)';
  if (wordCount < 50) {
    wordCountState = 'too_short';
    wordCountLabel = 'Too brief (<50 words — add proof of work)';
  } else if (wordCount > 155) {
    wordCountState = 'too_long';
    wordCountLabel = 'Long (>155 words — trim for 10s recruiter scan)';
  }

  const combinedLower = `${draft.subject} ${draft.body}`.toLowerCase();
  const spamTriggersFound = SPAM_TRIGGER_WORDS.filter((phrase) =>
    combinedLower.includes(phrase)
  );
  if ((draft.subject + draft.body).includes('!!')) {
    spamTriggersFound.push('multiple exclamation marks (!!)');
  }

  const tagRegex = /\{\{[^}]*\}\}/g;
  const unmergedSubject = draft.subject.match(tagRegex) || [];
  const unmergedBody = draft.body.match(tagRegex) || [];
  const unmergedTagsFound = Array.from(new Set([...unmergedSubject, ...unmergedBody]));

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const missingEmailValid = !emailRegex.test(draft.toEmail.trim());

  const singleLineBody = draft.body
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const mobileSnippet =
    singleLineBody.length > 56 ? `${singleLineBody.slice(0, 56)}...` : singleLineBody;

  const missingSheetFields: string[] = [];
  if (prospect) {
    if (!prospect.firstName.trim()) missingSheetFields.push('FirstName');
    if (!prospect.company.trim()) missingSheetFields.push('Company');
    if (!prospect.role.trim()) missingSheetFields.push('TargetRole');
    if (!prospect.observation.trim()) missingSheetFields.push('CompanyHook');
    if (!prospect.painPoint.trim()) missingSheetFields.push('MatchedProject');
  }

  const resumeLower = studentProfile?.resumeUrl?.toLowerCase() || '';
  const hasResumeReference =
    combinedLower.includes('resume') ||
    combinedLower.includes('cv') ||
    combinedLower.includes('drive.google.com') ||
    (resumeLower.length > 5 && combinedLower.includes(resumeLower));

  const githubLower = studentProfile?.githubUrl?.toLowerCase() || '';
  const hasProofOfWorkLink =
    combinedLower.includes('github.com') ||
    combinedLower.includes('Built'.toLowerCase()) ||
    combinedLower.includes('shipped') ||
    combinedLower.includes('deployed') ||
    (githubLower.length > 5 && combinedLower.includes(githubLower));

  const mentionsPdfAttachment =
    combinedLower.includes('attached') || combinedLower.includes('attachment');

  return {
    wordCount,
    charCount,
    readingTimeSec,
    wordCountState,
    wordCountLabel,
    spamTriggersFound,
    unmergedTagsFound,
    missingEmailValid,
    mobileSnippet,
    missingSheetFields,
    hasResumeReference,
    hasProofOfWorkLink,
    mentionsPdfAttachment
  };
}

export interface ResumeHealthTip {
  id: string;
  category: 'resume_link' | 'tech_stack' | 'pitch_alignment';
  severity: 'high' | 'medium' | 'good';
  title: string;
  detail: string;
  actionType?:
    | 'switch_track'
    | 'add_missing_skills'
    | 'tailor_resume_url'
    | 'insert_resume_in_body'
    | 'inject_skills_in_body';
  actionLabel?: string;
}

export interface ResumeHealthAnalysis {
  score: number;
  gradeLabel: string;
  resumeLinkScore: number; // out of 30
  skillMatchScore: number; // out of 45
  impactScore: number; // out of 25
  detectedArchetypeLabel: string;
  recommendedTrack: StudentRoleTrackPreset;
  isTrackAligned: boolean;
  recommendedResumeUrl: string;
  matchedSkills: string[];
  missingSkills: string[];
  tips: ResumeHealthTip[];
}

interface RoleArchetypeRule {
  trackId: string;
  archetypeLabel: string;
  roleTriggers: string[];
  expectedSkills: string[];
  urlSlugTokens: string[];
  slugSuffix: string;
}

const ROLE_ARCHETYPE_RULES: RoleArchetypeRule[] = [
  {
    trackId: 'track-mba-finance',
    archetypeLabel: 'MBA — Venture Capital, PE, IB & Corp Dev',
    roleTriggers: [
      'investment',
      'venture',
      'vc',
      'private equity',
      'banking',
      'ibd',
      'corp dev',
      'corporate development',
      'm&a',
      'fellow',
      'valuation',
      'deal'
    ],
    expectedSkills: [
      'DCF & LBO Valuation',
      'SaaS Cohort Benchmarking',
      'Financial Modeling',
      'Deal Sourcing',
      'Due Diligence',
      'Unit Economics',
      'M&A'
    ],
    urlSlugTokens: ['vc', 'ib', 'pe', 'finance', 'investment', 'corpdev'],
    slugSuffix: 'mba-vc-ib-2026'
  },
  {
    trackId: 'track-mba-strategy',
    archetypeLabel: 'MBA — Strategy, Consulting & Founders’ Office',
    roleTriggers: [
      'strategy',
      'consulting',
      'founders’ office',
      "founders' office",
      'chief of staff',
      'central operations',
      'summer associate',
      'operations intern',
      'new initiatives'
    ],
    expectedSkills: [
      'Market Entry',
      'Unit Economics',
      'Financial Modeling',
      'P&L Ownership',
      'SQL',
      'Cohort Analysis',
      'GTM Strategy'
    ],
    urlSlugTokens: ['strategy', 'consulting', 'mba', 'founders', 'ops'],
    slugSuffix: 'mba-strategy-2026'
  },
  {
    trackId: 'track-mba-pm',
    archetypeLabel: 'MBA — Product Management & Growth (PM)',
    roleTriggers: [
      'product management',
      'product manager',
      'pm intern',
      'merchant checkout',
      'growth',
      'apmm',
      'apm'
    ],
    expectedSkills: [
      'Product Strategy',
      'PRD & GTM',
      'Funnel Analytics',
      'SQL',
      'Pricing',
      'AI Product Design',
      'A/B Testing'
    ],
    urlSlugTokens: ['pm', 'product', 'mba'],
    slugSuffix: 'mba-pm-2026'
  },
  {
    trackId: 'track-ai-ml',
    archetypeLabel: 'Applied AI, Search & ML Engineering',
    roleTriggers: [
      'ai',
      'ml',
      'search systems',
      'rag',
      'voice',
      'llm',
      'deep learning',
      'machine learning',
      'applied ai'
    ],
    expectedSkills: [
      'Python',
      'PyTorch',
      'FastAPI',
      'Hybrid Vector Search',
      'vLLM',
      'TypeScript',
      'RAG'
    ],
    urlSlugTokens: ['ai', 'ml', 'rag', 'search'],
    slugSuffix: 'ai-systems-2026'
  },
  {
    trackId: 'track-fullstack-product',
    archetypeLabel: 'Full-Stack, Frontend & Developer Infrastructure',
    roleTriggers: [
      'product engineer',
      'frontend',
      'full-stack',
      'fullstack',
      'dx',
      'developer infrastructure',
      'sync engine',
      'ui'
    ],
    expectedSkills: [
      'TypeScript',
      'React 19',
      'Next.js',
      'Node.js',
      'Tailwind CSS',
      'GraphQL',
      'Postgres'
    ],
    urlSlugTokens: ['fullstack', 'frontend', 'product', 'dx'],
    slugSuffix: 'fullstack-product-2026'
  },
  {
    trackId: 'track-sde-backend',
    archetypeLabel: 'Backend & Distributed Systems SDE',
    roleTriggers: [
      'sde',
      'backend',
      'software engineer',
      'systems',
      'distributed',
      'mobility',
      'payments',
      'cloud',
      'spanner'
    ],
    expectedSkills: [
      'Go',
      'TypeScript',
      'Distributed Systems',
      'PostgreSQL',
      'Redis',
      'Kafka',
      'Docker'
    ],
    urlSlugTokens: ['sde', 'backend', 'systems', 'swe'],
    slugSuffix: 'sde-backend-2026'
  }
];

export function analyzeResumeHealthAgainstRole(
  studentProfile: StudentProfile,
  draft: EmailDraft,
  prospect?: ProspectRow
): ResumeHealthAnalysis {
  const roleContextLower = `${draft.role} ${draft.contactTitle} ${draft.company} ${
    prospect?.observation || ''
  } ${prospect?.painPoint || ''}`.toLowerCase();

  // 1. Detect best-matching Role Archetype
  let matchedRule = ROLE_ARCHETYPE_RULES[ROLE_ARCHETYPE_RULES.length - 1];
  let bestTriggerCount = -1;

  for (const rule of ROLE_ARCHETYPE_RULES) {
    const roleLower = draft.role.toLowerCase();
    let scoreHits = 0;
    for (const trig of rule.roleTriggers) {
      if (roleLower.includes(trig)) {
        scoreHits += 3;
      } else if (roleContextLower.includes(trig)) {
        scoreHits += 1;
      }
    }
    if (scoreHits > bestTriggerCount) {
      bestTriggerCount = scoreHits;
      matchedRule = rule;
    }
  }

  const recommendedTrack =
    STUDENT_ROLE_TRACKS.find((t) => t.id === matchedRule.trackId) || STUDENT_ROLE_TRACKS[0];

  // Extract additional contextual tech/domain keywords from the company's hook & project
  const contextualCandidates = [
    'Go',
    'TypeScript',
    'React',
    'Python',
    'Rust',
    'PostgreSQL',
    'Kafka',
    'Redis',
    'GraphQL',
    'FastAPI',
    'ClickHouse',
    'Kubernetes',
    'SQL',
    'Unit Economics',
    'Financial Modeling',
    'DCF',
    'LBO',
    'PRD',
    'Funnel Analytics',
    'GTM'
  ];
  const contextualRequired = contextualCandidates.filter((kw) =>
    roleContextLower.includes(kw.toLowerCase())
  );

  const combinedExpectedSkills = Array.from(
    new Set([...matchedRule.expectedSkills, ...contextualRequired])
  );

  // Parse student's current topSkills
  const studentSkillsRaw = studentProfile.topSkills
    .split(/[,·|/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const studentSkillsLower = studentProfile.topSkills.toLowerCase();

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const expected of combinedExpectedSkills) {
    const tokenLower = expected.toLowerCase();
    // Check direct substring or primary keyword match
    const primaryWord = tokenLower.split(/\s+/)[0];
    if (
      studentSkillsLower.includes(tokenLower) ||
      (primaryWord.length >= 3 && studentSkillsLower.includes(primaryWord))
    ) {
      matchedSkills.push(expected);
    } else {
      missingSkills.push(expected);
    }
  }

  // --- SUB-SCORE 1: Resume Link Hygiene & Role Slug Alignment (0 - 30 pts) ---
  const resumeUrlTrimmed = (studentProfile.resumeUrl || '').trim();
  const resumeUrlLower = resumeUrlTrimmed.toLowerCase();
  const isValidHttps = /^https:\/\/[^\s]+\.[^\s]+/.test(resumeUrlTrimmed);
  const isTrustedHost =
    resumeUrlLower.includes('drive.google.com') ||
    resumeUrlLower.includes('docs.google.com') ||
    resumeUrlLower.includes('notion.site') ||
    resumeUrlLower.includes('dropbox.com') ||
    resumeUrlLower.includes('github.io') ||
    resumeUrlLower.endsWith('.pdf');
  const hasRoleSlugMatch = matchedRule.urlSlugTokens.some((tok) =>
    resumeUrlLower.includes(tok)
  );
  const isIncludedInBody =
    draft.body.toLowerCase().includes(resumeUrlLower) ||
    draft.body.toLowerCase().includes('drive.google.com') ||
    draft.body.toLowerCase().includes('resume');

  let resumeLinkScore = 0;
  if (isValidHttps) resumeLinkScore += 10;
  if (isTrustedHost) resumeLinkScore += 8;
  if (hasRoleSlugMatch) resumeLinkScore += 7;
  if (isIncludedInBody) resumeLinkScore += 5;

  const cleanStudentSlug =
    studentProfile.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'student';
  const cleanCompanySlug =
    draft.company
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'company';
  const recommendedResumeUrl = `https://drive.google.com/file/d/${cleanStudentSlug}-${matchedRule.slugSuffix}-${cleanCompanySlug}`;

  // --- SUB-SCORE 2: Tech Stack & Domain Skill Alignment (0 - 45 pts) ---
  const matchRatio =
    combinedExpectedSkills.length > 0
      ? matchedSkills.length / combinedExpectedSkills.length
      : 0.7;
  let skillMatchScore = Math.round(Math.min(1, matchRatio * 1.15) * 38);
  if (studentSkillsRaw.length >= 5) {
    skillMatchScore += 7;
  } else if (studentSkillsRaw.length >= 3) {
    skillMatchScore += 4;
  }
  skillMatchScore = Math.min(45, skillMatchScore);

  // --- SUB-SCORE 3: Proof-of-Work & Highlight Alignment (0 - 25 pts) ---
  let impactScore = 0;
  const highlightLower = (studentProfile.academicHighlight || '').toLowerCase();
  const hasQuantifiedHighlight = /(\d+(\.\d+)?(%|x|k|m|ms|cgpa)|\btop\b|\bwinner\b|\bfinalist\b|\brank\b)/i.test(
    studentProfile.academicHighlight
  );
  if (hasQuantifiedHighlight) impactScore += 10;

  const isMbaRole = matchedRule.trackId.startsWith('track-mba');
  const hasMbaHighlightKeywords = /(dean|case|mba|cfa|placement|strategy|prodmania|fund|olympiad|consulting|founder)/i.test(
    highlightLower
  );
  const hasTechHighlightKeywords = /(cgpa|gsoc|leetcode|github|hackathon|kaggle|rag|paper|sde)/i.test(
    highlightLower
  );

  if ((isMbaRole && hasMbaHighlightKeywords) || (!isMbaRole && hasTechHighlightKeywords)) {
    impactScore += 8;
  } else if (studentProfile.academicHighlight.trim().length > 10) {
    impactScore += 4;
  }

  // Check if student's topSkills or matched skills appear in the email body
  const skillsMentionedInPitch = matchedSkills.some((sk) =>
    draft.body.toLowerCase().includes(sk.toLowerCase().split(/\s+/)[0])
  );
  if (skillsMentionedInPitch) {
    impactScore += 7;
  } else if (draft.body.toLowerCase().includes(studentProfile.topSkills.toLowerCase().slice(0, 12))) {
    impactScore += 5;
  }
  impactScore = Math.min(25, impactScore);

  const totalScore = Math.min(100, Math.max(12, resumeLinkScore + skillMatchScore + impactScore));

  let gradeLabel = 'Needs Tailoring';
  if (totalScore >= 88) {
    gradeLabel = 'Role-Ready Match';
  } else if (totalScore >= 74) {
    gradeLabel = 'Strong Role Fit';
  } else if (totalScore >= 55) {
    gradeLabel = 'Partial Alignment';
  } else {
    gradeLabel = 'Track Mismatch';
  }

  const isTrackAligned =
    hasRoleSlugMatch && matchedSkills.length >= Math.ceil(combinedExpectedSkills.length * 0.5);

  // Build actionable tips ordered by impact
  const tips: ResumeHealthTip[] = [];

  if (!hasRoleSlugMatch) {
    tips.push({
      id: 'tip-track-mismatch',
      category: 'resume_link',
      severity: 'high',
      title: `Resume URL slug doesn't match "${draft.role}"`,
      detail: `Your current CV link (${
        resumeUrlTrimmed.split('/').pop() || 'missing'
      }) looks tuned for a different track than ${
        matchedRule.archetypeLabel
      }. Recruiters at ${draft.company} strongly prefer a role-specific CV link.`,
      actionType: 'switch_track',
      actionLabel: `Switch to "${recommendedTrack.shortTag}" Profile & CV`
    });
  } else {
    tips.push({
      id: 'tip-resume-url-tailor',
      category: 'resume_link',
      severity: resumeUrlLower.includes(cleanCompanySlug) ? 'good' : 'medium',
      title: resumeUrlLower.includes(cleanCompanySlug)
        ? `Company-tailored Resume URL active for ${draft.company}`
        : `Personalize your Resume slug for ${draft.company}`,
      detail: resumeUrlLower.includes(cleanCompanySlug)
        ? `Your CV URL includes both the role track (${matchedRule.slugSuffix}) and ${draft.company}'s name.`
        : `Adding "${cleanCompanySlug}" to your hosted CV filename/slug signals to ${draft.recipientName} that this resume was curated specifically for ${draft.company}.`,
      actionType: resumeUrlLower.includes(cleanCompanySlug) ? undefined : 'tailor_resume_url',
      actionLabel: resumeUrlLower.includes(cleanCompanySlug)
        ? undefined
        : `Tailor CV URL for ${draft.company}`
    });
  }

  if (missingSkills.length > 0) {
    const topMissing = missingSkills.slice(0, 4);
    tips.push({
      id: 'tip-missing-skills',
      category: 'tech_stack',
      severity: missingSkills.length >= 3 ? 'high' : 'medium',
      title: `Add ${topMissing.length} high-signal keywords for ${draft.company} (${draft.role})`,
      detail: `Based on ${draft.company}'s role & hook, adding "${topMissing.join(
        ', '
      )}" to your Core Stack ({{MySkills}}) will boost keyword alignment with ${
        draft.recipientName
      }'s team.`,
      actionType: 'add_missing_skills',
      actionLabel: `+ Add ${topMissing.slice(0, 3).join(', ')} to Profile`
    });
  } else {
    tips.push({
      id: 'tip-skills-aligned',
      category: 'tech_stack',
      severity: 'good',
      title: `100% Core Stack coverage for ${matchedRule.archetypeLabel}`,
      detail: `Your profile includes all key competencies expected for ${draft.role} at ${draft.company}.`
    });
  }

  if (!isIncludedInBody) {
    tips.push({
      id: 'tip-missing-body-resume',
      category: 'pitch_alignment',
      severity: 'high',
      title: 'Resume link is missing from the email body',
      detail: `Even with a great CV in your profile, ${draft.recipientName} won't see it unless it's linked directly in your pitch body.`,
      actionType: 'insert_resume_in_body',
      actionLabel: '+ Insert Resume Link in Pitch'
    });
  } else if (!skillsMentionedInPitch) {
    tips.push({
      id: 'tip-inject-skills',
      category: 'pitch_alignment',
      severity: 'medium',
      title: `Mention your matched ${matchedRule.archetypeLabel.split('—').pop()?.trim()} stack in the email`,
      detail: `Your email body doesn't explicitly list your core competencies (${studentProfile.topSkills
        .split(',')
        .slice(0, 3)
        .join(', ')}). Adding a 1-line stack callout helps 10-second recruiter scans.`,
      actionType: 'inject_skills_in_body',
      actionLabel: '+ Insert Core Stack Line in Email'
    });
  } else {
    tips.push({
      id: 'tip-pitch-aligned',
      category: 'pitch_alignment',
      severity: 'good',
      title: 'Resume link & core competencies are embedded in your pitch',
      detail: `Your pitch to ${draft.recipientName} directly references both your hosted CV and relevant skills.`
    });
  }

  return {
    score: totalScore,
    gradeLabel,
    resumeLinkScore,
    skillMatchScore,
    impactScore,
    detectedArchetypeLabel: matchedRule.archetypeLabel,
    recommendedTrack,
    isTrackAligned,
    recommendedResumeUrl,
    matchedSkills,
    missingSkills,
    tips
  };
}

export function convertDraftToTemplateStrings(
  subject: string,
  body: string,
  prospect?: ProspectRow,
  studentProfile?: StudentProfile
): { subjectTemplate: string; bodyTemplate: string } {
  if (!prospect) {
    return { subjectTemplate: subject, bodyTemplate: body };
  }
  const replacements: Array<{ value: string; token: string }> = [
    { value: prospect.observation, token: '{{CompanyHook}}' },
    { value: prospect.painPoint, token: '{{MatchedProject}}' },
    { value: prospect.customHook, token: '{{CustomHook}}' },
    { value: prospect.company, token: '{{Company}}' },
    { value: prospect.role, token: '{{TargetRole}}' },
    { value: prospect.contactTitle, token: '{{ContactTitle}}' },
    { value: prospect.jobId, token: '{{JobId}}' },
    { value: prospect.firstName, token: '{{FirstName}}' },
    { value: prospect.lastName, token: '{{LastName}}' },
    ...(studentProfile
      ? [
          { value: studentProfile.resumeUrl, token: '{{ResumeLink}}' },
          { value: studentProfile.githubUrl, token: '{{GithubLink}}' },
          { value: studentProfile.portfolioUrl, token: '{{PortfolioLink}}' },
          { value: studentProfile.academicHighlight, token: '{{MyHighlight}}' },
          { value: studentProfile.university, token: '{{MyUniversity}}' },
          { value: studentProfile.topSkills, token: '{{MySkills}}' },
          { value: studentProfile.fullName, token: '{{MyName}}' }
        ]
      : [])
  ].filter((item) => item.value && item.value.trim().length > 2);

  let nextSubject = subject;
  let nextBody = body;

  for (const { value, token } of replacements) {
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    nextSubject = nextSubject.replace(regex, token);
    nextBody = nextBody.replace(regex, token);
  }

  return { subjectTemplate: nextSubject, bodyTemplate: nextBody };
}

export interface HighlightSegment {
  text: string;
  variableName?: string;
  sourceType?: 'sheet' | 'profile';
}

export function segmentTextWithVariables(
  text: string,
  prospect?: ProspectRow,
  studentProfile?: StudentProfile
): HighlightSegment[] {
  if (!prospect || !text) return [{ text }];

  const rawCandidates: Array<{ val: string; label: string; sourceType: 'sheet' | 'profile' }> = [
    { val: prospect.observation, label: 'CompanyHook', sourceType: 'sheet' },
    { val: prospect.painPoint, label: 'MatchedProject', sourceType: 'sheet' },
    { val: prospect.customHook, label: 'CustomHook', sourceType: 'sheet' },
    { val: prospect.company, label: 'Company', sourceType: 'sheet' },
    { val: prospect.role, label: 'TargetRole', sourceType: 'sheet' },
    { val: prospect.contactTitle, label: 'ContactTitle', sourceType: 'sheet' },
    { val: prospect.jobId, label: 'JobId', sourceType: 'sheet' },
    { val: prospect.firstName, label: 'FirstName', sourceType: 'sheet' }
  ];

  if (studentProfile) {
    rawCandidates.push(
      { val: studentProfile.resumeUrl, label: 'ResumeLink', sourceType: 'profile' },
      { val: studentProfile.githubUrl, label: 'GithubLink', sourceType: 'profile' },
      { val: studentProfile.portfolioUrl, label: 'PortfolioLink', sourceType: 'profile' },
      { val: studentProfile.academicHighlight, label: 'MyHighlight', sourceType: 'profile' },
      { val: studentProfile.university, label: 'MyUniversity', sourceType: 'profile' },
      { val: studentProfile.topSkills, label: 'MySkills', sourceType: 'profile' }
    );
  }

  const candidates = rawCandidates
    .filter((c) => c.val && c.val.trim().length > 1)
    .sort((a, b) => b.val.length - a.val.length);

  if (candidates.length === 0) return [{ text }];

  const pattern = candidates
    .map((c) => c.val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const regex = new RegExp(`(${pattern})`, 'g');

  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      const match = candidates.find((c) => c.val === part);
      return match
        ? { text: part, variableName: match.label, sourceType: match.sourceType }
        : { text: part };
    });
}

export const INITIAL_PROSPECTS: ProspectRow[] = [
  {
    id: 'row-101',
    email: 'arjun.mehta@razorpay.com',
    firstName: 'Arjun',
    lastName: 'Mehta',
    company: 'Razorpay',
    contactTitle: 'Engineering Manager, Core Payments',
    role: 'SDE-1 (2026 New Grad)',
    jobId: 'REQ-RZP-2026-08',
    outreachType: 'hm_cold_pitch',
    observation: 'read your engineering breakdown on scaling ledger idempotency during peak UPI flash sales',
    painPoint: 'built a distributed payment webhook retry engine in Go & Redis that handles 35k events/sec with zero duplicate deliveries',
    customHook: 'Loved your talk at GopherCon India on fault-tolerant microservices.'
  },
  {
    id: 'row-102',
    email: 'ananya.sharma@stripe.com',
    firstName: 'Ananya',
    lastName: 'Sharma',
    company: 'Stripe',
    contactTitle: 'Staff Software Engineer (College Alumna)',
    role: 'Software Engineering Intern — Summer 2026',
    jobId: 'JR-55104',
    outreachType: 'referral_request',
    observation: 'saw your team’s recent launch of real-time adaptive checkout routing across APAC merchants',
    painPoint: 'shipped an open-source multi-currency checkout SDK in TypeScript (420+ GitHub stars) with automated latency failover',
    customHook: 'As a fellow CSE junior from campus, your career path from college to Staff Engineer at Stripe is super inspiring!'
  },
  {
    id: 'row-103',
    email: 'maya.lin@linear.app',
    firstName: 'Maya',
    lastName: 'Lin',
    company: 'Linear',
    contactTitle: 'Head of Product Engineering',
    role: 'Product Engineer Intern (Frontend / Sync Engine)',
    jobId: 'LIN-INT-26',
    outreachType: 'founder_pitch',
    observation: 'studied how Linear’s local-first IndexedDB sync engine keeps keyboard navigation under 16ms',
    painPoint: 'built a local-first collaborative issue triage app using CRDTs, React 19, and WebWorkers with instant offline sync',
    customHook: 'I even prototyped a tiny keyboard-driven command bar inspired by Linear’s polish.'
  },
  {
    id: 'row-104',
    email: 'rohan.desai@databricks.com',
    firstName: 'Rohan',
    lastName: 'Desai',
    company: 'Databricks',
    contactTitle: 'University Talent Acquisition Lead',
    role: 'Software Engineer — New Grad (Systems)',
    jobId: 'DB-UNI-9021',
    outreachType: 'recruiter_direct',
    observation: 'noticed Databricks is expanding the Photon query execution & Lakehouse systems team for 2026 graduates',
    painPoint: 'contributed vectorized parquet filter optimizations during Google Summer of Code, cutting query memory overhead by 28%',
    customHook: 'Submitted my official portal application under Job ID DB-UNI-9021 earlier today.'
  },
  {
    id: 'row-105',
    email: 'vikram.iyer@cred.club',
    firstName: 'Vikram',
    lastName: 'Iyer',
    company: 'CRED',
    contactTitle: 'VP of Backend Engineering',
    role: 'Backend SDE Intern (6 Months)',
    jobId: 'CRED-BE-114',
    outreachType: 'hm_cold_pitch',
    observation: 'followed your architecture thread on real-time credit reward settlement and low-latency Kafka pipelines',
    painPoint: 'architected a high-throughput event ingestion service in Go and Kafka that benchmarks 50k messages/sec on a single node',
    customHook: 'Can join immediately for a 6-month semester internship with full NOC from my department.'
  },
  {
    id: 'row-106',
    email: 'claire.vance@vercel.com',
    firstName: 'Claire',
    lastName: 'Vance',
    company: 'Vercel',
    contactTitle: 'Senior Engineering Manager, DX & Build',
    role: 'Software Engineer Intern — Developer Infrastructure',
    jobId: 'VCL-DX-2026',
    outreachType: 'hm_cold_pitch',
    observation: 'explored your recent benchmarks on incremental Rust-powered bundler caching in Turborepo',
    painPoint: 'created an AST-based dead-code analyzer and remote build cache CLI in Rust & TypeScript used by 15+ student hackathon teams',
    customHook: 'Big fan of how Vercel turns complex edge infrastructure into zero-config developer ergonomics.'
  },
  {
    id: 'row-107',
    email: 'kabir.sen@perplexity.ai',
    firstName: 'Kabir',
    lastName: 'Sen',
    company: 'Perplexity AI',
    contactTitle: 'Founding Member of Technical Staff',
    role: 'AI / Search Systems Intern',
    jobId: 'PPLX-AI-09',
    outreachType: 'founder_pitch',
    observation: 'tested your new real-time citation verification pipeline and sub-second streaming answer synthesis',
    painPoint: 'built a hybrid BM25 + dense vector citation verifier in Python & FastAPI that cuts hallucinated citations by 41% on academic PDFs',
    customHook: 'Put together a 90-second Loom demo and clean GitHub repo showing the benchmark results.'
  }
];

export interface PresetSheetPack {
  id: string;
  name: string;
  badge: string;
  description: string;
  rows: ProspectRow[];
}

export const OFF_CAMPUS_PRESET_PACKS: PresetSheetPack[] = [
  {
    id: 'pack-mixed-2026',
    name: '2026 Off-Campus SDE & Intern Target Sheet (7 Companies)',
    badge: 'Default Pack',
    description: 'Mix of Hiring Managers, Alumni Referrals, University Recruiters & Startup Engineers at Razorpay, Stripe, Linear, Databricks, CRED, Vercel & Perplexity.',
    rows: INITIAL_PROSPECTS
  },
  {
    id: 'pack-alumni-referrals',
    name: 'FAANG & Tier-1 Alumni Referral Tracker (4 Contacts)',
    badge: 'Referral Focused',
    description: 'Pre-mapped sheet for asking college seniors and alumni at Uber, Atlassian, Google, and Rippling for internal Job ID referrals.',
    rows: [
      {
        id: 'alum-1',
        email: 'siddharth.k@uber.com',
        firstName: 'Siddharth',
        lastName: 'Kapoor',
        company: 'Uber',
        contactTitle: 'Senior Software Engineer (2022 Alumnus)',
        role: 'SDE-1 — Mobility Matching (2026 Grad)',
        jobId: 'UBER-JR-138402',
        outreachType: 'referral_request',
        observation: 'saw your team’s post on geo-sharded rider-driver dispatch optimization in Bengaluru',
        painPoint: 'built a real-time spatial indexing simulator in Go using H3 hexagonal grids with <12ms p99 lookup latency',
        customHook: 'We both worked on the college Coding Club judge platform during our undergrad!'
      },
      {
        id: 'alum-2',
        email: 'neha.verma@atlassian.com',
        firstName: 'Neha',
        lastName: 'Verma',
        company: 'Atlassian',
        contactTitle: 'P4 Software Engineer (2023 Alumna)',
        role: 'Software Engineer Intern — Summer 2026',
        jobId: 'ATL-R-49201',
        outreachType: 'referral_request',
        observation: 'loved reading about Atlassian’s migration to distributed GraphQL federation across Jira & Confluence',
        painPoint: 'shipped a full-stack GraphQL schema linter and real-time collaborative markdown editor in React & TypeScript',
        customHook: 'Heard about your journey from our campus placement cell mentorship session last semester.'
      },
      {
        id: 'alum-3',
        email: 'aditya.rao@rippling.com',
        firstName: 'Aditya',
        lastName: 'Rao',
        company: 'Rippling',
        contactTitle: 'Tech Lead, Unity Platform (Alumnus)',
        role: 'Software Engineer — New Grad',
        jobId: 'RIP-NG-8841',
        outreachType: 'referral_request',
        observation: 'followed how Rippling’s unified employee graph powers permissions and payroll rules across 30+ apps',
        painPoint: 'designed a role-based policy evaluation engine in Python & PostgreSQL that resolves 10k permission checks in 8ms',
        customHook: 'Would be super grateful for a quick referral check for Job ID RIP-NG-8841 if my profile looks solid.'
      },
      {
        id: 'alum-4',
        email: 'shruti.menon@google.com',
        firstName: 'Shruti',
        lastName: 'Menon',
        company: 'Google',
        contactTitle: 'Software Engineer III, Cloud Spanner',
        role: 'Software Engineering University Graduate 2026',
        jobId: 'GGL-UNI-77310',
        outreachType: 'alumni_connect',
        observation: 'read the latest Cloud Spanner paper on lock-free distributed read transactions',
        painPoint: 'implemented the Raft consensus protocol in Go with leader election, log compaction, and network partition tests',
        customHook: 'Seeing an alumna from our department working on core distributed systems at Google is huge motivation.'
      }
    ]
  },
  {
    id: 'pack-yc-startups',
    name: 'YC & High-Growth Startup Direct Founder Pitches (4 Startups)',
    badge: 'High Reply Rate',
    description: 'Direct builder-to-founder pitches for high-agency internship and founding engineer roles where proof-of-work beats resume screens.',
    rows: [
      {
        id: 'yc-1',
        email: 'dev@supabase.io',
        firstName: 'Paul',
        lastName: 'Copplestone',
        company: 'Supabase',
        contactTitle: 'Co-Founder & CEO',
        role: 'Junior Systems / DX Engineer Intern',
        jobId: 'Direct Builder Pitch',
        outreachType: 'founder_pitch',
        observation: 'watched your launch week demo of Supabase Branching and edge pg_graphql',
        painPoint: 'built an open-source Postgres schema diff visualizer and automatic RLS policy tester used by 300+ devs',
        customHook: 'I already opened 2 merged PRs in the supabase-js client documentation last month.'
      },
      {
        id: 'yc-2',
        email: 'founders@resend.com',
        firstName: 'Zeno',
        lastName: 'Rocha',
        company: 'Resend',
        contactTitle: 'Founder & CEO',
        role: 'Frontend & DX Engineering Intern',
        jobId: 'RES-DX-INTERN',
        outreachType: 'founder_pitch',
        observation: 'admire how React Email and Resend turned transactional email DX into a joy for developers',
        painPoint: 'built an interactive cold-email deliverability & variable merge studio in React 19 and Tailwind CSS',
        customHook: 'Put together 3 custom React Email templates ready to contribute to the community gallery.'
      },
      {
        id: 'yc-3',
        email: 'karan@sarvam.ai',
        firstName: 'Karan',
        lastName: 'Vaidya',
        company: 'Sarvam AI',
        contactTitle: 'Head of Engineering',
        role: 'Applied AI & Backend Intern',
        jobId: 'SRVM-2026-INT',
        outreachType: 'founder_pitch',
        observation: 'tested your low-latency Indic voice-to-voice API and bilingual reasoning models',
        painPoint: 'fine-tuned a lightweight Hinglish intent classifier and streaming WebSocket voice pipeline with <320ms latency',
        customHook: 'Can relocate to Bengaluru immediately for an in-office sprint.'
      },
      {
        id: 'yc-4',
        email: 'tara@posthog.com',
        firstName: 'Tara',
        lastName: 'lind',
        company: 'PostHog',
        contactTitle: 'Product Engineer Lead',
        role: 'Product Engineer Intern (Full-Stack)',
        jobId: 'PH-ENG-INT',
        outreachType: 'founder_pitch',
        observation: 'love PostHog’s transparent engineering handbook and how each small team ships end-to-end features',
        painPoint: 'built a lightweight session-replay & funnel analytics SDK in TypeScript + ClickHouse for our college fest portal (40k users)',
        customHook: 'Always ship with tests and love talking directly to users in support channels.'
      }
    ]
  },
  {
    id: 'pack-mba-leadership',
    name: 'MBA PM, Strategy & Founders’ Office Cohort (4 Companies)',
    badge: 'MBA & PM Track',
    description: 'Curated off-campus target list for MBA Summer Internships & Full-Time PM, Corporate Strategy, and Chief of Staff / Founders’ Office roles.',
    rows: [
      {
        id: 'mba-1',
        email: 'rohan.iyer@razorpay.com',
        firstName: 'Rohan',
        lastName: 'Iyer',
        company: 'Razorpay',
        contactTitle: 'VP of Product — Merchant Checkout (B-School Alumnus)',
        role: 'Product Management Summer Intern (MBA 2026)',
        jobId: 'RZP-PM-SUM26',
        outreachType: 'alumni_connect',
        observation: 'analyzed Razorpay Magic Checkout’s 1-click RTO reduction strategy across D2C merchants',
        painPoint: 'drafted a 4-page Product Tear-Down & KPI model on reducing UPI mandate drop-offs by 14% for subscription merchants',
        customHook: 'Would love a 12-minute coffee chat to hear your perspective on transitioning from engineering to B2B Fintech PM at Razorpay.'
      },
      {
        id: 'mba-2',
        email: 'ananya.bose@zepto.now',
        firstName: 'Ananya',
        lastName: 'Bose',
        company: 'Zepto',
        contactTitle: 'Chief of Staff — Founders’ Office',
        role: 'Founders’ Office — Strategy & New Initiatives',
        jobId: 'ZEP-FO-2026',
        outreachType: 'founder_pitch',
        observation: 'studied Zepto Pass retention mechanics and dark-store SKU assortment expansion into non-grocery categories',
        painPoint: 'built a store-level unit economics & contribution-margin sensitivity model across 15 tier-1 micro-markets',
        customHook: 'Happy to share the 5-slide deck and SQL cohort analysis ahead of a quick call.'
      },
      {
        id: 'mba-3',
        email: 'vikramaditya.s@mckinsey.com',
        firstName: 'Vikramaditya',
        lastName: 'Sen',
        company: 'McKinsey & Company',
        contactTitle: 'Associate Partner — Digital & AI Practice (Alumnus)',
        role: 'Summer Associate — Management Consulting',
        jobId: 'MCK-SA-IND26',
        outreachType: 'referral_request',
        observation: 'read your recent report on GenAI unit-cost transformation in Indian retail banking',
        painPoint: 'led a pre-MBA digital transformation workstream that automated credit underwriting workflows saving $1.2M annually',
        customHook: 'As a fellow campus alumnus, I would be deeply grateful for a brief coffee chat or off-campus referral guidance.'
      },
      {
        id: 'mba-4',
        email: 'meera.kulkarni@uber.com',
        firstName: 'Meera',
        lastName: 'Kulkarni',
        company: 'Uber',
        contactTitle: 'Head of Central Operations & Strategy',
        role: 'MBA Strategy & Operations Intern',
        jobId: 'UBER-MBA-OPS26',
        outreachType: 'hm_cold_pitch',
        observation: 'followed Uber’s multi-modal fleet supply growth across EV 3-wheelers and intercity routes',
        painPoint: 'published a driver-incentive elasticity & fleet utilization case study using public ride-hailing datasets',
        customHook: 'Available for an immediate 8-week summer sprint or pre-placement live project.'
      }
    ]
  },
  {
    id: 'pack-mba-vc-ib',
    name: 'MBA Venture Capital, PE & Corp Dev Cohort (4 Firms)',
    badge: 'VC / PE / IB Track',
    description: 'High-conviction outreach for MBA Investment Analyst, VC Fellow, Private Equity Associate, and Corporate Development roles with thesis memos.',
    rows: [
      {
        id: 'vc-1',
        email: 'aarav.singhania@peakxv.com',
        firstName: 'Aarav',
        lastName: 'Singhania',
        company: 'Peak XV Partners',
        contactTitle: 'Principal — Growth & AI Investments (Alumnus)',
        role: 'MBA Investment Fellow / Summer Associate',
        jobId: 'PXV-INV-2026',
        outreachType: 'alumni_connect',
        observation: 'read your investment thesis on vertical AI agents replacing legacy enterprise BPO workflows',
        painPoint: 'authored a 6-page market map & net-dollar-retention benchmark of 35 seed-to-Series-B vertical AI SaaS startups',
        customHook: 'Would love a 12-minute coffee chat to share 2 unannounced campus spinouts we are tracking in our student fund.'
      },
      {
        id: 'vc-2',
        email: 'radhika.nair@accel.com',
        firstName: 'Radhika',
        lastName: 'Nair',
        company: 'Accel',
        contactTitle: 'Vice President — Consumer & Fintech',
        role: 'MBA Summer Associate — Venture Capital',
        jobId: 'ACCEL-MBA-26',
        outreachType: 'hm_cold_pitch',
        observation: 'followed Accel Atoms’ latest cohort in cross-border B2B manufacturing and embedded lending',
        painPoint: 'built a bottom-up TAM & credit-loss sensitivity model for MSME supply-chain financing across Tier-2 industrial clusters',
        customHook: 'Attached my 3-slide sector thesis deck and 2 deal memos for your review.'
      },
      {
        id: 'vc-3',
        email: 'devansh.kapoor@gs.com',
        firstName: 'Devansh',
        lastName: 'Kapoor',
        company: 'Goldman Sachs',
        contactTitle: 'Executive Director — TMT Investment Banking',
        role: 'Investment Banking Summer Associate (MBA)',
        jobId: 'GS-IBD-SUM26',
        outreachType: 'referral_request',
        observation: 'studied your team’s recent advisory work on cross-border SaaS M&A and domestic tech IPOs',
        painPoint: 'constructed an integrated 3-statement LBO & DCF valuation model for a $1.4B public cloud infrastructuretake-private',
        customHook: 'As a CFA Level II candidate from your alma mater, I would deeply value your guidance ahead of off-campus interviews.'
      },
      {
        id: 'vc-4',
        email: 'nisha.menon@zomato.com',
        firstName: 'Nisha',
        lastName: 'Menon',
        company: 'Eternal (Zomato / Blinkit)',
        contactTitle: 'VP — Corporate Development & Strategy',
        role: 'Corporate Strategy & M&A Intern (MBA)',
        jobId: 'ZMT-CORPDEV-26',
        outreachType: 'founder_pitch',
        observation: 'analyzed Blinkit’s dark-store payback period compression and District live-events acquisition synergies',
        painPoint: 'modeled customer acquisition cost (CAC) cross-pollination between food delivery, quick commerce, and live ticketing',
        customHook: 'Put together a crisp 3-slide synergy valuation memo ready for a 10-minute review.'
      }
    ]
  }
];

export const INITIAL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'tpl-hm-proof',
    name: '01. Hiring Manager — Proof-of-Work Pitch',
    categoryLabel: 'Best for Engineering & PM Leads',
    description: 'High-signal cold email to a Hiring Manager or VP connecting their team’s roadmap with a concrete project or case tear-down you built.',
    subjectTemplate: '{{TargetRole}} at {{Company}} — {{MyName}} (Built {{MatchedProject}})',
    bodyTemplate: `Hi {{FirstName}},

I recently {{CompanyHook}}. {{CustomHook}}

I am a final-year student ({{MyUniversity}} · {{MyHighlight}}) applying for the {{TargetRole}} role ({{JobId}}) at {{Company}}.

Because your team works closely on high-impact initiatives, I wanted to share relevant proof-of-work I recently put together: I {{MatchedProject}}.

Quick links for a 30-second scan:
• Resume / CV: {{ResumeLink}}
• Work Sample / Deck / GitHub: {{GithubLink}}
• Core Focus: {{MySkills}}

If my background aligns with what you need on the {{Company}} team, I would be thrilled to interview or complete a take-home case / technical challenge.

Best regards,
{{MyName}}
{{PortfolioLink}}`
  },
  {
    id: 'tpl-referral-ask',
    name: '02. Alumni / Employee — Zero-Friction Referral Ask',
    categoryLabel: 'Best for Referrals (With Job ID)',
    description: 'Polite, ultra-easy referral request for an employee or B-School/college alumnus, complete with Job ID, Resume link, and a ready-to-paste 3rd-person blurb.',
    subjectTemplate: 'Quick referral request for {{TargetRole}} ({{JobId}}) at {{Company}}?',
    bodyTemplate: `Hi {{FirstName}},

Hope you are having a great week at {{Company}}! {{CustomHook}}

I am currently in {{MyUniversity}} ({{MyHighlight}}) and noticed {{Company}} has an opening for {{TargetRole}} (Job ID: {{JobId}}). Having {{CompanyHook}}, I would love to apply to this team.

Since you work as {{ContactTitle}} at {{Company}}, would you be open to referring me for {{JobId}} if my profile looks strong to you?

To save your time, here is everything in one place:
• Resume PDF: {{ResumeLink}}
• Work Portfolio / Case Deck / GitHub: {{GithubLink}}
• Highlight: I recently {{MatchedProject}}.

3rd-person blurb you can copy-paste if the portal asks:
"{{MyName}} ({{MyUniversity}}, {{MyHighlight}}) brings strong hands-on experience in {{MySkills}}. They recently {{MatchedProject}} and would be a strong fit for {{TargetRole}} ({{JobId}})."

Totally understand if your referral queue is full right now—thank you so much either way!

Warm regards,
{{MyName}}`
  },
  {
    id: 'tpl-recruiter-direct',
    name: '03. University Recruiter — Portal Application + Standout Note',
    categoryLabel: 'Best for Campus / Lateral Recruiters',
    description: 'Crisp, scannable note to a University or Lateral Recruiter right after applying on the careers page so your resume gets pulled from the pile.',
    subjectTemplate: 'Application for {{TargetRole}} ({{JobId}}) — {{MyName}}',
    bodyTemplate: `Hi {{FirstName}},

I just submitted my official application for {{TargetRole}} ({{JobId}}) at {{Company}} and wanted to share a brief summary in case you are reviewing candidates for this cohort.

I {{CompanyHook}}, and {{Company}} is my top choice for my next role.

3 quick bullets on my background:
• Education & Track Record: {{MyUniversity}} ({{MyHighlight}})
• Proof of Work: I {{MatchedProject}} ({{GithubLink}})
• Core Competencies: {{MySkills}}

My resume is linked here for quick access: {{ResumeLink}} (and I am happy to send a PDF attachment or complete any case/assessment right away).

Thank you for your time and consideration, {{FirstName}}!

Best regards,
{{MyName}}
{{PortfolioLink}}`
  },
  {
    id: 'tpl-founder-pitch',
    name: '04. Startup Founder / Chief of Staff — High-Agency Pitch',
    categoryLabel: 'Best for Founders’ Office & Startups',
    description: 'Action-oriented under-100-word pitch to a startup founder, VP, or Chief of Staff focusing purely on execution speed, unit economics, and proof of work.',
    subjectTemplate: 'Value-add for {{Company}} ({{TargetRole}}) — built a tailored teardown',
    bodyTemplate: `Hi {{FirstName}},

I {{CompanyHook}}. {{CustomHook}}

I'm {{MyName}} ({{MyUniversity}} · {{MyHighlight}}), and I'd love to join {{Company}} as a {{TargetRole}}.

Instead of just sending a generic resume, here is what I put together for {{Company}}: I {{MatchedProject}}.

• Tear-Down / Live Work: {{GithubLink}}
• 1-Page Resume: {{ResumeLink}}

I'm comfortable owning workstreams end-to-end in {{MySkills}} from day one. Open to a quick 10-minute chat this week, or happy to tackle a live weekend scoping exercise for your team first!

Cheers,
{{MyName}}`
  },
  {
    id: 'tpl-polite-followup',
    name: '05. 7-Day Polite Follow-Up (With New Milestone Update)',
    categoryLabel: 'Best for Second Touch',
    description: 'Short, respectful follow-up note that bumps your previous email with a fresh milestone rather than just asking "any update?".',
    subjectTemplate: 'Re: {{TargetRole}} ({{JobId}}) at {{Company}} — quick update from {{MyName}}',
    bodyTemplate: `Hi {{FirstName}},

Following up briefly on my note from last week regarding the {{TargetRole}} role ({{JobId}}) at {{Company}}.

Quick update since I last reached out: I {{MatchedProject}}, which directly relates to {{Company}}’s current priorities.

Here is my updated resume link in case it's helpful: {{ResumeLink}} ({{MyHighlight}}).

Would love to be considered if interviews or coffee chats for {{TargetRole}} are currently underway. Thanks again for your time!

Best,
{{MyName}}
{{GithubLink}}`
  },
  {
    id: 'tpl-mba-coffee-chat',
    name: '06. MBA Alumni Coffee Chat & Strategic Case Tear-Down',
    categoryLabel: 'Best for MBA Networking & PM/Consulting',
    description: 'Warm, executive-ready 12-minute informational interview & coffee chat request for Partners, VPs of Product, and B-School Alumni before shortlist season.',
    subjectTemplate: '{{MyUniversity}} student — 12-min coffee chat on {{Company}} ({{TargetRole}})?',
    bodyTemplate: `Hi {{FirstName}},

I hope your week at {{Company}} is going well. {{CustomHook}}

I am currently pursuing my degree at {{MyUniversity}} ({{MyHighlight}}) and closely following {{Company}}’s trajectory—specifically how your team {{CompanyHook}}.

As I prepare for off-campus {{TargetRole}} opportunities ({{JobId}}), I recently {{MatchedProject}}.

Given your journey as {{ContactTitle}} at {{Company}}, would you be open to a brief 12-minute virtual coffee chat over the next two weeks? I have 3 specific questions prepared about your team's priorities and would value your candid advice.

For context prior to chatting:
• 1-Page CV: {{ResumeLink}}
• Case Deck / Tear-Down: {{GithubLink}}

Thank you so much for your time and mentorship, {{FirstName}}!

Warm regards,
{{MyName}}
{{PortfolioLink}}`
  },
  {
    id: 'tpl-mba-vc-thesis',
    name: '07. MBA Investment Thesis & Sector Memo (VC / PE / IB / Corp Dev)',
    categoryLabel: 'Best for VC, PE, IB & Corp Dev',
    description: 'High-conviction pitch leading with a proprietary sector thesis, deal memo, or valuation model to stand out with Principals, Partners, and M&A heads.',
    subjectTemplate: 'Sector Thesis + Valuation Memo for {{Company}} ({{TargetRole}} · {{JobId}})',
    bodyTemplate: `Hi {{FirstName}},

I have been closely following your work as {{ContactTitle}} at {{Company}}—specifically how you {{CompanyHook}}. {{CustomHook}}

I am an MBA candidate ({{MyUniversity}} · {{MyHighlight}}) applying for {{TargetRole}} ({{JobId}}) at {{Company}}.

Because the best way to demonstrate investment & strategic judgment is through work product, I put together a tailored brief for {{Company}}: I {{MatchedProject}}.

Key materials for a quick 45-second review:
• 3-Slide Investment / Strategy Memo & Model: {{GithubLink}}
• 1-Page CV: {{ResumeLink}}
• Core Toolkit: {{MySkills}}

I would welcome a brief 12-minute call to discuss my thesis or complete a live case/modeling exercise for your team.

Best regards,
{{MyName}}
{{PortfolioLink}}`
  }
];

export function interpolateTemplate(
  templateStr: string,
  row: ProspectRow,
  studentProfile: StudentProfile = DEFAULT_STUDENT_PROFILE
): string {
  return templateStr
    .replace(/\{\{\s*FirstName\s*\}\}/gi, row.firstName || '')
    .replace(/\{\{\s*LastName\s*\}\}/gi, row.lastName || '')
    .replace(/\{\{\s*Email\s*\}\}/gi, row.email || '')
    .replace(/\{\{\s*Company\s*\}\}/gi, row.company || '')
    .replace(/\{\{\s*ContactTitle\s*\}\}/gi, row.contactTitle || '')
    .replace(/\{\{\s*TargetRole\s*\}\}/gi, row.role || '')
    .replace(/\{\{\s*Role\s*\}\}/gi, row.role || '')
    .replace(/\{\{\s*JobId\s*\}\}/gi, row.jobId || '')
    .replace(/\{\{\s*CompanyHook\s*\}\}/gi, row.observation || '')
    .replace(/\{\{\s*Observation\s*\}\}/gi, row.observation || '')
    .replace(/\{\{\s*MatchedProject\s*\}\}/gi, row.painPoint || '')
    .replace(/\{\{\s*PainPoint\s*\}\}/gi, row.painPoint || '')
    .replace(/\{\{\s*CustomHook\s*\}\}/gi, row.customHook || '')
    .replace(/\{\{\s*MyName\s*\}\}/gi, studentProfile.fullName || '')
    .replace(/\{\{\s*MyEmail\s*\}\}/gi, studentProfile.email || '')
    .replace(/\{\{\s*MyUniversity\s*\}\}/gi, studentProfile.university || '')
    .replace(/\{\{\s*MyHighlight\s*\}\}/gi, studentProfile.academicHighlight || '')
    .replace(/\{\{\s*ResumeLink\s*\}\}/gi, studentProfile.resumeUrl || '')
    .replace(/\{\{\s*GithubLink\s*\}\}/gi, studentProfile.githubUrl || '')
    .replace(/\{\{\s*PortfolioLink\s*\}\}/gi, studentProfile.portfolioUrl || '')
    .replace(/\{\{\s*MySkills\s*\}\}/gi, studentProfile.topSkills || '');
}

export function parseCsvOrTsv(rawText: string): ProspectRow[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) return [];

  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  const splitRow = (line: string): string[] => {
    if (delimiter === '\t') {
      return line.split('\t').map((cell) => cell.trim().replace(/^"|"$/g, ''));
    }
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

  const findIdx = (candidates: string[], fallback: number): number => {
    for (const c of candidates) {
      const idx = headers.findIndex((h) => h.includes(c));
      if (idx !== -1) return idx;
    }
    return fallback;
  };

  const emailIdx = findIdx(['email', 'mail', 'recipient'], 0);
  const firstIdx = findIdx(['firstname', 'first', 'givenname', 'name'], 1);
  const lastIdx = findIdx(['lastname', 'last', 'surname'], 2);
  const companyIdx = findIdx(['company', 'organization', 'org', 'startup'], 3);
  const contactTitleIdx = findIdx(['contacttitle', 'contactrole', 'designation', 'seniority'], 4);
  const roleIdx = findIdx(['targetrole', 'role', 'position', 'jobtitle', 'opening'], 5);
  const jobIdIdx = findIdx(['jobid', 'reqid', 'jobreq', 'jobcode', 'id'], 6);
  const obsIdx = findIdx(['companyhook', 'observation', 'trigger', 'context', 'blog'], 7);
  const painIdx = findIdx(['matchedproject', 'project', 'proof', 'painpoint', 'achievement'], 8);
  const hookIdx = findIdx(['customhook', 'hook', 'alumni', 'icebreaker', 'note'], 9);

  const parsed: ProspectRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    const email = cols[emailIdx] || '';
    if (!email && !cols[firstIdx] && !cols[companyIdx]) continue;
    parsed.push({
      id: `row-${Date.now()}-${i}`,
      email: email || `recruiter${i}@company.com`,
      firstName: cols[firstIdx] || 'Hiring',
      lastName: cols[lastIdx] || 'Lead',
      company: cols[companyIdx] || 'TechCorp',
      contactTitle: cols[contactTitleIdx] || 'Engineering Manager',
      role: cols[roleIdx] || 'SDE Intern / New Grad (2026)',
      jobId: cols[jobIdIdx] || `REQ-2026-${100 + i}`,
      outreachType: 'hm_cold_pitch',
      observation: cols[obsIdx] || 'read your recent engineering blog post on scaling core backend services',
      painPoint:
        cols[painIdx] ||
        'built a full-stack distributed task queue in Go & TypeScript handling 20k jobs/min',
      customHook: cols[hookIdx] || 'Would love to contribute to your engineering team!'
    });
  }
  return parsed;
}

export function extractGoogleSheetCsvUrl(inputUrl: string): string | null {
  const trimmed = inputUrl.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) return null;
  const sheetId = match[1];
  const gidMatch = trimmed.match(/[#&?]gid=([0-9]+)/);
  const gid = gidMatch ? gidMatch[1] : '0';
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
}
