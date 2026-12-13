import type { Field, FieldHook } from 'payload';

export interface OrderedTagItem {
  order?: number | null;
  label: string;
}

/**
 * Payload FieldHook tự động chuyển dữ liệu mảng string cũ (nếu còn trong MongoDB)
 * sang mảng { order, label } để mở và sửa trong /admin không bị lỗi.
 */
export const ensureOrderedTagListAfterRead: FieldHook = ({ value }) => {
  if (!Array.isArray(value)) return value;

  return value
    .map((item, idx) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        return trimmed ? { order: idx + 1, label: trimmed } : null;
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const label = typeof obj.label === 'string' ? obj.label : '';
        if (!label.trim()) return null;
        return {
          ...obj,
          order: typeof obj.order === 'number' ? obj.order : idx + 1,
          label,
        };
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
};

export function normalizeOrderedTagLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const indexed = value
    .map((item, idx): { sortKey: number; originalIdx: number; label: string } | null => {
      if (typeof item === 'string') {
        const label = item.trim();
        return label
          ? { sortKey: idx + 1, originalIdx: idx, label }
          : null;
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const rawLabel = typeof obj.label === 'string' ? obj.label.trim() : '';
        if (!rawLabel) return null;
        const order =
          typeof obj.order === 'number' && Number.isFinite(obj.order)
            ? obj.order
            : Number.MAX_SAFE_INTEGER;
        return { sortKey: order, originalIdx: idx, label: rawLabel };
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  indexed.sort((a, b) => {
    if (a.sortKey !== b.sortKey) return a.sortKey - b.sortKey;
    return a.originalIdx - b.originalIdx;
  });

  return indexed.map((item) => item.label);
}

export function stringsToOrderedTags(
  items: string[],
): Array<{ order: number; label: string }> {
  return items.map((label, idx) => ({
    order: idx + 1,
    label,
  }));
}

export function createOrderedTagArrayField(options: {
  name: string;
  label: string;
  singularLabel: string;
  pluralLabel: string;
}): Field {
  return {
    name: options.name,
    label: options.label,
    type: 'array',
    required: false,
    labels: {
      singular: options.singularLabel,
      plural: options.pluralLabel,
    },
    admin: {
      initCollapsed: false,
      description:
        'Bấm nút "+" để thêm từng thẻ; điền STT (1, 2, 3...) để sắp xếp đúng thứ tự hiển thị trên badge.',
    },
    hooks: {
      afterRead: [ensureOrderedTagListAfterRead],
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'order',
            label: 'STT (1, 2, 3...)',
            type: 'number',
            required: false,
            admin: {
              width: '25%',
              placeholder: '1',
            },
          },
          {
            name: 'label',
            label: 'Tên hiển thị trên badge',
            type: 'text',
            required: true,
            admin: {
              width: '75%',
              placeholder: 'VD: Next.js, Framer Motion...',
            },
          },
        ],
      },
    ],
  };
}
