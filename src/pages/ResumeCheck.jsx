import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileUp, RotateCcw } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { extractResumeTextFromFile } from './resume/extractResumeText';
import {
  CHECK_JD_KEY,
  CHECK_TEXT_KEY,
  loadBuilderDraftText,
  loadStored,
} from './resume/resumeCheckStorage';
import { matchResumeText } from './resume/resumeInsights';
import './resume/resume.css';

function ResumeCheck() {
  const [resumeText, setResumeText] = useState(() => loadStored(CHECK_TEXT_KEY));
  const [jobDescription, setJobDescription] = useState(() => loadStored(CHECK_JD_KEY));
  const [status, setStatus] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    localStorage.setItem(CHECK_TEXT_KEY, resumeText);
  }, [resumeText]);

  useEffect(() => {
    localStorage.setItem(CHECK_JD_KEY, jobDescription);
  }, [jobDescription]);

  const canCheck = Boolean(resumeText.trim() && jobDescription.trim());
  const jdMatch = useMemo(
    () => (canCheck ? matchResumeText(resumeText, jobDescription) : { score: 0, matched: [], missing: [], keywords: [] }),
    [canCheck, resumeText, jobDescription],
  );

  return (
    <div className="resume-page">
      <SEOHead
        title="Check Resume Against Job Description | LearnStackHub"
        description="Paste or upload your resume, add a job description, and check keyword match. Free LearnStackHub tool. Nothing is stored on our servers."
        keywords="resume JD checker, job description match, free resume checker, LearnStackHub"
      />

      <header className="resume-hero">
        <h1>Check your resume with your JD</h1>
        <p>Paste a resume or upload PDF, DOCX, or TXT, then paste the job description.</p>
      </header>

      <ol className="resume-mobile-steps">
        <li>Add your resume</li>
        <li>Paste the JD</li>
        <li>See the match</li>
      </ol>

      <div className="resume-toolbar-actions resume-check-actions">
        <button
          type="button"
          className="resume-btn resume-btn--ghost"
          onClick={() => {
            const draft = loadBuilderDraftText();
            if (!draft.trim()) {
              setStatus('No resume builder draft found in this browser.');
              return;
            }
            setResumeText(draft);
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
            setJobDescription('');
            localStorage.removeItem(CHECK_TEXT_KEY);
            localStorage.removeItem(CHECK_JD_KEY);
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

      <div className="resume-check-layout">
        <section className="resume-check-card">
          <h2>Your resume</h2>
          <label className="resume-field">
            <span>Paste resume text</span>
            <textarea
              rows={10}
              value={resumeText}
              onChange={(event) => setResumeText(event.target.value)}
              placeholder="Paste your resume here, upload a file, or load the builder draft."
            />
          </label>
        </section>

        <section className="resume-check-card">
          <h2>Job description</h2>
          <label className="resume-field">
            <span>Paste the JD</span>
            <textarea
              rows={10}
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste the job description here to check matched and missing keywords."
            />
          </label>
        </section>
      </div>

      {canCheck ? (
        <section className="resume-check-card resume-check-results">
          <div className="resume-section-head">
            <h2>JD match</h2>
            <span className="resume-ats-score">{jdMatch.score}%</span>
          </div>
          {jdMatch.matched.length ? (
            <div>
              <strong>Matched</strong>
              <div className="resume-chip-row">
                {jdMatch.matched.map((keyword) => (
                  <span key={keyword} className="resume-chip resume-chip--pass">{keyword}</span>
                ))}
              </div>
            </div>
          ) : null}
          {jdMatch.missing.length ? (
            <div>
              <strong>Missing</strong>
              <div className="resume-chip-row">
                {jdMatch.missing.map((keyword) => (
                  <span key={keyword} className="resume-chip resume-chip--miss">{keyword}</span>
                ))}
              </div>
            </div>
          ) : (
            <p className="resume-empty">All extracted keywords are already on the resume.</p>
          )}
        </section>
      ) : (
        <p className="resume-empty resume-check-hint">Add both resume text and a job description to see the match.</p>
      )}
    </div>
  );
}

export default ResumeCheck;
