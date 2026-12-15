import { useMemo } from 'react';
import { contentToSafeHtml } from '@/lib/rich-text';

/** Displays content written in the admin dashboard's visual editor, sanitised first. */
export default function RichContent({ children, className = '' }: { children: string; className?: string }) {
  const html = useMemo(() => contentToSafeHtml(children), [children]);
  // Safe: `html` has been through the DOMPurify allowlist in contentToSafeHtml.
  return <div className={`gsc-prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
