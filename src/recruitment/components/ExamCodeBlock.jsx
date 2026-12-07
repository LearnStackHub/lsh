import { useMemo } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import java from 'react-syntax-highlighter/dist/esm/languages/hljs/java';
import javascript from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript';
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python';
import css from 'react-syntax-highlighter/dist/esm/languages/hljs/css';
import xml from 'react-syntax-highlighter/dist/esm/languages/hljs/xml';
import { atomOneLight } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { detectCodeLanguage, formatCodeForDisplay } from '../formatExamQuestion';

SyntaxHighlighter.registerLanguage('java', java);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('xml', xml);

const CODE_LINE_HEIGHT = 1.65;

export default function ExamCodeBlock({ code }) {
  const formatted = useMemo(() => formatCodeForDisplay(code), [code]);
  const language = useMemo(() => detectCodeLanguage(formatted), [formatted]);
  const lineNumbers = useMemo(() => {
    const count = formatted.split('\n').length;
    return Array.from({ length: count }, (_, index) => index + 1);
  }, [formatted]);

  if (!formatted) {
    return null;
  }

  return (
    <div className="rex-code-panel" aria-label="Program code">
      <div className="rex-code-gutter" aria-hidden="true">
        {lineNumbers.map((num) => (
          <span key={num} className="rex-code-gutter-line">
            {num}
          </span>
        ))}
      </div>
      <div className="rex-code-source">
        <SyntaxHighlighter
          language={language}
          style={atomOneLight}
          customStyle={{
            margin: 0,
            padding: '1rem 1.15rem 1rem 0.5rem',
            background: 'transparent',
            fontSize: 'clamp(0.88rem, 1.9vw, 1rem)',
            lineHeight: CODE_LINE_HEIGHT,
          }}
          PreTag="div"
          CodeTag="code"
        >
          {formatted}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}