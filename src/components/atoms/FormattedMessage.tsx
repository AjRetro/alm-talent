"use client";

import React from "react";

interface FormattedMessageProps {
  content: string;
  className?: string;
}

/**
 * Parses inline formatting:
 * **bold**, *italic*, _italic_, `code`, and currency highlights (₱...).
 */
function parseInline(text: string): React.ReactNode[] {
  if (!text) return [];

  const parts: React.ReactNode[] = [];
  // Matches **bold**, *italic*, _italic_, `code`
  const regex = /(\*\*[^*]+?\*\*|\*[^*]+?\*|_[^_]+?_|`[^`]+?`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(renderPlainText(text.substring(lastIndex, match.index), key++));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      const inner = token.slice(2, -2);
      parts.push(
        <strong key={`b-${key++}`} className="font-bold text-midnight dark:text-frost">
          {inner}
        </strong>
      );
    } else if (
      (token.startsWith("*") && token.endsWith("*")) ||
      (token.startsWith("_") && token.endsWith("_"))
    ) {
      const inner = token.slice(1, -1);
      parts.push(
        <em key={`i-${key++}`} className="italic opacity-90">
          {inner}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      const inner = token.slice(1, -1);
      parts.push(
        <code
          key={`c-${key++}`}
          className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
        >
          {inner}
        </code>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(renderPlainText(text.substring(lastIndex), key++));
  }

  return parts;
}

/**
 * Highlights currency values like ₱9,500 or ₱15,000 inside plain text.
 */
function renderPlainText(text: string, baseKey: number): React.ReactNode {
  // If text contains currency symbol ₱, highlight it
  if (text.includes("₱")) {
    const segments = text.split(/(₱[\d,]+)/g);
    return (
      <React.Fragment key={`pt-${baseKey}`}>
        {segments.map((seg, sIdx) => {
          if (seg.startsWith("₱")) {
            return (
              <span
                key={`curr-${sIdx}`}
                className="font-bold text-emerald-600 dark:text-emerald-400"
              >
                {seg}
              </span>
            );
          }
          return seg;
        })}
      </React.Fragment>
    );
  }
  return text;
}

export default function FormattedMessage({ content, className = "" }: FormattedMessageProps) {
  if (!content) return null;

  // Split content by lines
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // 1. Empty lines -> small vertical spacing
    if (!line) {
      elements.push(<div key={`sp-${i}`} className="h-1.5" />);
      continue;
    }

    // 2. Horizontal divider: --- or ___ or ***
    if (/^[-_*]{3,}$/.test(line)) {
      elements.push(
        <hr
          key={`hr-${i}`}
          className="my-2.5 border-black/10 dark:border-white/10"
        />
      );
      continue;
    }

    // 3. Headers: ### Header, ## Header, # Header
    const headerMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headerMatch) {
      const headerText = headerMatch[2];
      elements.push(
        <h4
          key={`h-${i}`}
          className="font-black text-xs text-midnight dark:text-frost uppercase tracking-wider mt-3 mb-1 flex items-center gap-1.5"
        >
          {parseInline(headerText)}
        </h4>
      );
      continue;
    }

    // 4. Bullet lists: lines starting with * or - or •
    const bulletMatch = line.match(/^([*\-•])\s+(.+)$/);
    if (bulletMatch) {
      const bulletText = bulletMatch[2];
      elements.push(
        <div key={`bl-${i}`} className="flex items-start gap-2 my-1 text-xs leading-relaxed">
          <span className="text-emerald-500 font-bold shrink-0 mt-0.5">•</span>
          <span className="flex-1 text-midnight dark:text-frost/95">{parseInline(bulletText)}</span>
        </div>
      );
      continue;
    }

    // 5. Numbered lists: lines starting with 1. 2. etc.
    const numberedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (numberedMatch) {
      const num = numberedMatch[1];
      const itemText = numberedMatch[2];
      elements.push(
        <div key={`nl-${i}`} className="flex items-start gap-2 my-1 text-xs leading-relaxed">
          <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
            {num}
          </span>
          <span className="flex-1 text-midnight dark:text-frost/95">{parseInline(itemText)}</span>
        </div>
      );
      continue;
    }

    // 6. Blockquote: lines starting with >
    if (line.startsWith(">")) {
      const quoteText = line.replace(/^>\s*/, "");
      elements.push(
        <div
          key={`bq-${i}`}
          className="border-l-2 border-emerald-500/50 pl-2.5 py-0.5 my-1.5 italic text-xs text-carbon dark:text-chrome bg-emerald-500/5 rounded-r"
        >
          {parseInline(quoteText)}
        </div>
      );
      continue;
    }

    // 7. Regular paragraph
    elements.push(
      <p key={`p-${i}`} className="leading-relaxed text-xs my-0.5 font-medium text-midnight dark:text-frost/95">
        {parseInline(line)}
      </p>
    );
  }

  return <div className={`space-y-0.5 ${className}`}>{elements}</div>;
}

