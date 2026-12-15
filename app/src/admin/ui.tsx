import { useId, useRef, useState, type ReactNode } from 'react';
import { ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import MarkdownContent from '@/components/MarkdownContent';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { IMAGE_ACCEPT, uploadImage } from '@/admin/api';
import type { ContentStatus } from '@/types/content';
import { cn } from '@/lib/utils';

export function AdminSpinner({ label, fullScreen = false }: { label?: string; fullScreen?: boolean }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-gsc-medium-gray ${fullScreen ? 'min-h-screen' : 'py-20'}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-8 w-8 animate-spin text-gsc-blue" />
      {label && <p className="font-inter text-sm">{label}</p>}
    </div>
  );
}

export function AdminFullScreenMessage({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gsc-light-gray px-6">
      <div className="w-full max-w-md rounded-2xl border border-gsc-border-gray bg-white p-8 text-center shadow-sm">
        <img src="/header_logo.png" alt="Global Services Consult" className="mx-auto mb-6 h-14 w-auto" />
        <h1 className="mb-3 text-xl">{title}</h1>
        <p className="font-inter text-sm leading-relaxed text-gsc-medium-gray">{children}</p>
        {actions && <div className="mt-6 flex justify-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl">{title}</h1>
        {description && <p className="mt-1 font-inter text-sm text-gsc-medium-gray">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: ContentStatus }) {
  return status === 'published' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
      <span className="h-1.5 w-1.5 rounded-full bg-green-600" /> Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Draft
    </span>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-gsc-border-gray bg-white p-6', className)}>{children}</div>;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block font-inter text-sm font-semibold text-gsc-dark-gray">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 font-inter text-xs font-medium text-red-600" role="alert">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 font-inter text-xs text-gsc-medium-gray">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClasses =
  'w-full rounded-lg border border-gsc-border-gray bg-white px-3.5 py-2.5 font-inter text-sm text-gsc-dark-gray placeholder:text-gsc-medium-gray/70 focus:border-gsc-blue focus:outline-none focus:ring-2 focus:ring-gsc-blue/20 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20 disabled:cursor-not-allowed disabled:bg-gsc-light-gray';

export function ConfirmDeleteButton({
  itemLabel,
  onConfirm,
  compact = false,
}: {
  itemLabel: string;
  onConfirm: () => Promise<void> | void;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <AlertDialogTrigger asChild>
        {compact ? (
          <button type="button" className="admin-icon-btn hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${itemLabel}`} title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" className="admin-btn-danger">
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="normal-case">Delete “{itemLabel}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes it from the website. This cannot be undone. To hide it temporarily, switch it to
            Draft instead.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            className="bg-red-600 text-white hover:bg-red-700"
            onClick={(event) => {
              event.preventDefault();
              void handleConfirm();
            }}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete permanently
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  folder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'opportunities' | 'blog';
  hint?: string;
}) {
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
      toast.success('Image uploaded.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInput.current) {
        fileInput.current.value = '';
      }
    }
  };

  return (
    <div>
      <p className="mb-1.5 font-inter text-sm font-semibold text-gsc-dark-gray">{label}</p>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-gsc-border-gray">
          <img src={value} alt="" className="aspect-[16/9] w-full object-cover" />
          <div className="absolute right-2 top-2 flex gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="admin-icon-btn bg-white/95 shadow-sm"
              aria-label="Replace image"
              title="Replace image"
              disabled={uploading}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="admin-icon-btn bg-white/95 shadow-sm hover:text-red-600"
              aria-label="Remove image"
              title="Remove image"
              disabled={uploading}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleFile(event.dataTransfer.files[0]);
          }}
          disabled={uploading}
          className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gsc-border-gray bg-gsc-light-gray font-inter text-sm text-gsc-medium-gray transition-colors hover:border-gsc-blue hover:text-gsc-blue"
        >
          {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
          {uploading ? 'Uploading...' : 'Click or drop an image'}
        </button>
      )}
      <input
        id={inputId}
        ref={fileInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <p className="mt-1.5 font-inter text-xs text-gsc-medium-gray">{hint ?? 'JPG, PNG, WebP or GIF, up to 5 MB.'}</p>
    </div>
  );
}

export function MarkdownField({
  id,
  value,
  onChange,
  folder,
  rows = 16,
  placeholder,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  folder: 'opportunities' | 'blog';
  rows?: number;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [uploading, setUploading] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // Cursor position when the textarea last lost focus; null = append at the end.
  const lastSelection = useRef<{ start: number; end: number } | null>(null);

  const insertAtCursor = (rawSnippet: string) => {
    const element = textarea.current;
    const start = Math.min(lastSelection.current?.start ?? value.length, value.length);
    const end = Math.min(lastSelection.current?.end ?? value.length, value.length);
    const before = value.slice(0, start);
    const after = value.slice(end);
    // Keep the inserted block separated from surrounding text by blank lines.
    const prefix = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    const suffix = after === '' || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
    const snippet = prefix + rawSnippet + suffix;
    const next = before + snippet + after;
    lastSelection.current = { start: start + snippet.length, end: start + snippet.length };
    onChange(next);
    window.requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleImage = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      insertAtCursor(`![Image description](${url})`);
      toast.success('Image inserted. Replace “Image description” with a short description.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInput.current) {
        fileInput.current.value = '';
      }
    }
  };

  const tabClasses = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${active ? 'bg-white text-gsc-blue shadow-sm' : 'text-gsc-medium-gray hover:text-gsc-blue'}`;

  return (
    <div className={`overflow-hidden rounded-lg border ${invalid ? 'border-red-500' : 'border-gsc-border-gray'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gsc-border-gray bg-gsc-light-gray px-2 py-1.5">
        <div className="flex gap-1 rounded-lg bg-gsc-light-gray p-0.5" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'write'} className={tabClasses(mode === 'write')} onClick={() => setMode('write')}>
            Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'preview'}
            className={tabClasses(mode === 'preview')}
            onClick={() => {
              lastSelection.current = null;
              setMode('preview');
            }}
          >
            Preview
          </button>
        </div>
        {mode === 'write' && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-gsc-blue hover:bg-white"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
            Insert image
          </button>
        )}
      </div>
      {mode === 'write' ? (
        <textarea
          id={id}
          ref={textarea}
          value={value}
          rows={rows}
          placeholder={placeholder}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
          onBlur={(event) => {
            lastSelection.current = { start: event.target.selectionStart, end: event.target.selectionEnd };
          }}
          className="block w-full resize-y border-0 bg-white px-3.5 py-3 font-mono text-sm leading-relaxed text-gsc-dark-gray placeholder:text-gsc-medium-gray/70 focus:outline-none focus:ring-0"
        />
      ) : (
        <div className="min-h-[200px] bg-white px-5 py-4">
          {value.trim() ? (
            <MarkdownContent>{value}</MarkdownContent>
          ) : (
            <p className="font-inter text-sm text-gsc-medium-gray">Nothing to preview yet.</p>
          )}
        </div>
      )}
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void handleImage(event.target.files?.[0])}
      />
      <div className="border-t border-gsc-border-gray bg-gsc-light-gray px-3.5 py-2 font-inter text-xs text-gsc-medium-gray">
        Formatting: <code>## Heading</code> · <code>**bold**</code> · <code>*italic*</code> · <code>- list item</code> ·{' '}
        <code>[link text](https://...)</code>
      </div>
    </div>
  );
}
