import ExamCodeBlock from './ExamCodeBlock';
import { buildExamQuestionDisplay, parseExamQuestion } from '../formatExamQuestion';

export default function ExamQuestionBody({ text }) {
  const parsed = parseExamQuestion(text);
  const display = buildExamQuestionDisplay(parsed);
  const showTheoryAside =
    display.theory && display.theory !== display.lead && display.theory !== display.follow;

  return (
    <div className="rex-question-body">
      {showTheoryAside ? (
        <section className="rex-q-section rex-q-section--theory" aria-label="Theory">
          <p className="rex-q-section-title">Theory</p>
          <p className="rex-q-section-text">{display.theory}</p>
        </section>
      ) : null}

      {display.lead ? <p className="rex-q-stem">{display.lead}</p> : null}

      {display.code ? <ExamCodeBlock code={display.code} /> : null}

      {display.follow ? <p className="rex-q-stem rex-q-stem--follow">{display.follow}</p> : null}
    </div>
  );
}