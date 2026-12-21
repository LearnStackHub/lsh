import { contactLine, splitLines, splitSkills } from './resumeDefaults';

function Section({ title, children }) {
  return (
    <section className="resume-preview-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Photo({ src, className }) {
  if (!src) return null;
  return <img src={src} alt="" className={className} />;
}

function ContactStack({ resume }) {
  const items = [
    ['Email', resume.email],
    ['Phone', resume.phone],
    ['Location', resume.location],
    ['LinkedIn', resume.linkedin],
    ['GitHub', resume.github],
    ['Portfolio', resume.portfolio],
  ].filter(([, value]) => value?.trim());

  if (!items.length) return null;

  return (
    <ul className="resume-contact-stack">
      {items.map(([label, value]) => (
        <li key={label}>
          <span>{label}</span>
          {value}
        </li>
      ))}
    </ul>
  );
}

function MainSections({ resume, skillsInMain = true }) {
  const skills = splitSkills(resume.skills);
  const experience = (resume.experience || []).filter((item) => item.role || item.company);
  const projects = (resume.projects || []).filter((item) => item.name);
  const education = (resume.education || []).filter((item) => item.school || item.degree);
  const certifications = (resume.certifications || []).filter((item) => item.name);

  return (
    <>
      {resume.summary?.trim() ? (
        <Section title="Professional Summary">
          <p>{resume.summary.trim()}</p>
        </Section>
      ) : null}

      {skillsInMain && skills.length ? (
        <Section title="Skills">
          <p>{skills.join(', ')}</p>
        </Section>
      ) : null}

      {experience.length ? (
        <Section title="Experience">
          {experience.map((item) => (
            <div key={item.id} className="resume-sheet-block">
              <div className="resume-sheet-row">
                <strong>{item.role || 'Role'}</strong>
                <span>{[item.start, item.current ? 'Present' : item.end].filter(Boolean).join(' - ')}</span>
              </div>
              <p className="resume-sheet-sub">{[item.company, item.location].filter(Boolean).join(', ')}</p>
              <ul>
                {splitLines(item.bullets).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      ) : null}

      {projects.length ? (
        <Section title="Projects">
          {projects.map((item) => (
            <div key={item.id} className="resume-sheet-block">
              <strong>{item.name}</strong>
              <p className="resume-sheet-sub">{[item.tech, item.link].filter(Boolean).join(' | ')}</p>
              <ul>
                {splitLines(item.bullets).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      ) : null}

      {education.length ? (
        <Section title="Education">
          {education.map((item) => (
            <div key={item.id} className="resume-sheet-block">
              <div className="resume-sheet-row">
                <strong>{[item.degree, item.field].filter(Boolean).join(', ') || item.school}</strong>
                <span>{[item.start, item.end].filter(Boolean).join(' - ')}</span>
              </div>
              {item.school ? <p className="resume-sheet-sub">{item.school}</p> : null}
              {item.details ? <p>{item.details}</p> : null}
            </div>
          ))}
        </Section>
      ) : null}

      {certifications.length ? (
        <Section title="Certifications">
          <ul>
            {certifications.map((item) => (
              <li key={item.id}>{[item.name, item.issuer, item.year].filter(Boolean).join(' | ')}</li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}

function ResumePreview({ resume }) {
  const templateId = resume.templateId || 'classic';
  const skills = splitSkills(resume.skills);
  const contacts = contactLine(resume);
  const showPhoto = Boolean(resume.photo);

  if (templateId === 'sidebar') {
    return (
      <article className="resume-sheet resume-sheet--sidebar" id="resume-preview">
        <aside className="resume-sidebar">
          {showPhoto ? <Photo src={resume.photo} className="resume-photo resume-photo--round" /> : <div className="resume-photo-fallback">{(resume.fullName || 'Y').slice(0, 1)}</div>}
          <h1>{resume.fullName || 'Your Name'}</h1>
          {resume.title ? <p className="resume-sheet-title">{resume.title}</p> : null}
          <ContactStack resume={resume} />
          {skills.length ? (
            <div className="resume-sidebar-skills">
              <h2>Skills</h2>
              <ul>
                {skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
        <div className="resume-sidebar-main">
          <MainSections resume={resume} skillsInMain={false} />
        </div>
      </article>
    );
  }

  return (
    <article className={`resume-sheet resume-sheet--${templateId}`} id="resume-preview">
      <header className="resume-sheet-header">
        <div className="resume-sheet-identity">
          {showPhoto ? <Photo src={resume.photo} className={`resume-photo ${templateId === 'banner' ? 'resume-photo--round' : 'resume-photo--square'}`} /> : null}
          <div>
            <h1>{resume.fullName || 'Your Name'}</h1>
            {resume.title ? <p className="resume-sheet-title">{resume.title}</p> : null}
            {contacts ? <p className="resume-sheet-contact">{contacts}</p> : null}
          </div>
        </div>
      </header>
      <MainSections resume={resume} />
    </article>
  );
}

export default ResumePreview;
