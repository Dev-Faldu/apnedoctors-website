import type { ReactNode } from "react";

/* Renders the rich subset: paragraphs split on blank lines, `**bold**`,
   `[text](href)`, and lines starting with "- " as a list. Nothing else. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className={className}>
      {blocks.map((b, i) =>
        b.split("\n").every((l) => l.startsWith("- ")) ? (
          <ul key={i}>{b.split("\n").map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
        ) : (
          <p key={i}>{inline(b)}</p>
        ),
      )}
    </div>
  );
}

function inline(s: string) {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(m[1] !== undefined ? <strong key={k++}>{m[1]}</strong> : <a key={k++} href={m[3]}>{m[2]}</a>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
