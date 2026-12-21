export const RESUME_STORAGE_KEY = 'lsh-resume-draft-v2';

export const RESUME_TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic ATS',
    shortName: 'Classic',
    detail: 'Single column, serif type, safest for applicant tracking.',
  },
  {
    id: 'modern',
    name: 'Modern ATS',
    shortName: 'Modern',
    detail: 'Sans-serif with a blue header rule. Still single column.',
  },
  {
    id: 'compact',
    name: 'Compact ATS',
    shortName: 'Compact',
    detail: 'Tight one-page layout for freshers.',
  },
  {
    id: 'sidebar',
    name: 'Sidebar Photo',
    shortName: 'Sidebar',
    detail: 'Dark left rail with photo, contact, and skills.',
  },
  {
    id: 'banner',
    name: 'Header Banner',
    shortName: 'Banner',
    detail: 'Full-width color header with optional photo.',
  },
  {
    id: 'executive',
    name: 'Executive',
    shortName: 'Executive',
    detail: 'Photo beside the name, gold accent, two-tone headings.',
  },
];

export const emptyExperience = () => ({
  id: crypto.randomUUID(),
  role: '',
  company: '',
  location: '',
  start: '',
  end: '',
  current: false,
  bullets: '',
});

export const emptyEducation = () => ({
  id: crypto.randomUUID(),
  school: '',
  degree: '',
  field: '',
  start: '',
  end: '',
  details: '',
});

export const emptyProject = () => ({
  id: crypto.randomUUID(),
  name: '',
  tech: '',
  link: '',
  bullets: '',
});

export const emptyCertification = () => ({
  id: crypto.randomUUID(),
  name: '',
  issuer: '',
  year: '',
});

export const createEmptyResume = () => ({
  templateId: 'classic',
  photo: '',
  fullName: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  summary: '',
  skills: '',
  experience: [emptyExperience()],
  education: [emptyEducation()],
  projects: [emptyProject()],
  certifications: [],
});

export const SAMPLE_RESUME = {
  templateId: 'classic',
  photo: '',
  fullName: 'Thanmayee',
  title: 'Java Backend Developer',
  email: 'thanmayee@email.com',
  phone: '+91 98765 43210',
  location: 'Hyderabad, India',
  linkedin: 'linkedin.com/in/thanmayee',
  github: 'github.com/thanmayee',
  portfolio: '',
  summary:
    'Java backend developer with hands-on experience building REST APIs using Spring Boot, MySQL, and Git. Strong in Core Java, OOP, and writing clean, testable code for interview and production use.',
  skills:
    'Java, Spring Boot, Spring MVC, Hibernate, MySQL, REST APIs, Git, Maven, JUnit, HTML, CSS',
  experience: [
    {
      id: 'sample-exp-1',
      role: 'Java Developer Intern',
      company: 'LearnStackHub Labs',
      location: 'Hyderabad',
      start: 'Jan 2026',
      end: '',
      current: true,
      bullets:
        'Built REST APIs for student records using Spring Boot and MySQL.\nWrote JUnit tests for service-layer validation and exception handling.\nCollaborated with Git branches and pull requests in a 4-member team.',
    },
  ],
  education: [
    {
      id: 'sample-edu-1',
      school: 'JNTU Hyderabad',
      degree: 'B.Tech',
      field: 'Computer Science',
      start: '2022',
      end: '2026',
      details: 'CGPA: 8.2 / 10',
    },
  ],
  projects: [
    {
      id: 'sample-proj-1',
      name: 'Student CRUD Portal',
      tech: 'Spring Boot, MySQL, Thymeleaf',
      link: 'github.com/thanmayee/student-crud',
      bullets:
        'Implemented login, role-based access, and CRUD operations for student records.\nAdded pagination and search for faster record lookup.',
    },
  ],
  certifications: [
    {
      id: 'sample-cert-1',
      name: 'Java Full Stack Internship Certificate',
      issuer: 'LearnStackHub',
      year: '2026',
    },
  ],
};

export function splitLines(value = '') {
  return value
    .split('\n')
    .map((line) => line.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
}

export function splitSkills(value = '') {
  return value
    .split(/[,|\n]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export function contactLine(resume) {
  return [resume.email, resume.phone, resume.location, resume.linkedin, resume.github, resume.portfolio]
    .map((item) => (item || '').trim())
    .filter(Boolean)
    .join('  |  ');
}
