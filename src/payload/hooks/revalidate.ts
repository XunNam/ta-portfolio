import { revalidatePath, revalidateTag } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  TypeWithID,
} from 'payload';

function safeRevalidate(paths: string[], log?: { warn?: (msg: unknown) => void }) {
  try {
    // Hết hạn ngay để nội dung CMS mới hiển thị ở lượt tải kế tiếp (giữ hành vi của Next 15).
    revalidateTag("portfolio-public", { expire: 0 });
  } catch {
    // CLI scripts do not have a Next.js cache context.
  }
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch (error) {
      // Bỏ qua khi chạy ngoài Next.js request context (ví dụ script seed CLI)
      if (process.env.NODE_ENV === 'development') {
        log?.warn?.(`[revalidate] Skipped ${path}: ${String(error)}`);
      }
    }
  }
}

export function createRevalidateGlobalHook(paths: string[]): GlobalAfterChangeHook {
  return ({ doc, req }) => {
    if (!req?.context?.disableRevalidate) {
      safeRevalidate(paths, req?.payload?.logger);
    }
    return doc;
  };
}

export function createRevalidateCollectionHook<T extends TypeWithID & Record<string, unknown>>(
  getPaths: (doc: T) => string[],
): CollectionAfterChangeHook<T> {
  return ({ doc, previousDoc, req }) => {
    if (!req?.context?.disableRevalidate) {
      const paths = new Set<string>(getPaths(doc));
      if (previousDoc) {
        for (const prevPath of getPaths(previousDoc)) {
          paths.add(prevPath);
        }
      }
      safeRevalidate(Array.from(paths), req?.payload?.logger);
    }
    return doc;
  };
}

export function createRevalidateDeleteHook<T extends TypeWithID & Record<string, unknown>>(
  getPaths: (doc: T) => string[],
): CollectionAfterDeleteHook<T> {
  return ({ doc, req }) => {
    if (!req?.context?.disableRevalidate && doc) {
      safeRevalidate(getPaths(doc), req?.payload?.logger);
    }
    return doc;
  };
}
