import React from 'react';
import { sanitizeHref } from '@/lib/url';
import { hasRichTextContent, isLexicalState } from '@/payload/utils/richText';
import type { LexicalNode, RichTextValue } from '@/types/portfolio';

export interface RichTextContentProps {
  content: RichTextValue;
  className?: string;
}

function getAlignmentClass(format: unknown): string {
  if (format === 'center' || format === 2) return 'text-center';
  if (format === 'right' || format === 3) return 'text-right';
  if (format === 'justify' || format === 4) return 'text-justify';
  if (format === 'left' || format === 1) return 'text-left';
  return '';
}

function getIndentStyle(indent: unknown): React.CSSProperties | undefined {
  if (typeof indent === 'number' && indent > 0) {
    return { paddingInlineStart: `${indent * 1.25}rem` };
  }
  return undefined;
}

function renderFormattedText(node: LexicalNode, key: React.Key): React.ReactNode {
  const text = typeof node.text === 'string' ? node.text : '';
  const fmt = typeof node.format === 'number' ? node.format : 0;

  let element: React.ReactNode = text;

  if (fmt & 16) {
    element = (
      <code className="px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono text-[0.9em]">
        {element}
      </code>
    );
  }
  if (fmt & 1) {
    element = <strong className="font-semibold text-[var(--text-primary)]">{element}</strong>;
  }
  if (fmt & 2) {
    element = <em className="italic">{element}</em>;
  }
  if (fmt & 8) {
    element = <span className="underline underline-offset-2">{element}</span>;
  }
  if (fmt & 4) {
    element = <span className="line-through opacity-80">{element}</span>;
  }
  if (fmt & 32) {
    element = <sub>{element}</sub>;
  }
  if (fmt & 64) {
    element = <sup>{element}</sup>;
  }

  return <React.Fragment key={key}>{element}</React.Fragment>;
}

function renderNodes(nodes: LexicalNode[] | undefined): React.ReactNode {
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  return nodes.map((node, index) => renderNode(node, index));
}

function renderNode(node: LexicalNode, key: React.Key): React.ReactNode {
  if (!node) return null;

  switch (node.type) {
    case 'text':
      return renderFormattedText(node, key);

    case 'linebreak':
      return <br key={key} />;

    case 'tab':
      return <React.Fragment key={key}>{'\u00A0\u00A0\u00A0\u00A0'}</React.Fragment>;

    case 'horizontalrule':
      return (
        <hr
          key={key}
          className="my-3 border-0 border-t border-[var(--border-hairline)]"
        />
      );

    case 'paragraph': {
      const alignClass = getAlignmentClass(node.format);
      const indentStyle = getIndentStyle(node.indent);
      const hasChildren = Array.isArray(node.children) && node.children.length > 0;

      return (
        <p key={key} style={indentStyle} className={alignClass || undefined}>
          {hasChildren ? renderNodes(node.children) : <br />}
        </p>
      );
    }

    case 'heading': {
      const alignClass = getAlignmentClass(node.format);
      const indentStyle = getIndentStyle(node.indent);
      const tag = node.tag;

      if (tag === 'h1') {
        return (
          <h2
            key={key}
            style={indentStyle}
            className={`font-display font-bold text-[1.45em] leading-snug text-[var(--text-primary)] pt-1 ${alignClass}`.trim()}
          >
            {renderNodes(node.children)}
          </h2>
        );
      }
      if (tag === 'h2') {
        return (
          <h3
            key={key}
            style={indentStyle}
            className={`font-display font-semibold text-[1.28em] leading-snug text-[var(--text-primary)] pt-1 ${alignClass}`.trim()}
          >
            {renderNodes(node.children)}
          </h3>
        );
      }
      if (tag === 'h3') {
        return (
          <h4
            key={key}
            style={indentStyle}
            className={`font-display font-semibold text-[1.15em] leading-snug text-[var(--text-primary)] pt-1 ${alignClass}`.trim()}
          >
            {renderNodes(node.children)}
          </h4>
        );
      }
      return (
        <h5
          key={key}
          style={indentStyle}
          className={`font-display font-semibold text-[1.05em] leading-snug text-[var(--text-primary)] pt-0.5 ${alignClass}`.trim()}
        >
          {renderNodes(node.children)}
        </h5>
      );
    }

    case 'quote': {
      const alignClass = getAlignmentClass(node.format);
      return (
        <blockquote
          key={key}
          className={`border-l-2 border-[var(--accent-primary)] pl-3.5 py-0.5 italic text-[var(--text-secondary)] ${alignClass}`.trim()}
        >
          {renderNodes(node.children)}
        </blockquote>
      );
    }

    case 'list': {
      const isOrdered = node.listType === 'number';
      const Tag = isOrdered ? 'ol' : 'ul';
      const listClass = isOrdered
        ? 'list-decimal pl-5 space-y-1'
        : node.listType === 'check'
          ? 'list-none pl-1 space-y-1'
          : 'list-disc pl-5 space-y-1';

      return (
        <Tag key={key} start={isOrdered && typeof node.start === 'number' ? node.start : undefined} className={listClass}>
          {renderNodes(node.children)}
        </Tag>
      );
    }

    case 'listitem': {
      const alignClass = getAlignmentClass(node.format);
      const isChecklist = typeof node.checked === 'boolean';
      return (
        <li key={key} className={alignClass || undefined}>
          {isChecklist && (
            <span
              aria-hidden="true"
              className="mr-2 font-mono text-[0.9em] text-[var(--accent-secondary)]"
            >
              {node.checked ? '[✓]' : '[ ]'}
            </span>
          )}
          {renderNodes(node.children)}
        </li>
      );
    }

    case 'link':
    case 'autolink': {
      const rawUrl =
        (typeof node.fields?.url === 'string' && node.fields.url) ||
        (typeof node.url === 'string' && node.url) ||
        '#';
      const url = sanitizeHref(rawUrl, '#');
      const openNewTab =
        Boolean(node.fields?.newTab ?? node.newTab) || /^https?:\/\//i.test(url);

      return (
        <a
          key={key}
          href={url}
          target={openNewTab ? '_blank' : undefined}
          rel={openNewTab ? 'noopener noreferrer' : undefined}
          className="text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-primary-hover)] transition-colors"
        >
          {renderNodes(node.children)}
        </a>
      );
    }

    default:
      if (Array.isArray(node.children)) {
        return <React.Fragment key={key}>{renderNodes(node.children)}</React.Fragment>;
      }
      return null;
  }
}

export function RichTextContent({ content, className = '' }: RichTextContentProps) {
  if (!hasRichTextContent(content)) return null;

  if (typeof content === 'string') {
    return (
      <div className={`whitespace-pre-line ${className}`.trim()}>
        {content.trim()}
      </div>
    );
  }

  if (isLexicalState(content)) {
    return (
      <div className={`space-y-2.5 ${className}`.trim()}>
        {renderNodes(content.root.children)}
      </div>
    );
  }

  return null;
}
