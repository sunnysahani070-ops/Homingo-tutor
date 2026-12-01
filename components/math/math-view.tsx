'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  content: string;
  className?: string;
  inline?: boolean;
}

export function MathView({ content, className = '', inline = false }: MathViewProps) {
  const renderedElements = useMemo(() => {
    if (!content) return null;

    // Normalize \[...\] and \(...\) LaTeX delimiters to $$...$$ and $...$ so KaTeX renders all LLM outputs
    const normalized = String(content)
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => `$$${inner}$$`)
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => `$${inner}$`);

    // Split content by $$ (block) and $ (inline)
    const parts = normalized.split(/(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g);

    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
        const mathStr = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(mathStr, {
            displayMode: true,
            throwOnError: false,
          });
          return (
            <span
              key={index}
              className="block my-2 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <span key={index} className="text-red-500 font-mono text-sm">{part}</span>;
        }
      } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const mathStr = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(mathStr, {
            displayMode: false,
            throwOnError: false,
          });
          return (
            <span
              key={index}
              className="inline-block px-0.5"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <span key={index} className="text-red-500 font-mono text-xs">{part}</span>;
        }
      }

      // Render **bold** inline segments cleanly alongside plain text
      const boldSegments = part.split(/(\*\*[^*\n]+?\*\*)/g);
      return (
        <span key={index} className="whitespace-pre-wrap">
          {boldSegments.map((seg, bIdx) =>
            seg.startsWith('**') && seg.endsWith('**') && seg.length > 4 ? (
              <strong key={bIdx} className="font-bold">
                {seg.slice(2, -2)}
              </strong>
            ) : (
              <React.Fragment key={bIdx}>{seg}</React.Fragment>
            )
          )}
        </span>
      );
    });
  }, [content]);

  const Tag = inline ? 'span' : 'div';
  return <Tag className={`leading-relaxed ${className}`}>{renderedElements}</Tag>;
}
