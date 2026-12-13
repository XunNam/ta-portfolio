import type { FieldHook } from 'payload';
import type {
  LexicalNode,
  LexicalSerializedState,
  RichTextValue,
} from '@/types/portfolio';

export function isLexicalState(value: unknown): value is LexicalSerializedState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return Boolean(
    candidate.root &&
      typeof candidate.root === 'object' &&
      Array.isArray((candidate.root as Record<string, unknown>).children),
  );
}

export function plainTextToLexical(text: string): LexicalSerializedState {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const paragraphs: LexicalNode[] = lines.map((line) => ({
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    children: line
      ? [
          {
            type: 'text',
            version: 1,
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: line,
          },
        ]
      : [],
  }));

  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: paragraphs,
    },
  };
}

/**
 * Payload FieldHook giúp các bản ghi chuỗi thuần cũ trong MongoDB Atlas
 * tự chuyển đổi mượt mà sang Lexical JSON khi mở trong /admin.
 */
export const ensureLexicalAfterRead: FieldHook = ({ value }) => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    return plainTextToLexical(value);
  }
  return value;
};

function nodeHasContent(node: LexicalNode | undefined): boolean {
  if (!node) return false;
  if (typeof node.text === 'string' && node.text.trim().length > 0) {
    return true;
  }
  if (node.type === 'horizontalrule') {
    return true;
  }
  if (Array.isArray(node.children)) {
    return node.children.some((child) => nodeHasContent(child));
  }
  return false;
}

export function hasRichTextContent(value: RichTextValue): boolean {
  if (!value) return false;
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (isLexicalState(value)) {
    return nodeHasContent(value.root);
  }
  return false;
}

function extractNodeText(node: LexicalNode | undefined): string {
  if (!node) return '';
  if (typeof node.text === 'string') {
    return node.text;
  }
  if (node.type === 'linebreak') {
    return ' ';
  }
  if (Array.isArray(node.children)) {
    const childText = node.children.map((child) => extractNodeText(child)).join('');
    const isBlock =
      node.type === 'paragraph' ||
      node.type === 'heading' ||
      node.type === 'listitem' ||
      node.type === 'quote';
    return isBlock && childText ? `${childText} ` : childText;
  }
  return '';
}

export function richTextToPlainText(value: RichTextValue): string {
  if (!value) return '';
  if (typeof value === 'string') {
    return value.replace(/\s+/g, ' ').trim();
  }
  if (isLexicalState(value)) {
    return extractNodeText(value.root).replace(/\s+/g, ' ').trim();
  }
  return '';
}
