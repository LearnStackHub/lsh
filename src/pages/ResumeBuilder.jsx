import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, ClipboardList, Download, ImagePlus, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import ResumePreview from './resume/ResumePreview';
import { downloadResumeDocx } from './resume/downloadResumeDocx';
import { countResumePages, downloadResumePdf } from './resume/downloadResumePdf';
import {
  RESUME_STORAGE_KEY,
  RESUME_TEMPLATES,
  SAMPLE_RESUME,
  createEmptyResume,
  emptyCertification,
  emptyEducation,
  emptyExperience,
  emptyProject,
} from './resume/resumeDefaults';
import './resume/resume.css';

function withItemId(item, factory) {
  return { ...factory(), ...item, id: item?.id || crypto.randomUUID() };
}

function normalizeList(value, factory, fallback = [factory()]) {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => withItemId(item, factory));
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return createEmptyResume();
    const parsed = JSON.parse(raw);
    const base = createEmptyResume();
    return {
      ...base,
      ...parsed,
      photo: typeof parsed.photo === 'string' ? parsed.photo : '',
      experience: normalizeList(parsed.experience, emptyExperience),
      education: normalizeList(parsed.education, emptyEducation),
      projects: normalizeList(parsed.projects, emptyProject),
      certifications: normalizeList(parsed.certifications, emptyCertification, []),
    };
  } catch {
    return createEmptyResume();
  }
}

function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read photo'));
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxSize = 360;
        const scale = Math.min(maxSize / image.width, maxSize / image.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      image.onerror = () => reject(new Error('Could not load photo'));
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function Field({ label, children }) {
  return (
    <label className="resume-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ResumeBuilder() {
  const [resume, setResume] = useState(loadDraft);
  const [status, setStatus] = useState('');
  const [pageCount, setPageCount] = useState(1);
  const [mobilePane, setMobilePane] = useState('edit');
  const photoInputRef = useRef(null);

  const showMobilePane = (pane) => {
    setMobilePane(pane);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(resume));
    } catch {
      setStatus('Draft is too large to keep in this browser. Try a smaller photo.');
    }
  }, [resume]);

  useEffect(() => {
    try {
      setPageCount(countResumePages(resume));
    } catch {
      setPageCount(1);
    }
  }, [resume]);

  const update = (patch) => setResume((current) => ({ ...current, ...patch }));

  const updateListItem = (key, id, patch) => {
    setResume((current) => ({
      ...current,
      [key]: current[key].map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addListItem = (key, factory) => {
    setResume((current) => {
      const list = Array.isArray(current[key]) ? current[key] : [];
      return { ...current, [key]: [...list, factory()] };
    });
  };

  const removeListItem = (key, id) => {
    setResume((current) => ({
      ...current,
      [key]: (Array.isArray(current[key]) ? current[key] : []).filter((item) => item.id !== id),
    }));
  };

  const canDownload = useMemo(() => Boolean(resume.fullName.trim() && resume.email.trim()), [resume]);

  const handleDownload = async () => {
    if (!canDownload) {
      setStatus('Add your full name and email before downloading.');
      return;
    }
    setStatus('Preparing PDF from the live preview...');
    try {
      const pages = await downloadResumePdf(resume);
      setStatus(`PDF downloaded (${pages} ${pages === 1 ? 'page' : 'pages'}). The file matches the live preview.`);
    } catch {
      setStatus('Could not create the PDF. Try again.');
    }
  };

  const handleDocxDownload = async () => {
    if (!canDownload) {
      setStatus('Add your full name and email before downloading.');
      return;
    }
    try {
      await downloadResumeDocx(resume);
      setStatus('DOCX downloaded. Word uses a clean single-column layout for ATS uploads.');
    } catch {
      setStatus('Could not create the Word file. Try the PDF download.');
    }
  };

  return (
    <div className={`resume-page resume-page--${mobilePane}`}>
      <SEOHead
        title="Free ATS Resume Builder | LearnStackHub"
        description="Build an ATS-friendly resume, check ATS readiness, and download PDF or Word. Free LearnStackHub resume builder — no account storage."
        keywords="ATS resume builder, free resume builder, Word resume download, Java developer resume, LearnStackHub resume"
      />

      <header className="resume-hero">
        <h1>ATS Resume Builder</h1>
        <p>
          Choose from six templates, add an optional photo, and download PDF or Word.
          Classic, Modern, and Compact stay ATS-friendly.
        </p>
      </header>

      <ol className="resume-mobile-steps">
        <li>Pick a template</li>
        <li>Fill details</li>
        <li>Preview and download</li>
      </ol>

      <div className="resume-mobile-tabs" role="tablist" aria-label="Resume builder views">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'edit'}
          className={`resume-mobile-tab${mobilePane === 'edit' ? ' is-active' : ''}`}
          onClick={() => showMobilePane('edit')}
        >
          1. Edit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'preview'}
          className={`resume-mobile-tab${mobilePane === 'preview' ? ' is-active' : ''}`}
          onClick={() => showMobilePane('preview')}
        >
          2. Preview
        </button>
      </div>

      <div className="resume-toolbar">
        <p className="resume-mobile-hint">Swipe to see all 6 templates</p>
        <div className="resume-template-row" role="tablist" aria-label="Resume templates">
          {RESUME_TEMPLATES.map((template) => (
            <button
              key={template.id}
              type="button"
              role="tab"
              aria-selected={resume.templateId === template.id}
              className={`resume-template-btn${resume.templateId === template.id ? ' is-active' : ''}`}
              onClick={() => update({ templateId: template.id })}
            >
              <strong>
                <span className="resume-template-name-full">{template.name}</span>
                <span className="resume-template-name-short">{template.shortName}</span>
              </strong>
              <span>{template.detail}</span>
            </button>
          ))}
        </div>
        <div className="resume-toolbar-actions">
          <button type="button" className="resume-btn resume-btn--ghost" onClick={() => setResume({ ...SAMPLE_RESUME })}>
            <Sparkles size={16} aria-hidden />
            Load sample
          </button>
          <button
            type="button"
            className="resume-btn resume-btn--ghost"
            onClick={() => {
              localStorage.removeItem(RESUME_STORAGE_KEY);
              setResume(createEmptyResume());
              setStatus('Draft cleared.');
            }}
          >
            <RotateCcw size={16} aria-hidden />
            Clear
          </button>
          <Link to="/resume-check" className="resume-btn resume-btn--ghost">
            <ClipboardCheck size={16} aria-hidden />
            Check with JD
          </Link>
          <Link to="/ats-check" className="resume-btn resume-btn--ghost">
            <ClipboardList size={16} aria-hidden />
            ATS check
          </Link>
        </div>
        {status ? <p className="resume-status" role="status">{status}</p> : null}
      </div>

      <div className={`resume-layout resume-layout--${mobilePane}`}>
        <form className="resume-form" onSubmit={(event) => event.preventDefault()}>
          <section>
            <h2>Photo</h2>
            <div className="resume-photo-upload">
              {resume.photo ? <img src={resume.photo} alt="Resume portrait preview" /> : <div className="resume-photo-placeholder">Photo</div>}
              <div>
                <button
                  type="button"
                  className="resume-btn resume-btn--ghost"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <ImagePlus size={16} aria-hidden />
                  Upload photo
                </button>
                <input
                  ref={photoInputRef}
                  className="resume-photo-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    try {
                      const photo = await compressPhoto(file);
                      update({ photo });
                      setStatus('Photo added. Sidebar, Banner, and Executive templates show it best.');
                    } catch {
                      setStatus('Could not use that photo. Try a JPG or PNG.');
                    }
                  }}
                />
                {resume.photo ? (
                  <button type="button" className="resume-btn resume-btn--ghost" onClick={() => update({ photo: '' })}>
                    Remove photo
                  </button>
                ) : null}
                <p>Optional. Use a clear headshot. Some company ATS tools parse resumes more reliably without a photo.</p>
              </div>
            </div>
          </section>

          <section>
            <h2>Contact</h2>
            <div className="resume-grid">
              <Field label="Full name">
                <input value={resume.fullName} onChange={(e) => update({ fullName: e.target.value })} />
              </Field>
              <Field label="Job title">
                <input value={resume.title} onChange={(e) => update({ title: e.target.value })} placeholder="Java Backend Developer" />
              </Field>
              <Field label="Email">
                <input type="email" value={resume.email} onChange={(e) => update({ email: e.target.value })} />
              </Field>
              <Field label="Phone">
                <input value={resume.phone} onChange={(e) => update({ phone: e.target.value })} />
              </Field>
              <Field label="Location">
                <input value={resume.location} onChange={(e) => update({ location: e.target.value })} />
              </Field>
              <Field label="LinkedIn">
                <input value={resume.linkedin} onChange={(e) => update({ linkedin: e.target.value })} />
              </Field>
              <Field label="GitHub">
                <input value={resume.github} onChange={(e) => update({ github: e.target.value })} />
              </Field>
              <Field label="Portfolio">
                <input value={resume.portfolio} onChange={(e) => update({ portfolio: e.target.value })} />
              </Field>
            </div>
          </section>

          <section>
            <h2>Professional summary</h2>
            <Field label="Summary">
              <textarea rows={4} value={resume.summary} onChange={(e) => update({ summary: e.target.value })} />
            </Field>
          </section>

          <section>
            <h2>Skills</h2>
            <Field label="Comma-separated skills">
              <textarea rows={3} value={resume.skills} onChange={(e) => update({ skills: e.target.value })} placeholder="Java, Spring Boot, MySQL, Git" />
            </Field>
          </section>

          <section>
            <div className="resume-section-head">
              <h2>Experience</h2>
              <button type="button" className="resume-btn resume-btn--ghost" onClick={() => addListItem('experience', emptyExperience)}>
                <Plus size={16} aria-hidden /> Add
              </button>
            </div>
            {resume.experience.length === 0 ? <p className="resume-empty">No experience added. Click Add to include a role.</p> : null}
            {resume.experience.map((item) => (
              <div key={item.id} className="resume-card">
                <div className="resume-grid">
                  <Field label="Role">
                    <input value={item.role} onChange={(e) => updateListItem('experience', item.id, { role: e.target.value })} />
                  </Field>
                  <Field label="Company">
                    <input value={item.company} onChange={(e) => updateListItem('experience', item.id, { company: e.target.value })} />
                  </Field>
                  <Field label="Location">
                    <input value={item.location} onChange={(e) => updateListItem('experience', item.id, { location: e.target.value })} />
                  </Field>
                  <Field label="Start">
                    <input value={item.start} onChange={(e) => updateListItem('experience', item.id, { start: e.target.value })} placeholder="Jan 2025" />
                  </Field>
                  <Field label="End">
                    <input
                      value={item.end}
                      disabled={item.current}
                      onChange={(e) => updateListItem('experience', item.id, { end: e.target.value })}
                      placeholder="Dec 2025"
                    />
                  </Field>
                  <label className="resume-check">
                    <input
                      type="checkbox"
                      checked={item.current}
                      onChange={(e) => updateListItem('experience', item.id, { current: e.target.checked, end: e.target.checked ? '' : item.end })}
                    />
                    Currently working here
                  </label>
                </div>
                <Field label="Achievements (one per line)">
                  <textarea rows={4} value={item.bullets} onChange={(e) => updateListItem('experience', item.id, { bullets: e.target.value })} />
                </Field>
                <button type="button" className="resume-remove" onClick={() => removeListItem('experience', item.id)}>
                  <Trash2 size={14} aria-hidden /> Remove
                </button>
              </div>
            ))}
          </section>

          <section>
            <div className="resume-section-head">
              <h2>Projects</h2>
              <button type="button" className="resume-btn resume-btn--ghost" onClick={() => addListItem('projects', emptyProject)}>
                <Plus size={16} aria-hidden /> Add
              </button>
            </div>
            {resume.projects.length === 0 ? <p className="resume-empty">No projects added. Click Add to include a project.</p> : null}
            {resume.projects.map((item) => (
              <div key={item.id} className="resume-card">
                <div className="resume-grid">
                  <Field label="Project name">
                    <input value={item.name} onChange={(e) => updateListItem('projects', item.id, { name: e.target.value })} />
                  </Field>
                  <Field label="Tech stack">
                    <input value={item.tech} onChange={(e) => updateListItem('projects', item.id, { tech: e.target.value })} />
                  </Field>
                  <Field label="Link">
                    <input value={item.link} onChange={(e) => updateListItem('projects', item.id, { link: e.target.value })} />
                  </Field>
                </div>
                <Field label="Highlights (one per line)">
                  <textarea rows={3} value={item.bullets} onChange={(e) => updateListItem('projects', item.id, { bullets: e.target.value })} />
                </Field>
                <button type="button" className="resume-remove" onClick={() => removeListItem('projects', item.id)}>
                  <Trash2 size={14} aria-hidden /> Remove
                </button>
              </div>
            ))}
          </section>

          <section>
            <div className="resume-section-head">
              <h2>Education</h2>
              <button type="button" className="resume-btn resume-btn--ghost" onClick={() => addListItem('education', emptyEducation)}>
                <Plus size={16} aria-hidden /> Add
              </button>
            </div>
            {resume.education.length === 0 ? <p className="resume-empty">No education added. Click Add to include a school.</p> : null}
            {resume.education.map((item) => (
              <div key={item.id} className="resume-card">
                <div className="resume-grid">
                  <Field label="School">
                    <input value={item.school} onChange={(e) => updateListItem('education', item.id, { school: e.target.value })} />
                  </Field>
                  <Field label="Degree">
                    <input value={item.degree} onChange={(e) => updateListItem('education', item.id, { degree: e.target.value })} />
                  </Field>
                  <Field label="Field">
                    <input value={item.field} onChange={(e) => updateListItem('education', item.id, { field: e.target.value })} />
                  </Field>
                  <Field label="Start">
                    <input value={item.start} onChange={(e) => updateListItem('education', item.id, { start: e.target.value })} />
                  </Field>
                  <Field label="End">
                    <input value={item.end} onChange={(e) => updateListItem('education', item.id, { end: e.target.value })} />
                  </Field>
                  <Field label="Details">
                    <input value={item.details} onChange={(e) => updateListItem('education', item.id, { details: e.target.value })} placeholder="CGPA 8.2" />
                  </Field>
                </div>
                <button type="button" className="resume-remove" onClick={() => removeListItem('education', item.id)}>
                  <Trash2 size={14} aria-hidden /> Remove
                </button>
              </div>
            ))}
          </section>

          <section>
            <div className="resume-section-head">
              <h2>Certifications</h2>
              <button type="button" className="resume-btn resume-btn--ghost" onClick={() => addListItem('certifications', emptyCertification)}>
                <Plus size={16} aria-hidden /> Add
              </button>
            </div>
            <p className="resume-empty">Optional. Leave this empty if you do not have certifications. Empty sections are left out of the resume.</p>
            {resume.certifications.length === 0 ? <p className="resume-empty">No certifications added.</p> : null}
            {resume.certifications.map((item) => (
              <div key={item.id} className="resume-card">
                <div className="resume-grid">
                  <Field label="Certificate">
                    <input value={item.name} onChange={(e) => updateListItem('certifications', item.id, { name: e.target.value })} />
                  </Field>
                  <Field label="Issuer">
                    <input value={item.issuer} onChange={(e) => updateListItem('certifications', item.id, { issuer: e.target.value })} />
                  </Field>
                  <Field label="Year">
                    <input value={item.year} onChange={(e) => updateListItem('certifications', item.id, { year: e.target.value })} />
                  </Field>
                </div>
                <button type="button" className="resume-remove" onClick={() => removeListItem('certifications', item.id)}>
                  <Trash2 size={14} aria-hidden /> Remove
                </button>
              </div>
            ))}
          </section>
        </form>

        <aside className="resume-preview-pane">
          <div className="resume-preview-head">
            <div>
              <h2>Live preview</h2>
              <p className="resume-page-count">{pageCount} {pageCount === 1 ? 'page' : 'pages'} · A4 PDF</p>
            </div>
            <div className="resume-toolbar-actions">
              <button type="button" className="resume-btn resume-btn--primary" onClick={handleDownload}>
                <Download size={16} aria-hidden />
                Download PDF
              </button>
              <button type="button" className="resume-btn resume-btn--ghost" onClick={handleDocxDownload}>
                <Download size={16} aria-hidden />
                DOCX
              </button>
            </div>
          </div>
          <ResumePreview resume={resume} />
        </aside>
      </div>

      <div className="resume-mobile-bar">
        <button
          type="button"
          className="resume-btn resume-btn--ghost"
          onClick={() => showMobilePane(mobilePane === 'edit' ? 'preview' : 'edit')}
        >
          {mobilePane === 'edit' ? 'Preview' : 'Edit'}
        </button>
        <button type="button" className="resume-btn resume-btn--primary" onClick={handleDownload}>
          <Download size={16} aria-hidden />
          PDF
        </button>
        <button type="button" className="resume-btn resume-btn--ghost" onClick={handleDocxDownload}>
          <Download size={16} aria-hidden />
          DOCX
        </button>
      </div>
    </div>
  );
}

export default ResumeBuilder;
