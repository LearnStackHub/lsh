import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileUp, RotateCcw } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { countResumePages } from './resume/downloadResumePdf';
import { extractResumeTextFromFile } from './resume/extractResumeText';
import {
  CHECK_TEXT_KEY,
  loadBuilderDraft,
  loadBuilderDraftText,
  loadStored,
} from './resume/resumeCheckStorage';
import {
  buildAtsChecklist,
  buildResumeTextChecklist,
  checklistScore,
} from './resume/resumeInsights';
import './resume/resume.css';

function ResumeAtsCheck() {
  const [resumeText, setResumeText] = useState(() => loadStored(CHECK_TEXT_KEY));
  const [fromBuilder, setFromBuilder] = useState(false);
  const [status, setStatus] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    localStorage.setItem(CHECK_TEXT_KEY, resumeText);
  }, [resumeText]);

  const checklist = useMemo(() => {
    if (fromBuilder) {
      const draft = loadBuilderDraft();
      if (draft) {
        let pageCount = 1;
        try {
          pageCount = countResumePages(draft);
        } catch {
          pageCount = 1;
        }
        return buildAtsChecklist(draft, pageCount);
      }
    }
    return buildResumeTextChecklist(resumeText);
  }, [fromBuilder, resumeText]);

  const atsScore = useMemo(() => checklistScore(checklist), [checklist]);

  return (
    <div className="resume-page">
      <SEOHead
        title="ATS Resume Check | LearnStackHub"
        description="Paste or upload your resume and check ATS basics such as contact details, skills, experience, and education. Free LearnStackHub tool."
        keywords="ATS resume check, ATS checklist, free resume checker, LearnStackHub"
      />

      <header className="resume-hero">
        <h1>ATS resume check</h1>
        <p>Paste a resume or upload PDF, DOCX, or TXT to see the ATS checklist and score.</p>
      </header>

      <ol className="resume-mobile-steps resume-mobile-steps--2">
        <li>Add your resume</li>
        <li>See the checklist</li>
      </ol>

      <div className="resume-toolbar-actions resume-check-actions">
        <button
          type="button"
          className="resume-btn resume-btn--ghost"
          onClick={() => {
            const draftText = loadBuilderDraftText();
            if (!draftText.trim()) {
              setStatus('No resume builder draft found in this browser.');
              return;
            }
            setResumeText(draftText);
            setFromBuilder(true);
            setStatus('Loaded the resume draft from the builder.');
          }}
        >
          Use builder draft
        </button>
        <button type="button" className="resume-btn resume-btn--ghost" onClick={() => fileInputRef.current?.click()}>
          <FileUp size={16} aria-hidden />
          Upload resume
        </button>
        <input
          ref={fileInputRef}
          className="resume-photo-input"
          type="file"
          accept=".pdf,.docx,.txt,.md,.rtf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            try {
              const text = await extractResumeTextFromFile(file);
              if (!text) {
                setStatus('Could not read text from that file. Paste the resume instead.');
                return;
              }
              setResumeText(text);
              setFromBuilder(false);
              setStatus(`Loaded text from ${file.name}.`);
            } catch (error) {
              setStatus(error.message || 'Could not read that file.');
            }
          }}
        />
        <button
          type="button"
          className="resume-btn resume-btn--ghost"
          onClick={() => {
            setResumeText('');
            setFromBuilder(false);
            localStorage.removeItem(CHECK_TEXT_KEY);
            setStatus('Check cleared.');
          }}
        >
          <RotateCcw size={16} aria-hidden />
          Clear
        </button>
        <Link to="/resume" className="resume-btn resume-btn--primary">
          Open resume builder
        </Link>
      </div>
      {status ? <p className="resume-status" role="status">{status}</p> : null}

      <section className="resume-check-card">
        <h2>Your resume</h2>
        <label className="resume-field">
          <span>Paste resume text</span>
          <textarea
            rows={10}
            value={resumeText}
            onChange={(event) => {
              setResumeText(event.target.value);
              setFromBuilder(false);
            }}
            placeholder="Paste your resume here, upload a file, or load the builder draft."
          />
        </label>
      </section>

      {resumeText.trim() ? (
        <section className="resume-check-card resume-check-results">
          <div className="resume-section-head">
            <h2>ATS checklist</h2>
            <span className="resume-ats-score">{atsScore}%</span>
          </div>
          <ul className="resume-checklist">
            {checklist.map((item) => (
              <li key={item.id} className={`resume-checklist-item resume-checklist-item--${item.status}`}>
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="resume-empty resume-check-hint">Add resume text to see the ATS checklist.</p>
      )}
    </div>
  );
}

export default ResumeAtsCheck;
