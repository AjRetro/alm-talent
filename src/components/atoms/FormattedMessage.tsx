"use client";

import React from "react";

/**
 * Utility to strip any raw Markdown asterisks (*, **, ***) from strings.
 * Use for plain-text previews, exports, notifications, and labels.
 */
export function stripAsterisks(text?: string | null): string {
  if (!text) return "";
  return text.replace(/\*+/g, "");
}

interface FormattedMessageProps {
  content: string;
  className?: string;
  isMe?: boolean;
}

/**
 * Highlights currency values like ₱9,500 or ₱15,000 inside plain text,
 * and strips any stray literal asterisks so none are ever visible to users.
 */
function renderPlainText(text: string, baseKey: number, isMe?: boolean): React.ReactNode {
  // Strip any stray literal asterisks that were not matched by inline formatting
  const sanitized = text.replace(/\*+/g, "");
  if (!sanitized) return null;

  // If text contains currency symbol ₱, highlight it cleanly
  if (sanitized.includes("₱")) {
    const segments = sanitized.split(/(₱[\d,]+)/g);
    return (
      <React.Fragment key={`pt-${baseKey}`}>
        {segments.map((seg, sIdx) => {
          if (seg.startsWith("₱")) {
            return (
              <span
                key={`curr-${sIdx}`}
                className={`font-bold ${isMe ? "text-current" : "text-[#18181B] dark:text-[#FAFAFA]"}`}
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
  return sanitized;
}

/**
 * Parses inline formatting:
 * **bold**, *italic*, _italic_, `code`, and currency highlights (₱...).
 * Strips all raw asterisks so zero raw asterisks ever appear in the UI.
 */
function parseInline(text: string, isMe?: boolean): React.ReactNode[] {
  if (!text) return [];

  const parts: React.ReactNode[] = [];
  // Matches **bold**, *italic*, _italic_, `code`
  const regex = /(\*\*[^*]+?\*\*|\*[^*]+?\*|_[^_]+?_|`[^`]+?`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(renderPlainText(text.substring(lastIndex, match.index), key++, isMe));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      const inner = stripAsterisks(token.slice(2, -2));
      parts.push(
        <strong
          key={`b-${key++}`}
          className={`font-semibold ${isMe ? "text-current" : "text-[#18181B] dark:text-[#FAFAFA]"}`}
        >
          {inner}
        </strong>
      );
    } else if (
      (token.startsWith("*") && token.endsWith("*")) ||
      (token.startsWith("_") && token.endsWith("_"))
    ) {
      const inner = stripAsterisks(token.slice(1, -1));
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
          className={`rounded px-1 py-0.5 font-mono text-[11px] font-semibold ${
            isMe
              ? "bg-white/20 text-current"
              : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]"
          }`}
        >
          {inner}
        </code>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(renderPlainText(text.substring(lastIndex), key++, isMe));
  }

  return parts;
}

export default function FormattedMessage({ content, className = "", isMe = false }: FormattedMessageProps) {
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
          className={`my-2.5 ${isMe ? "border-white/20" : "border-[#E4E4E7] dark:border-[#27272A]"}`}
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
          className={`font-heading font-bold text-xs uppercase tracking-wider mt-3 mb-1 flex items-center gap-1.5 ${
            isMe ? "text-current" : "text-[#18181B] dark:text-[#FAFAFA]"
          }`}
        >
          {parseInline(headerText, isMe)}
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
          <span
            className={`font-bold shrink-0 mt-0.5 ${
              isMe ? "text-current" : "text-[#18181B] dark:text-[#FAFAFA]"
            }`}
          >
            •
          </span>
          <span className="flex-1">{parseInline(bulletText, isMe)}</span>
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
          <span
            className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
              isMe
                ? "bg-white/20 text-current"
                : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]"
            }`}
          >
            {num}
          </span>
          <span className="flex-1">{parseInline(itemText, isMe)}</span>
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
          className={`border-l-2 pl-2.5 py-0.5 my-1.5 italic text-xs rounded-r ${
            isMe
              ? "border-white/40 bg-white/10 text-current"
              : "border-[#18181B]/40 dark:border-[#FAFAFA]/40 bg-[#F4F4F5]/60 dark:bg-[#27272A]/60 text-[#71717A] dark:text-[#A1A1AA]"
          }`}
        >
          {parseInline(quoteText, isMe)}
        </div>
      );
      continue;
    }

    // 7. Regular paragraph
    elements.push(
      <p
        key={`p-${i}`}
        className={`leading-relaxed text-xs my-0.5 font-medium ${
          isMe ? "text-current" : "text-[#18181B] dark:text-[#FAFAFA]"
        }`}
      >
        {parseInline(line, isMe)}
      </p>
    );
  }

  return <div className={`space-y-0.5 ${className}`}>{elements}</div>;
}
