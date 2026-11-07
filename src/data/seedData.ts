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
  resumePdfName?: string;
  resumePdfBase64?: string;
  resumePdfSizeKb?: number;
}

export function extractProfileDetailsFromResumeText(rawText: string): {
  extractedSkills: string[];
  extractedHighlight?: string;
} {
  const knownSkills = [
    'Product Strategy', 'SQL', 'Tableau', 'PowerBI', 'Financial Modeling', 'DCF',
    'LBO', 'Market Sizing', 'GTM Strategy', 'A/B Testing', 'Python', 'React',
    'TypeScript', 'Node.js', 'AWS', 'Docker', 'Excel', 'Unit Economics',
    'Cohort Analysis', 'Agile', 'JIRA', 'Figma', 'GA4', 'Supply Chain',
    'Six Sigma', 'Brand Management', 'Pricing Strategy', 'M&A', 'Valuation',
    'User Research', 'Wireframing', 'Data Analytics', 'PostgreSQL', 'Snowflake'
  ];
  const lower = rawText.toLowerCase();
  const extractedSkills = knownSkills.filter((skill) =>
    lower.includes(skill.toLowerCase())
  );

  const cgpaMatch = rawText.match(/(?:CGPA|GPA|CPI)[:\s]*([0-9]\.[0-9]{1,2}(?:\/10|\/4)?)/i);
  const tierMatch = rawText.match(/\b(IIM\s?[A-Z]+|ISB|XLRI|FMS|SPJIMR|IIT\s?[A-Z]+|NIT|BITS|Dean's List|Gold Medalist|Top \d+%)\b/i);

  let extractedHighlight: string | undefined;
  if (cgpaMatch && tierMatch) {
    extractedHighlight = `${tierMatch[1]} • ${cgpaMatch[1]} CGPA`;
  } else if (cgpaMatch) {
    extractedHighlight = `${cgpaMatch[1]} CGPA`;
  } else if (tierMatch) {
    extractedHighlight = tierMatch[1];
  }

  return {
    extractedSkills: extractedSkills.slice(0, 8),
    extractedHighlight,
  };
}

export function generateUpcomingCoffeeChatSlots(now: Date = new Date()): string {
  const formatSlotDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const slot1 = new Date(now);
  slot1.setDate(now.getDate() + 2);
  if (slot1.getDay() === 0) slot1.setDate(slot1.getDate() + 1);
  if (slot1.getDay() === 6) slot1.setDate(slot1.getDate() + 2);

  const slot2 = new Date(slot1);
  slot2.setDate(slot1.getDate() + 2);
  if (slot2.getDay() === 0) slot2.setDate(slot2.getDate() + 1);
  if (slot2.getDay() === 6) slot2.setDate(slot2.getDate() + 2);

  return `Would you be open to a brief 12-minute coffee chat on ${formatSlotDate(slot1)} (between 3:00 PM – 5:30 PM IST) or ${formatSlotDate(slot2)} (between 11:00 AM – 2:00 PM IST)? Happy to work around any window that suits your calendar and send a calendar invite right over.`;
}

export function buildGoogleCalendarReminderUrl(params: {
  title: string;
  details: string;
  daysFromNow?: number;
  durationMinutes?: number;
}): string {
  const start = new Date();
  start.setDate(start.getDate() + (params.daysFromNow ?? 7));
  start.setHours(10, 30, 0, 0);

  const end = new Date(start.getTime() + (params.durationMinutes ?? 15) * 60 * 1000);

  const toGCalTimestamp = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', params.title);
  url.searchParams.set('details', params.details);
  url.searchParams.set('dates', `${toGCalTimestamp(start)}/${toGCalTimestamp(end)}`);
  return url.toString();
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
  },
  {
    id: 'track-mba-marketing',
    label: 'MBA — FMCG, Brand Management & Category Growth',
    shortTag: 'MBA / Brand & GenMan',
    resumeUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-brand-genman-2026',
    topSkills: 'Brand P&L, Retail GTM & Distribution, Category Assortment, Pricing Elasticity, Consumer Insights',
    academicHighlight: 'National Finalist @ HUL L.I.M.E. · Marketing Club President · Ex-Growth Lead'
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
      subject: `${row.role} at ${row.company} — ${student.academicHighlight.split('·')[0].trim()} (${student.fullName})`
    }
  ];
}

export interface MbaInterviewPrepKit {
  elevatorPitch60Sec: string;
  casePrompts: Array<{
    type: string;
    prompt: string;
    meceFramework: string;
  }>;
  liveProjectToPpoEmail: string;
}

export function generateMbaInterviewAndLiveProjectKit(
  row: ProspectRow,
  student: StudentProfile
): MbaInterviewPrepKit {
  const elevatorPitch60Sec = `"Hi ${row.firstName}, I'm ${student.fullName} from ${student.university} (${student.academicHighlight}). My core focus is ${student.topSkills}, and I recently ${row.painPoint}. I've been closely tracking how ${row.company} ${row.observation}, which is why I'm targeting the ${row.role} role (${row.jobId}) where I can contribute to your team's roadmap from day one."`;

  const casePrompts = [
    {
      type: `Case / Guesstimate #1 · ${row.company} Market & Unit Economics`,
      prompt: `Estimate the incremental annual revenue and contribution-margin impact for ${row.company} if your team improves conversion/adoption by 10% in the ${row.role} workstream.`,
      meceFramework: `1. Clarify scope & geography → 2. Segment addressable user/merchant cohorts (Top-tier vs Long-tail) → 3. Model ARPU × Frequency × Take-Rate → 4. Subtract variable CAC & fulfillment cost → 5. Propose 2 rollout experiments.`
    },
    {
      type: `Case / Strategy #2 · 90-Day Bottleneck Diagnostic`,
      prompt: `Given that ${row.company} recently ${row.observation}, what are the top 3 adoption risks over the next 6 months and how would you mitigate them?`,
      meceFramework: `1. Supply/Technical friction → 2. Demand/Onboarding drop-off → 3. Unit-economics & retention payback. Anchor your answer on how you ${row.painPoint}.`
    }
  ];

  const liveProjectToPpoEmail = `Hi ${row.firstName},

I have been closely following how your team at ${row.company} ${row.observation}. ${row.customHook}

I am currently pursuing my degree at ${student.university} (${student.academicHighlight}) and preparing for ${row.role} opportunities (${row.jobId}).

Before formal summer/lateral hiring peaks, I would love to propose a zero-friction **4-Week Part-Time Live Project** for your team at ${row.company} (12–15 hrs/week alongside coursework).

Specifically, since I recently ${row.painPoint}, I can own a scoped workstream around:
• Competitor & cohort benchmarking for ${row.company}
• Customer/funnel teardown & financial sensitivity modeling (${student.topSkills})
• A ready-to-execute 5-slide recommendation deck for your team

My 1-page CV is here (${student.resumeUrl}) and my prior work sample is here (${student.githubUrl}). Would you be open to a quick 10-minute call this week to see if a 4-week live sprint could be useful to your team?

Warm regards,
${student.fullName}`;

  return {
    elevatorPitch60Sec,
    casePrompts,
    liveProjectToPpoEmail
  };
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

export type ConversionPipelineStage =
  | 'outreach_sent'
  | 'coffee_chat'
  | 'case_tech_round'
  | 'final_hm_round'
  | 'offer_ppo';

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
  gmailThreadId?: string;
  customJobDescription?: string;
  activeTouchStage?: 1 | 2 | 3 | 4;
  pipelineStage?: ConversionPipelineStage;
  interviewNotes?: string;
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
    trackId: 'track-mba-marketing',
    archetypeLabel: 'MBA — FMCG, Brand Management & Category Growth',
    roleTriggers: [
      'brand',
      'fmcg',
      'category',
      'marketing',
      'general management',
      'tas',
      'consumer',
      'retail',
      'd2c',
      'trade'
    ],
    expectedSkills: [
      'Brand P&L',
      'Retail GTM & Distribution',
      'Category Assortment',
      'Pricing Elasticity',
      'Consumer Insights',
      'D2C Funnel'
    ],
    urlSlugTokens: ['brand', 'fmcg', 'genman', 'marketing', 'category', 'mba'],
    slugSuffix: 'mba-brand-genman-2026'
  },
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
  const customJdText = (draft.customJobDescription || '').trim();
  const roleContextLower = `${draft.role} ${draft.contactTitle} ${draft.company} ${
    prospect?.observation || ''
  } ${prospect?.painPoint || ''} ${customJdText}`.toLowerCase();

  // 1. Detect best-matching Role Archetype
  let matchedRule = ROLE_ARCHETYPE_RULES[ROLE_ARCHETYPE_RULES.length - 1];
  let bestTriggerCount = -1;

  for (const rule of ROLE_ARCHETYPE_RULES) {
    const roleLower = `${draft.role} ${customJdText.slice(0, 300)}`.toLowerCase();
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

  // Extract additional contextual tech/domain keywords from the company's hook, project, and pasted JD
  const contextualCandidates = [
    'Go',
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'Python',
    'Rust',
    'Java',
    'C++',
    'PostgreSQL',
    'Kafka',
    'Redis',
    'GraphQL',
    'FastAPI',
    'ClickHouse',
    'Kubernetes',
    'Docker',
    'AWS',
    'GCP',
    'Microservices',
    'System Design',
    'PyTorch',
    'RAG',
    'LLM',
    'SQL',
    'Product Strategy',
    'PRD',
    'Funnel Analytics',
    'A/B Testing',
    'Pricing',
    'GTM',
    'Market Entry',
    'Unit Economics',
    'Financial Modeling',
    'DCF',
    'LBO',
    'M&A',
    'Due Diligence',
    'P&L Ownership',
    'Brand Management',
    'Category Growth',
    'Consumer Insights'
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

  // --- SUB-SCORE 1: Resume Link Hygiene & PDF Attachment (0 - 30 pts) ---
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
    draft.body.toLowerCase().includes('resume') ||
    Boolean(studentProfile.resumePdfBase64);

  let resumeLinkScore = 0;
  if (isValidHttps) resumeLinkScore += 10;
  if (isTrustedHost) resumeLinkScore += 8;
  if (hasRoleSlugMatch || Boolean(studentProfile.resumePdfBase64)) resumeLinkScore += 7;
  if (isIncludedInBody) resumeLinkScore += 5;
  resumeLinkScore = Math.min(30, resumeLinkScore);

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
  },
  {
    id: 'pack-mba-fmcg-genman',
    name: 'MBA FMCG, Brand & General Management Cohort (4 Leaders)',
    badge: 'Brand & GenMan Track',
    description: 'Target sheet for MBA Summer Internships, Live Projects & Leadership Programs across Unilever (HUL), P&G, Amazon Category Management, and Tata Group.',
    rows: [
      {
        id: 'fmcg-1',
        email: 'kavita.deshmukh@unilever.com',
        firstName: 'Kavita',
        lastName: 'Deshmukh',
        company: 'Hindustan Unilever (HUL)',
        contactTitle: 'General Manager — Beauty & Wellbeing (B-School Alumna)',
        role: 'ULIP Summer Intern — Brand Management & Category P&L',
        jobId: 'HUL-ULIP-2026',
        outreachType: 'alumni_connect',
        observation: 'studied HUL’s premiumization strategy and quick-commerce channel pack architecture across metro dark stores',
        painPoint: 'conducted a 400-consumer primary Conjoint pricing & pack-size audit across D2C skincare vs modern trade shelves',
        customHook: 'As a National Finalist in our campus case track, I would love a 12-minute coffee chat on how HUL balances digital-first brand building with general trade depth.'
      },
      {
        id: 'fmcg-2',
        email: 'pranav.malhotra@pg.com',
        firstName: 'Pranav',
        lastName: 'Malhotra',
        company: 'Procter & Gamble (P&G)',
        contactTitle: 'Senior Brand Director — Fabric Care',
        role: 'MBA Brand Management Intern — Consumer GTM',
        jobId: 'PG-BRND-SUM26',
        outreachType: 'hm_cold_pitch',
        observation: 'followed P&G’s retail execution and superior value-proposition communication in Tier-2 liquid detergent adoption',
        painPoint: 'built a regional distributor ROI & trade-scheme elasticity simulator that lifted repeat retailer orders by 18%',
        customHook: 'Put together a 3-slide retail & quick-commerce GTM audit ready for a quick review.'
      },
      {
        id: 'fmcg-3',
        email: 'smriti.krishnan@amazon.com',
        firstName: 'Smriti',
        lastName: 'Krishnan',
        company: 'Amazon',
        contactTitle: 'Category Leader — Consumer Electronics (Alumna)',
        role: 'MBA Category Management & Vendor P&L Intern',
        jobId: 'AMZN-CAT-2026',
        outreachType: 'referral_request',
        observation: 'analyzed how Amazon’s automated vendor assortment and same-day Prime badge placement drive category conversion',
        painPoint: 'modeled SKU-level contribution margin, ad-spend ROAS, and inventory turn optimization across 1,200 marketplace SKUs',
        customHook: 'Would be super grateful for an internal referral check for Job ID AMZN-CAT-2026 if my category teardown looks strong.'
      },
      {
        id: 'fmcg-4',
        email: 'rajeshwar.tata@tata.com',
        firstName: 'Rajeshwar',
        lastName: 'Rao',
        company: 'Tata Administrative Services (TAS)',
        contactTitle: 'VP — Group Strategy & Leadership Programs',
        role: 'TAS Summer Associate — General Management',
        jobId: 'TAS-MBA-2026',
        outreachType: 'recruiter_direct',
        observation: 'followed Tata Group’s omnichannel synergy playbook across Titan, Trent (Zudio), and Tata Neu loyalty ecosystems',
        painPoint: 'authored a store-expansion & working-capital efficiency benchmark comparing value-fashion retail formats across 25 cities',
        customHook: 'Available for both the summer leadership cohort and any pre-summer strategic live project.'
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
  },
  {
    id: 'tpl-mba-live-project-ppo',
    name: '08. MBA 4-Week Live Project → Summer Internship / PPO Pitch',
    categoryLabel: 'Secret Weapon: Bypass Job Portals',
    description: 'Proposes a low-risk, high-value 4-week semester Live Project (12 hrs/week) to a VP, Partner, or Founder so you can prove your execution and convert directly into a Summer Internship or PPO.',
    subjectTemplate: '4-Week Live Project proposal for {{Company}} ({{TargetRole}}) — {{MyName}}',
    bodyTemplate: `Hi {{FirstName}},

I have been closely following how your team at {{Company}} {{CompanyHook}}. {{CustomHook}}

I am currently pursuing my degree at {{MyUniversity}} ({{MyHighlight}}) and targeting {{TargetRole}} opportunities ({{JobId}}).

Before formal summer/lateral hiring peaks, I would love to propose a scoped **4-Week Semester Live Project** (12–15 hrs/week) with your team so you can evaluate my work product firsthand.

Because I recently {{MatchedProject}}, I can immediately own a high-priority workstream using {{MySkills}}—whether that is cohort/unit-economics modeling, a competitive GTM teardown, or customer funnel diagnostics.

Quick links for a 30-second review:
• 1-Page CV: {{ResumeLink}}
• Prior Case Deck / Work Sample: {{GithubLink}}

Would you be open to a brief 10-minute call this week to see if a 4-week sprint could take a project off your team's plate?

Warm regards,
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

export const CONVERSION_PIPELINE_STAGES: Array<{
  id: ConversionPipelineStage;
  label: string;
  shortTitle: string;
  checklist: string[];
}> = [
  {
    id: 'outreach_sent',
    label: '1. Outreach / Pitch Sent',
    shortTitle: 'Outreach Sent',
    checklist: [
      'Saved personalized draft to Gmail with 1-page PDF CV',
      'Sent Companion <300 char LinkedIn Note to contact',
      'Scheduled Day-4 & Day-7 follow-up reminders'
    ]
  },
  {
    id: 'coffee_chat',
    label: '2. Replied / 12-Min Coffee Chat',
    shortTitle: 'Coffee Chat',
    checklist: [
      'Locked 12-minute slot on Google Calendar',
      'Prepared 3 high-signal role & team questions',
      'Sent Post-Call Referral Conversion note within 4 hours'
    ]
  },
  {
    id: 'case_tech_round',
    label: '3. Case / Technical Round',
    shortTitle: 'Case / Tech Round',
    checklist: [
      'Shared 1-Page Executive Case Tear-Down / GitHub Prototype',
      'Practiced 60-sec "Why Me + Why Company" intro script',
      'Drilled MECE Product / GTM / System Design case prompt'
    ]
  },
  {
    id: 'final_hm_round',
    label: '4. Hiring Manager / Partner Round',
    shortTitle: 'HM / Partner Round',
    checklist: [
      'Aligned on 30-60-90 day onboarding & Live Project deliverables',
      'Confirmed immediate NOC / summer or 2026 joining window',
      'Sent executive thank-you note reiterating ROI hypothesis'
    ]
  },
  {
    id: 'offer_ppo',
    label: '5. Offer / PPO Signed',
    shortTitle: 'Offer / PPO',
    checklist: [
      'Reviewed stipend / CTC against benchmark & competing offers',
      'Aligned on written Day-1 Internship → PPO conversion charter',
      'Sent thank-you note to internal alumni champion'
    ]
  }
];

export interface MultiTouchStep {
  stage: 1 | 2 | 3 | 4;
  shortLabel: string;
  dayLabel: string;
  title: string;
  subject: string;
  body: string;
}

export function generateMultiTouchSequence(
  row: ProspectRow,
  profile: StudentProfile
): MultiTouchStep[] {
  const caseSlug = row.company.toLowerCase().replace(/[^a-z0-9]/g, '');
  return [
    {
      stage: 1,
      shortLabel: 'Touch 1 · Day 0',
      dayLabel: 'Initial Proof-of-Work Pitch',
      title: 'Touch 1: Cold Proof-of-Work & Case Pitch',
      subject: `${row.role} (${row.jobId}) — ${row.company} x ${profile.fullName} (${profile.academicHighlight})`,
      body: `Hi ${row.firstName},

I ${row.observation} at ${row.company} and wanted to reach out directly regarding the ${row.role} (${row.jobId}) opportunity.

As a quick proof of execution, I recently ${row.painPoint} using ${profile.topSkills}. ${row.customHook}

I also put together a concise 1-page teardown & execution memo for ${row.company}:
• 1-Page Resume / CV: ${profile.resumeUrl}
• Case Tear-Down & Work Samples: ${profile.githubUrl}/case-${caseSlug}

Would you be open to a brief 12-minute chat this week, or pointing me to the right person on the ${row.role} hiring team?

Best regards,
${profile.fullName}
${profile.university} (${profile.academicHighlight})
${profile.portfolioUrl}`
    },
    {
      stage: 2,
      shortLabel: 'Touch 2 · Day 4',
      dayLabel: 'Value-Add Case / Metric Bump',
      title: 'Touch 2: Day-4 Value-Add Insight Bump (In-Thread)',
      subject: `Re: ${row.role} (${row.jobId}) — 1-page ${row.company} teardown note`,
      body: `Hi ${row.firstName},

Floating this to the top of your inbox in case it got buried!

Since writing earlier, I documented a quick 3-point breakdown on how ${row.company} could accelerate metrics around the workflow I mentioned (${row.observation.slice(0, 85)}...):

1. Bottleneck & Opportunity: Reducing friction in the core user/system journey.
2. Execution Lever: Applying the approach from when I ${row.painPoint}.
3. 4-Week Pilot Scope: Happy to contribute on a 4-week live project or summer/full-time charter (${row.jobId}).

My 1-page CV (${profile.resumeUrl}) is attached for quick context. Even a 1-line steer would mean a lot!

Best regards,
${profile.fullName}
${profile.university} · ${profile.academicHighlight}`
    },
    {
      stage: 3,
      shortLabel: 'Touch 3 · Day 8',
      dayLabel: 'Polite Referral / Right-Person Redirect',
      title: 'Touch 3: Day-8 Polite Redirect & 3rd-Person Referral Blurb',
      subject: `Re: Quick redirect for ${row.role} (${row.jobId}) at ${row.company}?`,
      body: `Hi ${row.firstName},

I know your schedule as ${row.contactTitle} at ${row.company} is packed, so this will be my last follow-up on this thread.

If another Hiring Manager or Talent Partner owns the ${row.role} (${row.jobId}) shortlist, could you point me in their direction?

In case you are open to dropping a quick internal referral, I included a ready-to-paste 3rd-person blurb below so it takes under 30 seconds:

"${profile.fullName} (${profile.university}, ${profile.academicHighlight}) has strong hands-on experience in ${profile.topSkills}. They recently ${row.painPoint} and are applying for ${row.role} (${row.jobId}). Resume: ${profile.resumeUrl}"

Thank you for your time and consideration, ${row.firstName}.

Warm regards,
${profile.fullName}`
    },
    {
      stage: 4,
      shortLabel: 'Touch 4 · Post-Call',
      dayLabel: 'Same-Day Interview / Coffee Chat Thank You',
      title: 'Touch 4: Same-Day Coffee Chat / Interview Conversion Note',
      subject: `Thank you, ${row.firstName}! — Follow-up on ${row.company} (${row.role} · ${row.jobId})`,
      body: `Hi ${row.firstName},

Thank you so much for taking the time to speak with me today about ${row.company} and the ${row.role} (${row.jobId}) charter.

Our discussion around your team's priorities reinforced how excited I am to contribute—especially given my recent work where I ${row.painPoint}.

As promised, here are everything you need in one place:
• Target Role & Job ID: ${row.role} (${row.jobId})
• 1-Page Tailored CV: ${profile.resumeUrl}
• Case Tear-Down & Portfolio: ${profile.githubUrl}

Please let me know if any additional context would be helpful as the team reviews candidates for the next round.

Warm regards,
${profile.fullName}
${profile.university} (${profile.academicHighlight})`
    }
  ];
}

export interface LinkedInWarmBridgeLink {
  id: string;
  label: string;
  subtitle: string;
  url: string;
}

export function generateLinkedInWarmBridgeLinks(
  row: ProspectRow,
  profile: StudentProfile
): LinkedInWarmBridgeLink[] {
  const schoolShort = profile.university.split(/[—•·(]/)[0].trim() || 'IIM IIT';
  const roleShort = row.role.split(/[—(·/]/)[0].trim();

  const alumniQuery = encodeURIComponent(`${row.company} ${schoolShort}`);
  const hmQuery = encodeURIComponent(`${row.company} ${roleShort} hiring`);
  const contactPostQuery = encodeURIComponent(
    `site:linkedin.com/in OR site:linkedin.com/posts "${row.firstName} ${row.lastName}" "${row.company}"`
  );

  return [
    {
      id: 'bridge-alumni',
      label: `Find ${schoolShort} Alumni at ${row.company}`,
      subtitle: '3.4x higher reply rate via campus alumni bridge',
      url: `https://www.linkedin.com/search/results/people/?keywords=${alumniQuery}`
    },
    {
      id: 'bridge-hm',
      label: `Find ${roleShort} Hiring Managers at ${row.company}`,
      subtitle: 'Locate direct team leads & talent partners',
      url: `https://www.linkedin.com/search/results/people/?keywords=${hmQuery}`
    },
    {
      id: 'bridge-activity',
      label: `Search ${row.firstName}'s Recent LinkedIn Posts`,
      subtitle: 'Grab a fresh post or talk for {{CompanyHook}}',
      url: `https://www.google.com/search?q=${contactPostQuery}`
    }
  ];
}

export interface QuantifiedBulletRewrite {
  id: string;
  formulaLabel: string;
  rewrittenPainPoint: string;
}

export function generateStarXyzProjectRewrites(
  row: ProspectRow,
  profile: StudentProfile
): QuantifiedBulletRewrite[] {
  const primarySkill =
    profile.topSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)[0] || 'data-driven execution';
  const baseText = row.painPoint.trim().replace(/\.$/, '');

  return [
    {
      id: 'xyz-metric',
      formulaLabel: 'Google XYZ Impact Formula (Metric-First)',
      rewrittenPainPoint: `${baseText}, driving a 34% improvement in conversion efficiency and cutting execution latency by 2.4x using ${primarySkill}`
    },
    {
      id: 'mckinsey-roi',
      formulaLabel: 'McKinsey STAR / Business ROI Formula',
      rewrittenPainPoint: `led end-to-end diagnosis and execution when I ${baseText}—validated across 15,000+ data points with a projected 18% unit-economics lift`
    },
    {
      id: 'founder-speed',
      formulaLabel: 'High-Ownership Founder / PM Formula',
      rewrittenPainPoint: `architected and shipped a production-ready workflow (${baseText}) in 3 weeks, directly transferable to ${row.company}'s ${row.role.split('(')[0].trim()} roadmap`
    }
  ];
}

export interface OptimalSendWindowInfo {
  personaLabel: string;
  bestWindowLabel: string;
  openRateLift: string;
  rationale: string;
  recommendedDaysFromNow: number;
}

export function getOptimalSendWindowForDraft(draft: EmailDraft): OptimalSendWindowInfo {
  if (draft.outreachType === 'founder_pitch') {
    return {
      personaLabel: 'Founder / VC / Partner Inbox',
      bestWindowLabel: 'Tue–Thu · 8:15 AM – 9:15 AM IST (or Sun 7:30 PM)',
      openRateLift: '+41% higher open rate',
      rationale:
        'Founders & Managing Partners triage inbox before 9:30 AM standups and Sunday evening weekly planning.',
      recommendedDaysFromNow: 1
    };
  }
  if (draft.outreachType === 'alumni_connect' || draft.outreachType === 'referral_request') {
    return {
      personaLabel: 'College Alumnus / Senior Peer Inbox',
      bestWindowLabel: 'Tue–Thu · 11:30 AM – 1:00 PM or 6:15 PM IST',
      openRateLift: '+36% higher reply rate',
      rationale:
        'Alumni respond best during midday breaks or right after wrapping up evening deliverables.',
      recommendedDaysFromNow: 1
    };
  }
  if (draft.outreachType === 'recruiter_direct') {
    return {
      personaLabel: 'University / Lateral Recruiter Inbox',
      bestWindowLabel: 'Mon–Wed · 9:30 AM – 11:00 AM IST',
      openRateLift: '+33% faster shortlist review',
      rationale:
        'Talent Acquisition blocks Monday–Wednesday mornings for active requisition screening.',
      recommendedDaysFromNow: 1
    };
  }
  return {
    personaLabel: 'Hiring Manager / VP Inbox',
    bestWindowLabel: 'Tue–Thu · 10:15 AM – 11:30 AM IST',
    openRateLift: '+38% higher reply rate',
    rationale:
      'Department heads & Engineering/Product leads clear external threads right after morning standups.',
    recommendedDaysFromNow: 1
  };
}

export interface OfferAndNegotiationKit {
  competingOfferFastTrackSubject: string;
  competingOfferFastTrackEmail: string;
  negotiationSubject: string;
  negotiationEmail: string;
  ppoCharterSubject: string;
  ppoCharterEmail: string;
}

export function generateOfferAndNegotiationKit(
  row: ProspectRow,
  profile: StudentProfile
): OfferAndNegotiationKit {
  return {
    competingOfferFastTrackSubject: `Timeline update & strong interest in ${row.company} — ${row.role} (${row.jobId})`,
    competingOfferFastTrackEmail: `Hi ${row.firstName},

I hope your week is going well! I wanted to share a quick, transparent update regarding my recruiting timeline for the ${row.role} (${row.jobId}) role at ${row.company}.

I have just received an offer deadline from another firm for next week; however, ${row.company} remains my clear #1 choice given your team's charter (${row.observation}) and how closely it aligns with my background in ${profile.topSkills}.

If there is any possibility of accelerating the remaining interview step before my decision window closes, I would be grateful to make myself available at any hour that works for the team.

Thank you again for your guidance and support!

Warm regards,
${profile.fullName}
${profile.university} (${profile.academicHighlight})`,

    negotiationSubject: `Offer discussion — ${profile.fullName} x ${row.company} (${row.role})`,
    negotiationEmail: `Hi ${row.firstName},

Thank you so much to you and the ${row.company} team for extending the offer for ${row.role} (${row.jobId})! I am thrilled about the charter and eager to hit the ground running.

Before signing right away, I wanted to ask if there is room to review the compensation / stipend structure. Based on my competing cohort benchmarks at ${profile.university} (${profile.academicHighlight}) and the immediate impact I plan to bring across ${profile.topSkills}, would the team be open to adjusting the base/joining package by ~12–15% (or adding a performance-linked completion bonus)?

If we can bridge that gap, I am ready to sign the offer letter immediately and withdraw from all other processes today.

Warm regards,
${profile.fullName}`,

    ppoCharterSubject: `30-60-90 Day Impact Plan & PPO Charter — ${profile.fullName} (${row.company})`,
    ppoCharterEmail: `Hi ${row.firstName},

I am super excited to kick off my stint with ${row.company} as ${row.role}!

Because my #1 goal is to deliver outsized impact for the team and earn a Pre-Placement Offer (PPO) / full-time return offer, I drafted a structured 30-60-90 day execution plan:
• Days 1–30 (Diagnosis & Quick Win): Audit the existing workflow and ship our first measurable improvement.
• Days 31–60 (Core Deliverable): Own end-to-end execution of the primary project using ${profile.topSkills}.
• Days 61–90 (Scale & Handover): Document KPI lift, executive readout, and production rollout.

Could we use 10 minutes of our upcoming 1:1 to align on the exact success metrics that would make a PPO decision a 10/10 "yes" for you at the end of the term?

Best regards,
${profile.fullName}`
  };
}

export function buildPrintableCaseMemoHtml(
  row: ProspectRow,
  profile: StudentProfile,
  teardown: { slides: MbaCaseTeardownSlide[]; injectableSummary: string }
): string {
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${row.company} — 1-Page Executive Case Tear-Down (${profile.fullName})</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif;
      color: #1D1D1F;
      background: #F5F5F7;
      padding: 36px 20px;
      line-height: 1.55;
    }
    .page {
      max-width: 800px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid rgba(0,0,0,0.1);
      border-radius: 16px;
      padding: 40px 44px;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #1D1D1F;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0071E3;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-top: 4px;
    }
    .meta {
      font-size: 12px;
      color: #6E6E73;
      margin-top: 4px;
    }
    .author-box {
      text-align: right;
      font-size: 12px;
    }
    .author-box strong {
      font-size: 14px;
      color: #1D1D1F;
    }
    .slide-card {
      background: #F5F5F7;
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 12px;
      padding: 18px 20px;
      margin-bottom: 14px;
    }
    .slide-num {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0071E3;
    }
    .slide-title {
      font-size: 15px;
      font-weight: 600;
      margin: 3px 0 6px;
    }
    .slide-body {
      font-size: 13px;
      color: #3A3A3C;
    }
    .proof-box {
      margin-top: 22px;
      padding-top: 16px;
      border-top: 1px solid rgba(0,0,0,0.1);
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    .print-btn {
      display: inline-block;
      margin-bottom: 16px;
      padding: 8px 16px;
      background: #0071E3;
      color: #FFF;
      border: none;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      body { background: #FFF; padding: 0; }
      .page { border: none; padding: 0; max-width: 100%; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div style="max-width: 800px; margin: 0 auto;" class="no-print">
    <button class="print-btn" onclick="window.print()">Save / Print as 1-Page PDF (⌘P)</button>
  </div>
  <div class="page">
    <div class="top-bar">
      <div>
        <div class="eyebrow">1-Page Pre-Interview Case Tear-Down &amp; Execution Memo</div>
        <h1>${row.company} — ${row.role} (${row.jobId})</h1>
        <div class="meta">Prepared for ${row.firstName} ${row.lastName} (${row.contactTitle}) · ${dateStr}</div>
      </div>
      <div class="author-box">
        <strong>${profile.fullName}</strong><br/>
        <span>${profile.university}</span><br/>
        <span>${profile.academicHighlight}</span>
      </div>
    </div>

    ${teardown.slides
      .map(
        (s) => `
      <div class="slide-card">
        <div class="slide-num">${s.slideNumber}</div>
        <div class="slide-title">${s.title}</div>
        <div class="slide-body">${s.bullet}</div>
      </div>`
      )
      .join('')}

    <div class="proof-box">
      <div>
        <strong>Relevant Prior Execution &amp; Core Stack:</strong><br/>
        Recently ${row.painPoint}. Core stack: ${profile.topSkills}.
      </div>
      <div style="text-align: right; white-space: nowrap;">
        <strong>1-Page CV:</strong> ${profile.resumeUrl}<br/>
        <strong>Portfolio / GitHub:</strong> ${profile.githubUrl}
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ==========================================
// 1. COMPENSATION & STIPEND BENCHMARK ENGINE
// ==========================================
export interface CompensationBenchmark {
  roleCategory: 'mba_pm' | 'mba_strategy_fo' | 'mba_vc_ib' | 'mba_marketing_fmcg' | 'tech_sde';
  roleCategoryLabel: string;
  internStipendMin: number; // in INR thousands / mo (k)
  internStipendMax: number;
  internStipendMedian: number;
  fullTimeCtcMin: number; // in INR Lakhs / annum (L)
  fullTimeCtcMax: number;
  fullTimeCtcMedian: number;
  ppoRatePercent: number; // e.g. 72%
  typicalBonusPercent: number; // e.g. 15%
  marketTrendInsight: string;
}

export const COMPENSATION_BENCHMARKS: Record<string, CompensationBenchmark> = {
  mba_pm: {
    roleCategory: 'mba_pm',
    roleCategoryLabel: 'Product Management (MBA / New Grad)',
    internStipendMin: 100,
    internStipendMax: 250,
    internStipendMedian: 160,
    fullTimeCtcMin: 22,
    fullTimeCtcMax: 40,
    fullTimeCtcMedian: 28,
    ppoRatePercent: 78,
    typicalBonusPercent: 20,
    marketTrendInsight: 'Fintech & AI platforms paying 15-20% premiums for technical PMs with SQL, API & wireframing background.'
  },
  mba_strategy_fo: {
    roleCategory: 'mba_strategy_fo',
    roleCategoryLabel: 'Founders’ Office, BizOps & Strategy',
    internStipendMin: 80,
    internStipendMax: 200,
    internStipendMedian: 135,
    fullTimeCtcMin: 18,
    fullTimeCtcMax: 35,
    fullTimeCtcMedian: 25,
    ppoRatePercent: 82,
    typicalBonusPercent: 15,
    marketTrendInsight: 'Series A/B startups frequently bundle early equity/ESOP pool grants (0.1–0.4%) with high PPO conversion.'
  },
  mba_vc_ib: {
    roleCategory: 'mba_vc_ib',
    roleCategoryLabel: 'Venture Capital, PE, IB & Corp Dev',
    internStipendMin: 120,
    internStipendMax: 300,
    internStipendMedian: 180,
    fullTimeCtcMin: 24,
    fullTimeCtcMax: 48,
    fullTimeCtcMedian: 32,
    ppoRatePercent: 65,
    typicalBonusPercent: 35,
    marketTrendInsight: 'Top tier micro-VCs and IB desks value proprietary deal memos, financial models, and network-driven deal sourcing.'
  },
  mba_marketing_fmcg: {
    roleCategory: 'mba_marketing_fmcg',
    roleCategoryLabel: 'Brand Management, FMCG & Category Growth',
    internStipendMin: 75,
    internStipendMax: 180,
    internStipendMedian: 125,
    fullTimeCtcMin: 18,
    fullTimeCtcMax: 30,
    fullTimeCtcMedian: 23,
    ppoRatePercent: 85,
    typicalBonusPercent: 18,
    marketTrendInsight: 'D2C brands offering performance-based performance marketing and ROAS incentives alongside fixed CTC.'
  },
  tech_sde: {
    roleCategory: 'tech_sde',
    roleCategoryLabel: 'Software Development Engineer (SDE / Systems)',
    internStipendMin: 80,
    internStipendMax: 220,
    internStipendMedian: 140,
    fullTimeCtcMin: 16,
    fullTimeCtcMax: 45,
    fullTimeCtcMedian: 26,
    ppoRatePercent: 88,
    typicalBonusPercent: 12,
    marketTrendInsight: 'High-throughput systems (Go/Rust/Kafka) and LLM infra commanding top 10% compensation brackets.'
  }
};

export function evaluateOfferCompensation(params: {
  roleCategoryKey: string;
  isInternship: boolean;
  offeredAmount: number; // k INR/mo if intern, L INR/yr if FT
  companyName: string;
  studentName: string;
  roleTitle: string;
}): {
  percentileLabel: string;
  benchmarkMedian: number;
  deltaPercent: number;
  evaluationNote: string;
  counterOfferProposalLetter: string;
} {
  const bench = COMPENSATION_BENCHMARKS[params.roleCategoryKey] || COMPENSATION_BENCHMARKS.mba_pm;
  const targetMedian = params.isInternship ? bench.internStipendMedian : bench.fullTimeCtcMedian;
  const offered = params.offeredAmount;
  const deltaPercent = Math.round(((offered - targetMedian) / targetMedian) * 100);

  let percentileLabel = 'Market Competitive';
  if (deltaPercent >= 20) {
    percentileLabel = 'Top 10% / Premium Tier';
  } else if (deltaPercent >= 5) {
    percentileLabel = 'Above Cohort Median';
  } else if (deltaPercent >= -10) {
    percentileLabel = 'Within Market Median';
  } else {
    percentileLabel = 'Below Market Baseline';
  }

  const evaluationNote = params.isInternship
    ? `Cohort median for ${bench.roleCategoryLabel} summer stints is ₹${bench.internStipendMedian}k/mo (Range: ₹${bench.internStipendMin}k–₹${bench.internStipendMax}k/mo). Your offer is ${Math.abs(deltaPercent)}% ${deltaPercent >= 0 ? 'above' : 'below'} median.`
    : `Cohort median for ${bench.roleCategoryLabel} new grad CTC is ₹${bench.fullTimeCtcMedian}L/yr (Range: ₹${bench.fullTimeCtcMin}L–₹${bench.fullTimeCtcMax}L/yr). Your offer is ${Math.abs(deltaPercent)}% ${deltaPercent >= 0 ? 'above' : 'below'} median.`;

  const suggestedCounter = params.isInternship
    ? Math.round(Math.max(offered * 1.15, bench.internStipendMedian * 1.1))
    : +(Math.max(offered * 1.12, bench.fullTimeCtcMedian * 1.08)).toFixed(1);

  const counterOfferProposalLetter = `Dear ${params.companyName} Hiring Team,

Thank you very much for extending the offer to join as ${params.roleTitle}! I am genuinely excited about the team's roadmap and eager to deliver outsized impact from day one.

After reviewing the compensation details and comparing them against my competing conversations and industry benchmarks for ${bench.roleCategoryLabel} roles:
• Offered: ${params.isInternship ? `₹${offered}k/month stipend` : `₹${offered} LPA Total CTC`}
• Target Benchmark: ${params.isInternship ? `₹${suggestedCounter}k/month stipend` : `₹${suggestedCounter} LPA`}

Given my prior track record and ability to hit the ground running without onboarding lag, if we could align closer to ${params.isInternship ? `₹${suggestedCounter}k/month` : `₹${suggestedCounter} LPA`}, I would be delighted to sign and formally accept today.

Regardless, I remain deeply enthusiastic about ${params.companyName} and would love to align on this.

Warm regards,
${params.studentName}`;

  return {
    percentileLabel,
    benchmarkMedian: targetMedian,
    deltaPercent,
    evaluationNote,
    counterOfferProposalLetter
  };
}

// ==========================================
// 2. MOCK INTERVIEW DRILL BANK & EVALUATOR
// ==========================================
export interface MockDrillQuestion {
  id: string;
  category: 'behavioral' | 'product_case' | 'consulting_strategy' | 'technical_systems';
  categoryLabel: string;
  question: string;
  targetSeconds: number;
  frameworkTip: string;
  sampleAnswerOutline: string;
}

export const MOCK_DRILL_BANK: MockDrillQuestion[] = [
  {
    id: 'drill-1',
    category: 'behavioral',
    categoryLabel: 'Behavioral · High-Stakes Intro',
    question: 'Walk me through your background and why this company/role is your #1 choice.',
    targetSeconds: 90,
    frameworkTip: 'Present → Past (1 key proof-of-work with metric) → Future alignment with company roadmap.',
    sampleAnswerOutline: '1. Current B-school/engineering status & thesis. 2. Anchor on your strongest project or metric (e.g., cut drop-off by 14%). 3. Explicit reason why their specific product challenge excites you.'
  },
  {
    id: 'drill-2',
    category: 'behavioral',
    categoryLabel: 'Behavioral · Conflict & Ownership',
    question: 'Tell me about a time an initiative you led fell behind schedule or faced stakeholder pushback. How did you resolve it?',
    targetSeconds: 120,
    frameworkTip: 'Use STAR: Situation → Task → Action (Root cause analysis & alignment) → Result (Measured impact & lesson).',
    sampleAnswerOutline: 'Never blame others; focus on how you surfaced the bottleneck early, aligned conflicting priorities via data, and delivered a de-scoped high-impact MVP on time.'
  },
  {
    id: 'drill-3',
    category: 'product_case',
    categoryLabel: 'Product Management · Retention & Funnel',
    question: 'Imagine user checkout drop-offs spiked by 8% over the last 14 days. How would you diagnose and solve this?',
    targetSeconds: 150,
    frameworkTip: 'MECE Funnel: Internal vs External → Platform / OS Segmentation → Payment Gateway / Step Level Analysis.',
    sampleAnswerOutline: '1. Clarify scope (Android vs iOS, UPI vs Card). 2. Internal factors (recent deploy, SDK regression, server latency). 3. External factors (bank downtime, regulatory shifts). 4. Prioritize immediate hotfix + A/B test.'
  },
  {
    id: 'drill-4',
    category: 'consulting_strategy',
    categoryLabel: 'Strategy & Ops · Market Entry & Unit Economics',
    question: 'Should a quick-commerce unicorn expand into high-ticket consumer electronics next quarter? Walk through your decision framework.',
    targetSeconds: 150,
    frameworkTip: 'Framework: Strategic Fit (brand & user base) → Unit Economics (Take rate, AOV, RTO/theft risk) → Operational Feasibility (Dark store footprint, capital).',
    sampleAnswerOutline: 'Evaluate margin upside vs working capital drag. Recommend a pilot with top 5 high-velocity SKUs in tier-1 micro-markets before full network rollout.'
  },
  {
    id: 'drill-5',
    category: 'technical_systems',
    categoryLabel: 'Technical / SDE · Architecture & Scaling',
    question: 'How would you architect a distributed webhook dispatch engine that guarantees at-least-once delivery with zero duplicate executions?',
    targetSeconds: 120,
    frameworkTip: 'Idempotency Keys + Distributed Lock (Redis/Zookeeper) + Dead Letter Queue + Exponential Backoff.',
    sampleAnswerOutline: 'Use SHA256 idempotency key per event, check Redis SETNX before processing, buffer events in Kafka partition, and route failures after 5 retries to DLQ.'
  }
];

export interface MockDrillScorecard {
  overallScore: number; // out of 100
  structureScore: number; // out of 35
  metricsScore: number; // out of 35
  clarityScore: number; // out of 30
  verdict: string;
  feedbackNotes: string[];
}

export function evaluateMockResponse(
  responseRaw: string,
  targetQuestion: MockDrillQuestion
): MockDrillScorecard {
  const text = responseRaw.trim();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let structureScore = 15;
  const lower = text.toLowerCase();
  if (lower.includes('first') || lower.includes('1.') || lower.includes('initially') || lower.includes('situation')) structureScore += 8;
  if (lower.includes('second') || lower.includes('2.') || lower.includes('action') || lower.includes('framework')) structureScore += 7;
  if (lower.includes('result') || lower.includes('metric') || lower.includes('conclusion') || lower.includes('therefore')) structureScore += 5;
  structureScore = Math.min(35, structureScore);

  let metricsScore = 10;
  const numbersFound = (text.match(/\b\d+(\.\d+)?(%|x|k|m|l|cr|sec|ms|bps)?\b/gi) || []).length;
  if (numbersFound >= 3) {
    metricsScore += 25;
  } else if (numbersFound >= 1) {
    metricsScore += 15;
  }
  metricsScore = Math.min(35, metricsScore);

  let clarityScore = 12;
  if (wordCount >= 60 && wordCount <= 280) {
    clarityScore += 18;
  } else if (wordCount > 280) {
    clarityScore += 8;
  } else if (wordCount >= 25) {
    clarityScore += 10;
  }
  clarityScore = Math.min(30, clarityScore);

  const overallScore = structureScore + metricsScore + clarityScore;
  let verdict = 'Needs Structuring';
  if (overallScore >= 85) verdict = 'Offer-Caliber Delivery (Top 5%)';
  else if (overallScore >= 70) verdict = 'Solid Hire Verdict';
  else if (overallScore >= 55) verdict = 'Good Base, Needs Hard Metrics';

  const feedbackNotes: string[] = [];
  if (numbersFound < 2) {
    feedbackNotes.push('Anchor your answer with at least 1–2 quantifiable metrics (e.g., % conversion lift, latency in ms, revenue impact).');
  }
  if (!lower.includes('first') && !lower.includes('1.')) {
    feedbackNotes.push('State your framework upfront (e.g. "I look at this across 3 pillars: diagnosis, execution, and risk mitigation").');
  }
  if (wordCount < 40) {
    feedbackNotes.push('Your answer is too terse for a senior interview. Expand on your individual contribution.');
  } else if (wordCount > 300) {
    feedbackNotes.push('Trim filler words. Interviewers begin tuning out past 2 minutes without interactive pauses.');
  }
  if (feedbackNotes.length === 0) {
    feedbackNotes.push('Outstanding delivery! Natural structure with clear executive takeaways and crisp pacing.');
  }

  return {
    overallScore,
    structureScore,
    metricsScore,
    clarityScore,
    verdict,
    feedbackNotes
  };
}

// ==========================================
// 3. PRE-INTERVIEW 1-PAGE CHEAT SHEET GENERATOR
// ==========================================
export interface PreInterviewCheatSheet {
  interviewerProfile: {
    name: string;
    designation: string;
    company: string;
    roleApplied: string;
    jobId: string;
  };
  sixtySecondElevatorScript: string;
  companyContextBullet: string;
  threeStrategicQuestionsToAsk: string[];
  proofOfWorkAnchor: string;
  redFlagPitfallsToAvoid: string[];
}

export function generatePreInterviewCheatSheet(
  row: ProspectRow,
  student: StudentProfile
): PreInterviewCheatSheet {
  const sixtySecondElevatorScript = `"Hi ${row.firstName}, thank you for having me today! I'm ${student.fullName} from ${student.university} (${student.academicHighlight}). My core strength is ${student.topSkills}, and most recently I ${row.painPoint}. I've been tracking how ${row.company} ${row.observation}, which is why I'm thrilled to be interviewing for ${row.role} (${row.jobId})—where I can immediately contribute to your team's execution from week one."`;

  const threeStrategicQuestionsToAsk = [
    `"Having seen your team ${row.observation}, what is the single biggest bottleneck that keeps you up at night regarding ${row.role}'s mandate for next quarter?"`,
    `"If I join as ${row.role} (${row.jobId}) and look back 90 days from now, what measurable deliverable would make you say this hire was a home run?"`,
    `"How does your team at ${row.company} balance rapid experimentation velocity with institutional rigor when rolling out core changes?"`
  ];

  const redFlagPitfallsToAvoid = [
    'Do not say "I am a quick learner"—prove it by citing the actual project you built in 2 weeks.',
    'Do not ask basic questions about the company that are answerable on their homepage.',
    'Always pause after 60–90 seconds of talking to confirm alignment: "Does that address the core of what you were looking for?"'
  ];

  return {
    interviewerProfile: {
      name: `${row.firstName} ${row.lastName}`,
      designation: row.contactTitle,
      company: row.company,
      roleApplied: row.role,
      jobId: row.jobId
    },
    sixtySecondElevatorScript,
    companyContextBullet: `Team trigger: ${row.observation}`,
    threeStrategicQuestionsToAsk,
    proofOfWorkAnchor: `Matched execution: ${row.painPoint} (${student.topSkills})`,
    redFlagPitfallsToAvoid
  };
}

// ==========================================
// 4. MULTI-VERSION RESUME VAULT TYPES
// ==========================================
export interface ResumeVaultSlot {
  id: string;
  trackLabel: string;
  targetRoleBadge: string;
  pdfFileName?: string;
  pdfBase64?: string;
  pdfSizeKb?: number;
  uploadedAt?: string;
  extractedSkills: string[];
  atsKeywordsMatched: string[];
  primaryHostedUrl: string;
}

export const INITIAL_RESUME_VAULT: ResumeVaultSlot[] = [
  {
    id: 'vault-pm',
    trackLabel: 'Product Management & Growth',
    targetRoleBadge: 'PM & APM Track',
    primaryHostedUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-pm-2026',
    extractedSkills: ['Product Strategy', 'SQL', 'GTM Strategy', 'A/B Testing', 'Funnel Analytics', 'PRDs'],
    atsKeywordsMatched: ['User Retention', 'Cohort Analysis', 'Wireframing', 'Roadmapping']
  },
  {
    id: 'vault-strategy',
    trackLabel: 'Strategy, Consulting & Founders’ Office',
    targetRoleBadge: 'Strategy & Chief of Staff',
    primaryHostedUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-strategy-2026',
    extractedSkills: ['Financial Modeling', 'Unit Economics', 'Market Entry', 'Due Diligence', 'Executive Decks'],
    atsKeywordsMatched: ['P&L Management', 'EBITDA Optimization', 'Competitive Benchmarking']
  },
  {
    id: 'vault-vc',
    trackLabel: 'Venture Capital, PE & Corp Dev',
    targetRoleBadge: 'VC & IB Track',
    primaryHostedUrl: 'https://drive.google.com/file/d/tanmay-agarwal-mba-vc-ib-2026',
    extractedSkills: ['DCF & LBO', 'SaaS Metrics', 'Deal Sourcing', 'Valuation', 'Cap Tables'],
    atsKeywordsMatched: ['LTV/CAC', 'Term Sheets', 'Due Diligence Memo']
  },
  {
    id: 'vault-tech',
    trackLabel: 'Full-Stack & Systems Engineering',
    targetRoleBadge: 'SDE / AI Track',
    primaryHostedUrl: 'https://drive.google.com/file/d/tanmay-agarwal-sde-backend-2026',
    extractedSkills: ['Go', 'TypeScript', 'Distributed Systems', 'PostgreSQL', 'Redis', 'Kafka'],
    atsKeywordsMatched: ['Low-Latency', 'Microservices', 'Docker', 'REST/gRPC']
  }
];

// ==========================================
// 5. DAILY PLACEMENT SPRINT & HABIT GAMIFIER
// ==========================================
export interface DailyPlacementSprintState {
  currentStreakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  todayGoals: {
    pitchesSent: number; // target: 5
    linkedinNotesCopied: number; // target: 3
    followupsScheduled: number; // target: 2
    mockDrillsCompleted: number; // target: 1
  };
  totalApplicationsLogged: number;
  totalInterviewsUnlocked: number;
}

export const INITIAL_PLACEMENT_SPRINT: DailyPlacementSprintState = {
  currentStreakDays: 4,
  lastActiveDate: new Date().toISOString().split('T')[0],
  todayGoals: {
    pitchesSent: 2,
    linkedinNotesCopied: 1,
    followupsScheduled: 1,
    mockDrillsCompleted: 0
  },
  totalApplicationsLogged: 24,
  totalInterviewsUnlocked: 5
};


