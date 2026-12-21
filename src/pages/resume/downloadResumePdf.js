import { jsPDF } from 'jspdf';
import { contactLine, splitLines, splitSkills } from './resumeDefaults';

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

function templateStyle(templateId) {
  if (templateId === 'modern' || templateId === 'banner') {
    return { font: 'helvetica', nameSize: 18, headingSize: 11, bodySize: 10, margin: 48, lineGap: 14, sectionGap: 12 };
  }
  if (templateId === 'compact') {
    return { font: 'helvetica', nameSize: 16, headingSize: 10, bodySize: 9, margin: 40, lineGap: 12, sectionGap: 8 };
  }
  if (templateId === 'executive' || templateId === 'sidebar') {
    return { font: 'helvetica', nameSize: 18, headingSize: 11, bodySize: 10, margin: 46, lineGap: 14, sectionGap: 12 };
  }
  return { font: 'times', nameSize: 18, headingSize: 12, bodySize: 11, margin: 54, lineGap: 15, sectionGap: 12 };
}

function addPhoto(doc, photo, x, y, size) {
  if (!photo) return;
  try {
    const format = photo.includes('image/png') ? 'PNG' : 'JPEG';
    doc.addImage(photo, format, x, y, size, size);
  } catch {
    // Skip photo if the browser draft image cannot be embedded.
  }
}

function paintSidebar(doc) {
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 176, PAGE_HEIGHT, 'F');
  doc.setTextColor(17, 24, 39);
}

function continuePage(doc, redrawSidebar = false) {
  const current = doc.internal.getCurrentPageInfo().pageNumber;
  if (current < doc.getNumberOfPages()) {
    doc.setPage(current + 1);
  } else {
    doc.addPage();
  }
  if (redrawSidebar) paintSidebar(doc);
}

function addWrappedText(doc, text, x, y, maxWidth, lineGap, pageBottom, redrawSidebar = false) {
  const lines = doc.splitTextToSize(text, maxWidth);
  let cursor = y;
  lines.forEach((line) => {
    if (cursor > pageBottom) {
      continuePage(doc, redrawSidebar);
      cursor = 54;
    }
    doc.text(line, x, cursor);
    cursor += lineGap;
  });
  return cursor;
}

function ensureSpace(doc, y, needed, margin, redrawSidebar = false) {
  if (y + needed > PAGE_HEIGHT - margin) {
    continuePage(doc, redrawSidebar);
    return margin + 8;
  }
  return y;
}

function writeSidebarLines(doc, lines, sideY, lineGap = 12) {
  let cursor = sideY;
  lines.forEach((line) => {
    if (cursor > PAGE_HEIGHT - 36) {
      continuePage(doc, true);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      cursor = 48;
    }
    doc.text(line, 16, cursor);
    cursor += lineGap;
  });
  return cursor;
}

function buildResumeDoc(resume) {
  const style = templateStyle(resume.templateId);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const isSidebar = resume.templateId === 'sidebar';
  const left = isSidebar ? 196 : style.margin;
  const maxWidth = PAGE_WIDTH - left - style.margin;
  const pageBottom = PAGE_HEIGHT - style.margin;
  let y = style.margin + 8;

  if (isSidebar) {
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 176, PAGE_HEIGHT, 'F');
    addPhoto(doc, resume.photo, 48, 36, 80);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    const nameLines = doc.splitTextToSize(resume.fullName || 'Your Name', 148);
    doc.text(nameLines, 16, 136);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    let sideY = 136 + nameLines.length * 14;
    if (resume.title) {
      const titleLines = doc.splitTextToSize(resume.title, 148);
      doc.text(titleLines, 16, sideY);
      sideY += titleLines.length * 12 + 10;
    } else {
      sideY += 10;
    }
    [resume.email, resume.phone, resume.location, resume.linkedin, resume.github, resume.portfolio]
      .map((line) => (line || '').trim())
      .filter(Boolean)
      .forEach((line) => {
        sideY = writeSidebarLines(doc, doc.splitTextToSize(line, 148), sideY);
        sideY += 4;
      });
    const sideSkills = splitSkills(resume.skills);
    if (sideSkills.length) {
      sideY += 8;
      if (sideY > PAGE_HEIGHT - 50) {
        continuePage(doc, true);
        doc.setTextColor(255, 255, 255);
        sideY = 48;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('SKILLS', 16, sideY);
      sideY += 14;
      doc.setFont('helvetica', 'normal');
      sideSkills.forEach((skill) => {
        sideY = writeSidebarLines(doc, doc.splitTextToSize(`• ${skill}`, 148), sideY);
      });
    }
    doc.setPage(1);
    doc.setTextColor(17, 24, 39);
    y = 48;
  } else {
    if (resume.templateId === 'banner') {
      doc.setFillColor(29, 78, 216);
      doc.rect(0, 0, PAGE_WIDTH, 118, 'F');
      doc.setTextColor(255, 255, 255);
      addPhoto(doc, resume.photo, PAGE_WIDTH - style.margin - 72, 24, 72);
      doc.setFont(style.font, 'bold');
      doc.setFontSize(style.nameSize);
      doc.text(resume.fullName || 'Your Name', left, 48);
      doc.setFont(style.font, 'normal');
      doc.setFontSize(style.bodySize + 1);
      if (resume.title) doc.text(resume.title, left, 68);
      const contacts = contactLine(resume);
      if (contacts) {
        doc.setFontSize(style.bodySize - 1);
        doc.text(doc.splitTextToSize(contacts, resume.photo ? maxWidth - 84 : maxWidth), left, 88);
      }
      doc.setTextColor(17, 24, 39);
      y = 142;
    } else {
      const photoSize = resume.photo ? 64 : 0;
      if (resume.photo) addPhoto(doc, resume.photo, PAGE_WIDTH - style.margin - photoSize, style.margin, photoSize);
      const textWidth = resume.photo ? maxWidth - photoSize - 12 : maxWidth;

      doc.setFont(style.font, 'bold');
      doc.setFontSize(style.nameSize);
      doc.text(resume.fullName || 'Your Name', left, y);
      y += style.lineGap + 4;

      if (resume.title) {
        doc.setFont(style.font, 'normal');
        doc.setFontSize(style.bodySize + 1);
        doc.text(resume.title, left, y);
        y += style.lineGap;
      }

      const contacts = contactLine(resume);
      if (contacts) {
        doc.setFont(style.font, 'normal');
        doc.setFontSize(style.bodySize - 1);
        y = addWrappedText(doc, contacts, left, y, textWidth, style.lineGap - 2, pageBottom);
      }

      y = Math.max(y, resume.photo ? style.margin + photoSize + 8 : y);
      y += 4;
      doc.setDrawColor(resume.templateId === 'executive' ? 180 : 30, resume.templateId === 'executive' ? 83 : 64, resume.templateId === 'executive' ? 9 : 175);
      doc.setLineWidth(resume.templateId === 'modern' || resume.templateId === 'executive' ? 1.4 : 0.6);
      doc.line(left, y, PAGE_WIDTH - style.margin, y);
      y += style.sectionGap + 6;
    }
  }

  const writeHeading = (label) => {
    y = ensureSpace(doc, y, 28, style.margin, isSidebar);
    doc.setFont(style.font, 'bold');
    doc.setFontSize(style.headingSize);
    doc.text(label.toUpperCase(), left, y);
    y += 4;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.4);
    doc.line(left, y, PAGE_WIDTH - style.margin, y);
    y += style.lineGap;
  };

  const writeBody = (text) => {
    doc.setFont(style.font, 'normal');
    doc.setFontSize(style.bodySize);
    y = addWrappedText(doc, text, left, y, maxWidth, style.lineGap, pageBottom, isSidebar);
  };

  if (resume.summary?.trim()) {
    writeHeading('Professional Summary');
    writeBody(resume.summary.trim());
    y += style.sectionGap;
  }

  const skills = splitSkills(resume.skills);
  if (!isSidebar && skills.length) {
    writeHeading('Skills');
    writeBody(skills.join(', '));
    y += style.sectionGap;
  }

  const experience = (resume.experience || []).filter((item) => item.role || item.company);
  if (experience.length) {
    writeHeading('Experience');
    experience.forEach((item) => {
      y = ensureSpace(doc, y, 36, style.margin, isSidebar);
      doc.setFont(style.font, 'bold');
      doc.setFontSize(style.bodySize);
      const dates = [item.start, item.current ? 'Present' : item.end].filter(Boolean).join(' - ');
      doc.text(item.role || 'Role', left, y);
      if (dates) {
        doc.setFont(style.font, 'normal');
        doc.text(dates, PAGE_WIDTH - style.margin, y, { align: 'right' });
      }
      y += style.lineGap;
      const companyLine = [item.company, item.location].filter(Boolean).join(', ');
      if (companyLine) {
        doc.setFont(style.font, 'italic');
        doc.text(companyLine, left, y);
        y += style.lineGap;
      }
      splitLines(item.bullets).forEach((bullet) => {
        doc.setFont(style.font, 'normal');
        y = addWrappedText(doc, `- ${bullet}`, left, y, maxWidth, style.lineGap, pageBottom, isSidebar);
      });
      y += 6;
    });
    y += style.sectionGap - 4;
  }

  const projects = (resume.projects || []).filter((item) => item.name);
  if (projects.length) {
    writeHeading('Projects');
    projects.forEach((item) => {
      y = ensureSpace(doc, y, 32, style.margin, isSidebar);
      doc.setFont(style.font, 'bold');
      doc.setFontSize(style.bodySize);
      doc.text(item.name, left, y);
      y += style.lineGap;
      const meta = [item.tech, item.link].filter(Boolean).join(' | ');
      if (meta) {
        doc.setFont(style.font, 'italic');
        y = addWrappedText(doc, meta, left, y, maxWidth, style.lineGap, pageBottom, isSidebar);
      }
      splitLines(item.bullets).forEach((bullet) => {
        doc.setFont(style.font, 'normal');
        y = addWrappedText(doc, `- ${bullet}`, left, y, maxWidth, style.lineGap, pageBottom, isSidebar);
      });
      y += 6;
    });
    y += style.sectionGap - 4;
  }

  const education = (resume.education || []).filter((item) => item.school || item.degree);
  if (education.length) {
    writeHeading('Education');
    education.forEach((item) => {
      y = ensureSpace(doc, y, 32, style.margin, isSidebar);
      const degree = [item.degree, item.field].filter(Boolean).join(', ');
      const dates = [item.start, item.end].filter(Boolean).join(' - ');
      doc.setFont(style.font, 'bold');
      doc.setFontSize(style.bodySize);
      doc.text(degree || item.school, left, y);
      if (dates) {
        doc.setFont(style.font, 'normal');
        doc.text(dates, PAGE_WIDTH - style.margin, y, { align: 'right' });
      }
      y += style.lineGap;
      if (item.school && degree) {
        doc.setFont(style.font, 'italic');
        doc.text(item.school, left, y);
        y += style.lineGap;
      }
      if (item.details) {
        doc.setFont(style.font, 'normal');
        writeBody(item.details);
      }
      y += 4;
    });
    y += style.sectionGap - 4;
  }

  const certifications = (resume.certifications || []).filter((item) => item.name);
  if (certifications.length) {
    writeHeading('Certifications');
    certifications.forEach((item) => {
      const line = [item.name, item.issuer, item.year].filter(Boolean).join(' | ');
      writeBody(line);
    });
  }

  return doc;
}

export function countResumePages(resume) {
  return buildResumeDoc(resume).getNumberOfPages();
}

async function capturePreviewSheet() {
  const sheet = document.getElementById('resume-preview');
  if (!sheet) {
    throw new Error('Preview is not ready');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const host = document.createElement('div');
  host.className = 'resume-export-host';
  const clone = sheet.cloneNode(true);
  clone.removeAttribute('id');
  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    const html2canvas = (await import('html2canvas')).default;
    return await html2canvas(clone, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 794,
    });
  } finally {
    host.remove();
  }
}

function addCanvasPages(doc, canvas) {
  const pageWidth = PAGE_WIDTH;
  const pageHeight = PAGE_HEIGHT;
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  const image = canvas.toDataURL('image/jpeg', 0.95);
  let heightLeft = imgHeight;
  let offset = 0;

  doc.addImage(image, 'JPEG', 0, offset, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 1) {
    offset = heightLeft - imgHeight;
    doc.addPage();
    doc.addImage(image, 'JPEG', 0, offset, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }
}

export async function downloadResumePdf(resume) {
  const canvas = await capturePreviewSheet();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  addCanvasPages(doc, canvas);
  const pages = doc.getNumberOfPages();
  const safeName = (resume.fullName || 'LearnStackHub-Resume').replace(/[^\w]+/g, '-');
  doc.save(`${safeName}-Resume.pdf`);
  return pages;
}
