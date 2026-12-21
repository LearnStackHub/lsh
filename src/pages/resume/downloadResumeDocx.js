import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { contactLine, splitLines, splitSkills } from './resumeDefaults';

function heading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 80 },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 22 })],
  });
}

function body(text, options = {}) {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text, size: 21, italics: Boolean(options.italics), bold: Boolean(options.bold) })],
  });
}

function bullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, size: 21 })],
  });
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadResumeDocx(resume) {
  const children = [
    new Paragraph({
      spacing: { after: 80 },
      children: [new TextRun({ text: resume.fullName || 'Your Name', bold: true, size: 36 })],
    }),
  ];

  if (resume.title) children.push(body(resume.title, { bold: true }));
  const contacts = contactLine(resume);
  if (contacts) children.push(body(contacts));

  if (resume.summary?.trim()) {
    children.push(heading('Professional Summary'));
    children.push(body(resume.summary.trim()));
  }

  const skills = splitSkills(resume.skills);
  if (skills.length) {
    children.push(heading('Skills'));
    children.push(body(skills.join(', ')));
  }

  const experience = (resume.experience || []).filter((item) => item.role || item.company);
  if (experience.length) {
    children.push(heading('Experience'));
    experience.forEach((item) => {
      const dates = [item.start, item.current ? 'Present' : item.end].filter(Boolean).join(' - ');
      children.push(body([item.role || 'Role', dates].filter(Boolean).join(' | '), { bold: true }));
      const companyLine = [item.company, item.location].filter(Boolean).join(', ');
      if (companyLine) children.push(body(companyLine, { italics: true }));
      splitLines(item.bullets).forEach((line) => children.push(bullet(line)));
    });
  }

  const projects = (resume.projects || []).filter((item) => item.name);
  if (projects.length) {
    children.push(heading('Projects'));
    projects.forEach((item) => {
      children.push(body(item.name, { bold: true }));
      const meta = [item.tech, item.link].filter(Boolean).join(' | ');
      if (meta) children.push(body(meta, { italics: true }));
      splitLines(item.bullets).forEach((line) => children.push(bullet(line)));
    });
  }

  const education = (resume.education || []).filter((item) => item.school || item.degree);
  if (education.length) {
    children.push(heading('Education'));
    education.forEach((item) => {
      const degree = [item.degree, item.field].filter(Boolean).join(', ');
      const dates = [item.start, item.end].filter(Boolean).join(' - ');
      children.push(body([degree || item.school, dates].filter(Boolean).join(' | '), { bold: true }));
      if (item.school && degree) children.push(body(item.school, { italics: true }));
      if (item.details) children.push(body(item.details));
    });
  }

  const certifications = (resume.certifications || []).filter((item) => item.name);
  if (certifications.length) {
    children.push(heading('Certifications'));
    certifications.forEach((item) => {
      children.push(bullet([item.name, item.issuer, item.year].filter(Boolean).join(' | ')));
    });
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });
  const blob = await Packer.toBlob(doc);
  const safeName = (resume.fullName || 'LearnStackHub-Resume').replace(/[^\w]+/g, '-');
  saveBlob(blob, `${safeName}-Resume.docx`);
}
