import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Loader2, Rocket, Save, Undo2 } from 'lucide-react';
import { StatusBadge } from '@/admin/ui';
import type { ContentStatus } from '@/types/content';
import type { SaveIntent } from '@/admin/editor-utils';

export function EditorHeader({
  backTo,
  backLabel,
  title,
  status,
  isDirty,
  saving,
  previewPath,
  onSave,
}: {
  backTo: string;
  backLabel: string;
  title: string;
  status: ContentStatus | null;
  isDirty: boolean;
  saving: SaveIntent | null;
  previewPath?: string;
  onSave: (intent: SaveIntent) => void;
}) {
  const spinner = <Loader2 className="h-4 w-4 animate-spin" />;

  return (
    <div className="sticky top-0 z-20 -mx-4 mb-8 border-b border-gsc-border-gray bg-gsc-light-gray/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <Link to={backTo} className="mb-1 inline-flex items-center gap-1.5 font-inter text-xs font-semibold text-gsc-medium-gray hover:text-gsc-blue">
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="truncate text-xl">{title}</h1>
            {status && <StatusBadge status={status} />}
            {isDirty && <span className="font-inter text-xs font-medium text-amber-700">Unsaved changes</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {previewPath && (
            <a href={previewPath} target="_blank" rel="noopener noreferrer" className="admin-btn-secondary">
              <ExternalLink className="h-4 w-4" /> {status === 'published' ? 'View live' : 'Preview'}
            </a>
          )}
          {status === 'published' ? (
            <>
              <button type="button" className="admin-btn-secondary" disabled={saving !== null} onClick={() => onSave('unpublish')}>
                {saving === 'unpublish' ? spinner : <Undo2 className="h-4 w-4" />} Unpublish
              </button>
              <button type="button" className="admin-btn-primary" disabled={saving !== null} onClick={() => onSave('save')}>
                {saving === 'save' ? spinner : <Save className="h-4 w-4" />} Save changes
              </button>
            </>
          ) : (
            <>
              <button type="button" className="admin-btn-secondary" disabled={saving !== null} onClick={() => onSave('save')}>
                {saving === 'save' ? spinner : <Save className="h-4 w-4" />} Save draft
              </button>
              <button type="button" className="admin-btn-primary" disabled={saving !== null} onClick={() => onSave('publish')}>
                {saving === 'publish' ? spinner : <Rocket className="h-4 w-4" />} Publish
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function SidebarSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gsc-border-gray bg-white p-5">
      <h2 className="mb-4 font-montserrat text-xs font-bold uppercase tracking-[1.5px] text-gsc-blue">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function CharacterCount({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span className={`font-inter text-xs ${over ? 'font-semibold text-red-600' : 'text-gsc-medium-gray'}`}>
      {value.length}/{max}
    </span>
  );
}
