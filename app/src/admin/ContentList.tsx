import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ExternalLink, Loader2, PencilLine, Search, Star } from 'lucide-react';
import { toast } from 'sonner';
import { AdminSpinner, ConfirmDeleteButton, StatusBadge, inputClasses } from '@/admin/ui';
import { formatShortDateTime } from '@/lib/format';
import type { ContentStatus } from '@/types/content';

export type StatusFilter = 'all' | ContentStatus;

export interface ListItem {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  updated_at: string;
  /** Secondary text under the title, e.g. organisation or excerpt. */
  subtitle: string;
  /** Short label column, e.g. type or category. */
  label: string;
  searchText: string;
  featured?: boolean;
}

function useStatusFilter(): [StatusFilter, (value: StatusFilter) => void] {
  const [params, setParams] = useSearchParams();
  const raw = params.get('status');
  const value: StatusFilter = raw === 'published' || raw === 'draft' ? raw : 'all';
  const setValue = (next: StatusFilter) => {
    const updated = new URLSearchParams(params);
    if (next === 'all') {
      updated.delete('status');
    } else {
      updated.set('status', next);
    }
    setParams(updated, { replace: true });
  };
  return [value, setValue];
}

export function ContentList({
  items,
  loading,
  error,
  labelHeading,
  editPath,
  publicPath,
  emptyMessage,
  onToggleStatus,
  onDelete,
}: {
  items: ListItem[] | undefined;
  loading: boolean;
  error?: string;
  labelHeading: string;
  editPath: (id: string) => string;
  publicPath: (slug: string) => string;
  emptyMessage: ReactNode;
  onToggleStatus: (item: ListItem) => Promise<void>;
  onDelete: (item: ListItem) => Promise<void>;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useStatusFilter();
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = (items ?? []).filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }
    const q = query.trim().toLowerCase();
    return !q || item.searchText.toLowerCase().includes(q);
  });

  const counts = {
    all: items?.length ?? 0,
    published: items?.filter((item) => item.status === 'published').length ?? 0,
    draft: items?.filter((item) => item.status === 'draft').length ?? 0,
  };

  const toggle = async (item: ListItem) => {
    setBusyId(item.id);
    try {
      await onToggleStatus(item);
      toast.success(item.status === 'published' ? `“${item.title}” moved to drafts.` : `“${item.title}” is now live.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: ListItem) => {
    try {
      await onDelete(item);
      toast.success(`“${item.title}” was deleted.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete.');
      throw err;
    }
  };

  const filterButton = (value: StatusFilter, label: string) => (
    <button
      type="button"
      onClick={() => setStatusFilter(value)}
      className={`shrink-0 rounded-full px-4 py-2 font-montserrat text-xs font-semibold uppercase transition-colors ${
        statusFilter === value ? 'bg-gsc-blue text-white' : 'border border-gsc-border-gray bg-white text-gsc-blue hover:bg-gsc-light-blue'
      }`}
    >
      {label} <span className="opacity-70">({counts[value]})</span>
    </button>
  );

  return (
    <div className="rounded-2xl border border-gsc-border-gray bg-white">
      <div className="flex flex-col gap-3 border-b border-gsc-border-gray p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto">
          {filterButton('all', 'All')}
          {filterButton('published', 'Published')}
          {filterButton('draft', 'Drafts')}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gsc-medium-gray" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search..."
            aria-label="Search"
            className={`${inputClasses} pl-10`}
          />
        </div>
      </div>

      {error && (
        <p className="border-b border-red-200 bg-red-50 px-6 py-3 font-inter text-sm text-red-700" role="alert">{error}</p>
      )}

      {loading && !items ? (
        <AdminSpinner label="Loading..." />
      ) : filtered.length === 0 ? (
        <div className="px-6 py-14 text-center font-inter text-sm text-gsc-medium-gray">
          {items && items.length > 0 ? 'No items match your filters.' : emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-gsc-border-gray font-inter text-xs font-semibold uppercase tracking-wide text-gsc-medium-gray">
                <th className="px-6 py-3">Title</th>
                <th className="px-3 py-3">{labelHeading}</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Last edited</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gsc-border-gray">
              {filtered.map((item) => (
                <tr key={item.id} className="align-middle transition-colors hover:bg-gsc-light-blue/40">
                  <td className="max-w-[360px] px-6 py-3.5">
                    <Link to={editPath(item.id)} className="flex items-center gap-1.5 font-inter text-sm font-semibold text-gsc-dark-gray hover:text-gsc-blue">
                      {item.featured && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-gsc-orange text-gsc-orange" aria-label="Featured" />
                      )}
                      <span className="truncate">{item.title}</span>
                    </Link>
                    <span className="block truncate font-inter text-xs text-gsc-medium-gray">{item.subtitle}</span>
                  </td>
                  <td className="px-3 py-3.5 font-inter text-sm text-gsc-dark-gray">{item.label}</td>
                  <td className="px-3 py-3.5"><StatusBadge status={item.status} /></td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-inter text-xs text-gsc-medium-gray">{formatShortDateTime(item.updated_at)}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={editPath(item.id)} className="admin-icon-btn" aria-label={`Edit ${item.title}`} title="Edit">
                        <PencilLine className="h-4 w-4" />
                      </Link>
                      <a
                        href={publicPath(item.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-icon-btn"
                        aria-label={item.status === 'published' ? `View ${item.title} on the site` : `Preview ${item.title}`}
                        title={item.status === 'published' ? 'View on site' : 'Preview draft'}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => void toggle(item)}
                        disabled={busyId === item.id}
                        className="admin-icon-btn"
                        aria-label={item.status === 'published' ? `Unpublish ${item.title}` : `Publish ${item.title}`}
                        title={item.status === 'published' ? 'Unpublish (move to drafts)' : 'Publish'}
                      >
                        {busyId === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : item.status === 'published' ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <ConfirmDeleteButton compact itemLabel={item.title} onConfirm={() => remove(item)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
