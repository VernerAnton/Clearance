import type { ClipboardEvent, CSSProperties } from 'react';
import { parseMarkdown, type Inline } from '../lib/markdown';

/**
 * Copying from a code block: the browser drops empty lines when the lines are separate
 * blocks, so put the selected part of the original code on the clipboard instead.
 */
function copyCode(e: ClipboardEvent<HTMLElement>) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
  const range = sel.getRangeAt(0);
  const code = e.currentTarget;
  if (!code.contains(range.startContainer) || !code.contains(range.endContainer)) return;
  const text = [...code.querySelectorAll<HTMLElement>('.cl')]
    .filter((line) => range.intersectsNode(line))
    .map((line) => {
      const r = document.createRange();
      r.selectNodeContents(line);
      if (line.contains(range.startContainer)) r.setStart(range.startContainer, range.startOffset);
      if (line.contains(range.endContainer)) r.setEnd(range.endContainer, range.endOffset);
      return r.toString();
    })
    .join('\n');
  e.clipboardData.setData('text/plain', text);
  e.preventDefault();
}

/** How far a wrapped line's continuation is indented: its own indent plus 4, as in the editor. */
function hangFor(line: string): number {
  const lead = line.match(/^[ \t]*/)![0].replace(/\t/g, '    ').length;
  return lead + 4;
}

function InlineText({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.type === 'code' ? (
          <code key={i}>{p.text}</code>
        ) : p.type === 'strong' ? (
          <strong key={i}>{p.text}</strong>
        ) : p.type === 'em' ? (
          <em key={i}>{p.text}</em>
        ) : (
          p.text
        ),
      )}
    </>
  );
}

/** Renders a tutor reply. Built from React elements, so nothing in it can run as HTML. */
export function Markdown({ text }: { text: string }) {
  return (
    <>
      {parseMarkdown(text).map((b, i) => {
        switch (b.type) {
          case 'p':
            return (
              <p key={i}>
                <InlineText parts={b.inline} />
              </p>
            );
          case 'heading':
            return (
              <p key={i}>
                <strong>
                  <InlineText parts={b.inline} />
                </strong>
              </p>
            );
          case 'quote':
            return (
              <blockquote key={i}>
                <InlineText parts={b.inline} />
              </blockquote>
            );
          case 'list': {
            const List = b.ordered ? 'ol' : 'ul';
            return (
              <List key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>
                    <InlineText parts={item} />
                  </li>
                ))}
              </List>
            );
          }
          case 'code':
            return (
              <pre key={i} className="code-block">
                {b.lang && <span className="lang">{b.lang}</span>}
                <code onCopy={copyCode}>
                  {/* One block per line, so a wrapped line can hang under its own indent
                      (Settings → Wrap long lines), like in the editor. */}
                  {b.code.split('\n').map((line, j) => (
                    <span key={j} className="cl" style={{ '--hang': hangFor(line) } as CSSProperties}>
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            );
        }
      })}
    </>
  );
}
