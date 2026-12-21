import { splitLines, splitSkills } from './resumeDefaults';

export const JD_STORAGE_KEY = 'lsh-resume-jd-v1';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'than', 'to', 'of', 'in', 'on', 'for', 'with',
  'at', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'this', 'that',
  'these', 'those', 'it', 'its', 'you', 'your', 'we', 'our', 'they', 'their', 'will', 'can',
  'should', 'must', 'may', 'have', 'has', 'had', 'do', 'does', 'did', 'not', 'no', 'yes', 'using',
  'use', 'used', 'work', 'working', 'role', 'job', 'team', 'teams', 'ability', 'able', 'strong',
  'good', 'well', 'etc', 'including', 'include', 'required', 'requirement', 'requirements',
  'preferred', 'plus', 'years', 'year', 'experience', 'experienced', 'candidate', 'candidates',
  'looking', 'join', 'company', 'position', 'responsibilities', 'responsibility', 'about',
  'who', 'what', 'when', 'where', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'only', 'own', 'same', 'so', 'too', 'very', 'into', 'over', 'after',
  'before', 'between', 'under', 'again', 'further', 'once', 'here', 'there', 'also', 'across',
  'hiring', 'hire', 'developer', 'engineer',
]);

const SKILL_PHRASES = [
  'spring boot', 'spring mvc', 'spring framework', 'spring security', 'spring cloud', 'spring data',
  'rest api', 'rest apis', 'restful api', 'microservices', 'core java', 'java 8', 'java 17', 'java',
  'hibernate', 'jpa', 'jdbc', 'mysql', 'postgresql', 'mongodb', 'sql', 'git', 'github', 'maven',
  'gradle', 'junit', 'mockito', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'kafka', 'redis',
  'javascript', 'typescript', 'react', 'node.js', 'nodejs', 'html', 'css', 'python', 'linux',
  'ci/cd', 'agile', 'scrum', 'oop', 'data structures', 'problem solving', 'unit testing',
  'api development', 'system design', 'oops', 'spring',
];

function normalize(value = '') {
  return value.toLowerCase().replace(/[^a-z0-9+.#/\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function cleanToken(token = '') {
  return token.replace(/^[^a-z0-9+#]+|[^a-z0-9+#]+$/g, '');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(text, keyword) {
  if (!text || !keyword) return false;
  return new RegExp(`(?:^|\\s)${escapeRegExp(keyword)}(?:\\s|$)`).test(text);
}

export function resumePlainText(resume) {
  const experience = (resume.experience || [])
    .map((item) => [item.role, item.company, item.location, item.bullets].filter(Boolean).join(' '))
    .join(' ');
  const projects = (resume.projects || [])
    .map((item) => [item.name, item.tech, item.link, item.bullets].filter(Boolean).join(' '))
    .join(' ');
  const education = (resume.education || [])
    .map((item) => [item.school, item.degree, item.field, item.details].filter(Boolean).join(' '))
    .join(' ');
  const certifications = (resume.certifications || [])
    .map((item) => [item.name, item.issuer, item.year].filter(Boolean).join(' '))
    .join(' ');

  return [
    resume.fullName,
    resume.title,
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedin,
    resume.github,
    resume.portfolio,
    resume.summary,
    resume.skills,
    experience,
    projects,
    education,
    certifications,
  ]
    .filter(Boolean)
    .join(' ');
}

function extractJdKeywords(jobDescription) {
  const text = normalize(jobDescription);
  if (!text) return [];

  const found = [];
  const covered = new Set();
  const phrases = [...SKILL_PHRASES].sort((a, b) => b.length - a.length);

  phrases.forEach((phrase) => {
    if (!containsKeyword(text, phrase)) return;
    if (found.some((existing) => existing === phrase || containsKeyword(existing, phrase))) return;
    found.push(phrase);
    phrase.split(' ').forEach((part) => covered.add(part));
  });

  text.split(' ').forEach((raw) => {
    const token = cleanToken(raw);
    if (token.length < 3 || STOP_WORDS.has(token) || /^\d+$/.test(token) || covered.has(token)) return;
    if (!found.includes(token)) found.push(token);
  });

  return found.slice(0, 24);
}

export function matchKeywords(resumeText, jobDescription) {
  const keywords = extractJdKeywords(jobDescription);
  const haystack = normalize(resumeText);
  const matched = [];
  const missing = [];

  keywords.forEach((keyword) => {
    if (containsKeyword(haystack, keyword)) matched.push(keyword);
    else missing.push(keyword);
  });

  const score = keywords.length ? Math.round((matched.length / keywords.length) * 100) : 0;
  return { keywords, matched, missing, score };
}

export function matchJobDescription(resume, jobDescription) {
  return matchKeywords(resumePlainText(resume), jobDescription);
}

export function matchResumeText(resumeText, jobDescription) {
  return matchKeywords(resumeText, jobDescription);
}

export function buildResumeTextChecklist(resumeText = '') {
  const text = String(resumeText);
  const normalized = normalize(text);
  const words = normalized ? normalized.split(' ').length : 0;
  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s().-]{8,}\d)/.test(text);
  const hasSkills = /\b(skills?|technologies|tech stack)\b/i.test(text) || SKILL_PHRASES.some((phrase) => containsKeyword(normalized, phrase));
  const hasExperience = /\b(experience|internship|intern|project|projects|employment)\b/i.test(text);
  const hasEducation = /\b(education|b\.?tech|bachelor|university|college|degree)\b/i.test(text);

  return [
    checklistItem('email', 'Email', hasEmail ? 'pass' : 'fail', hasEmail ? 'Email found in the resume text.' : 'Add an email address. ATS tools look for contact details first.'),
    checklistItem('phone', 'Phone', hasPhone ? 'pass' : 'warn', hasPhone ? 'Phone number found.' : 'A phone number helps recruiters reach you.'),
    checklistItem('skills', 'Skills', hasSkills ? 'pass' : 'fail', hasSkills ? 'Skills or technical keywords are present.' : 'Add a skills section with tools from the job description.'),
    checklistItem('experience', 'Experience or projects', hasExperience ? 'pass' : 'fail', hasExperience ? 'Experience or project wording is present.' : 'Add internship, job, or project details.'),
    checklistItem('education', 'Education', hasEducation ? 'pass' : 'warn', hasEducation ? 'Education wording is present.' : 'Add education if you are a fresher or recent graduate.'),
    checklistItem('length', 'Resume length', words >= 80 && words <= 900 ? 'pass' : words ? 'warn' : 'fail', words ? `${words} words found.` : 'Paste or upload resume text to check length.'),
  ];
}

function checklistItem(id, label, status, detail) {
  return { id, label, status, detail };
}

export function buildAtsChecklist(resume, pageCount = 1) {
  const skills = splitSkills(resume.skills);
  const experience = (resume.experience || []).filter((item) => item.role || item.company);
  const projects = (resume.projects || []).filter((item) => item.name);
  const education = (resume.education || []).filter((item) => item.school || item.degree);
  const bullets = experience.flatMap((item) => splitLines(item.bullets));
  const atsTemplate = ['classic', 'modern', 'compact'].includes(resume.templateId);
  const summary = (resume.summary || '').trim();

  return [
    checklistItem(
      'name',
      'Full name',
      resume.fullName?.trim() ? 'pass' : 'fail',
      resume.fullName?.trim() ? 'Name is present for ATS parsing.' : 'Add your full name before downloading.',
    ),
    checklistItem(
      'email',
      'Email',
      resume.email?.trim() ? 'pass' : 'fail',
      resume.email?.trim() ? 'Email is present.' : 'Add an email address. ATS tools look for contact details first.',
    ),
    checklistItem(
      'phone',
      'Phone',
      resume.phone?.trim() ? 'pass' : 'warn',
      resume.phone?.trim() ? 'Phone number is present.' : 'A phone number helps recruiters reach you.',
    ),
    checklistItem(
      'summary',
      'Professional summary',
      summary.length >= 40 ? 'pass' : summary ? 'warn' : 'fail',
      summary.length >= 40
        ? 'Summary is long enough to scan.'
        : 'Add a 2-4 line summary with role, skills, and outcome.',
    ),
    checklistItem(
      'skills',
      'Skills',
      skills.length >= 5 ? 'pass' : skills.length ? 'warn' : 'fail',
      skills.length >= 5 ? `${skills.length} skills listed.` : 'List at least 5 skills that match the job.',
    ),
    checklistItem(
      'experience',
      'Experience or projects',
      experience.length || projects.length ? 'pass' : 'fail',
      experience.length || projects.length
        ? 'Work history or projects are present.'
        : 'Add at least one internship, job, or project.',
    ),
    checklistItem(
      'bullets',
      'Achievement bullets',
      bullets.length >= 2 ? 'pass' : bullets.length ? 'warn' : 'fail',
      bullets.length >= 2
        ? 'Experience includes achievement bullets.'
        : 'Add 2 or more bullets that start with an action verb.',
    ),
    checklistItem(
      'education',
      'Education',
      education.length ? 'pass' : 'warn',
      education.length ? 'Education is present.' : 'Add education if you are a fresher or recent graduate.',
    ),
    checklistItem(
      'pages',
      'Page count',
      pageCount <= 2 ? 'pass' : 'warn',
      pageCount <= 2 ? `${pageCount} page${pageCount === 1 ? '' : 's'} is reasonable.` : 'Keep a fresher resume to 1 page, or 2 pages at most.',
    ),
    checklistItem(
      'template',
      'ATS template',
      atsTemplate ? 'pass' : 'warn',
      atsTemplate
        ? 'This template stays single column for applicant tracking.'
        : 'Sidebar, Banner, and Executive look stronger, but Classic, Modern, or Compact parse more reliably.',
    ),
    checklistItem(
      'photo',
      'Photo',
      resume.photo && atsTemplate ? 'warn' : 'pass',
      resume.photo
        ? 'Some company ATS tools parse more reliably without a photo.'
        : 'No photo. This is safer for ATS uploads.',
    ),
  ];
}

export function checklistScore(items) {
  if (!items.length) return 0;
  const points = items.reduce((total, item) => total + (item.status === 'pass' ? 1 : item.status === 'warn' ? 0.5 : 0), 0);
  return Math.round((points / items.length) * 100);
}
