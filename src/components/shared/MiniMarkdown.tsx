/**
 * Renders the small Markdown subset the advisor is asked to use (paragraphs,
 * lists, bold) as React elements, so model output is never injected as HTML.
 */
import { Fragment, type ReactNode } from 'react';

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

const BULLET = /^\s*(?:[-*•]|\d+\.)\s+/;

export default function MiniMarkdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let ordered = false;

  const flush = () => {
    if (!list.length) return;
    const List = ordered ? 'ol' : 'ul';
    blocks.push(
      <List key={blocks.length}>
        {list.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </List>
    );
    list = [];
  };

  for (const line of text.split('\n')) {
    if (BULLET.test(line)) {
      const isOrdered = /^\s*\d+\./.test(line);
      if (list.length && isOrdered !== ordered) flush();
      ordered = isOrdered;
      list.push(line.replace(BULLET, ''));
      continue;
    }
    flush();
    const content = line.replace(/^#{1,6}\s+/, '').trim();
    if (content) blocks.push(<p key={blocks.length}>{inline(content)}</p>);
  }
  flush();

  return <>{blocks}</>;
}
