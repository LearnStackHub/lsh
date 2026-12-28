/** Renders FAQ copy with simple paragraphs, bullets, and **bold**. */

function inlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function FaqAnswer({ text }) {
  const blocks = String(text || '').split('\n\n').filter((block) => block.trim());

  return (
    <div className="lsh-anniv2027__faq-answer">
      {blocks.map((block, index) => {
        const lines = block.split('\n').filter((line) => line.trim());
        const isList = lines.every((line) => /^[•-]\s/.test(line.trim()));

        if (isList) {
          return (
            <ul key={index}>
              {lines.map((line) => (
                <li key={line}>{inlineBold(line.replace(/^[•-]\s*/, ''))}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {inlineBold(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}