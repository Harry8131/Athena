"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";

// Detect chemical formula patterns (e.g. CH3CH2COOH, H2O, CO2) and wrap in \ce{} for mhchem
function preprocessContent(text: string): string {
  if (!text || text.includes("\\ce{")) return text;
  return text.replace(
    /\b(?:[A-Z][a-z]?\d*){2,}\b/g,
    (match) => /\d/.test(match) ? `$\\ce{${match}}$` : match
  );
}

export const MathContent = React.memo(function MathContent({
  content,
  className,
  inverted = false,
}: {
  content: string;
  className?: string;
  inverted?: boolean;
}) {
  if (!content) return null;

  const processed = useMemo(() => preprocessContent(content), [content]);

  // Skip markdown pipeline for plain text
  if (
    !processed.includes("$") &&
    !processed.includes("#") &&
    !processed.includes("*") &&
    !processed.includes("`") &&
    !processed.includes("|")
  ) {
    return <span className={`text-sm leading-relaxed ${className ?? ""}`}>{processed}</span>;
  }

  return (
    <div className={`prose prose-sm max-w-none ${inverted ? "prose-invert" : "dark:prose-invert"} ${className ?? ""}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[rehypeKatex]}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
});
