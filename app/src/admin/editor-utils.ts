import { useEffect } from 'react';
import type { ContentStatus } from '@/types/content';

/** Warns before closing or reloading the tab with unsaved edits. */
export function useUnsavedChangesWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) {
      return;
    }
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);
}

export type SaveIntent = 'save' | 'publish' | 'unpublish';

/** Which status an item ends up with for a given button. */
export function statusFor(intent: SaveIntent, current: ContentStatus | null): ContentStatus {
  if (intent === 'publish') {
    return 'published';
  }
  if (intent === 'unpublish') {
    return 'draft';
  }
  return current ?? 'draft';
}
