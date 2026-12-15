import { Suspense, lazy, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { createOpportunity, deleteOpportunity, getOpportunity, updateOpportunity } from '@/admin/api';
import { CharacterCount, EditorHeader, SidebarSection } from '@/admin/editor';
import { statusFor, useUnsavedChangesWarning, type SaveIntent } from '@/admin/editor-utils';
import { AdminSpinner, ConfirmDeleteButton, Field, ImageField, inputClasses } from '@/admin/ui';
import { useLoader } from '@/admin/useLoader';
import { SLUG_PATTERN, slugify } from '@/lib/format';
import { OPPORTUNITY_TYPES, type OpportunityInput, type OpportunityRow } from '@/types/content';

// The editor library is large: load it only when an editor page opens.
const RichTextEditor = lazy(() => import('@/admin/RichTextEditor'));

const httpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const schema = z.object({
  title: z.string().trim().min(1, 'Give the opportunity a title.').max(200, 'Keep the title under 200 characters.'),
  slug: z
    .string()
    .trim()
    .min(1, 'A URL slug is required.')
    .max(120, 'Keep the slug under 120 characters.')
    .regex(SLUG_PATTERN, 'Use lowercase letters, numbers and single hyphens only (e.g. chevening-scholarship-2026).'),
  type: z.enum(OPPORTUNITY_TYPES),
  organization: z.string().trim().min(1, 'Enter the organisation offering it.').max(180, 'Keep this under 180 characters.'),
  deadline: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Enter a valid date.'),
  deadline_note: z.string().trim().max(80, 'Keep this under 80 characters.'),
  description: z.string().trim().min(1, 'Write a short summary.').max(500, 'Keep the summary under 500 characters.'),
  details: z.string().max(50000, 'The details are too long.'),
  external_url: z
    .string()
    .trim()
    .max(2000, 'That link is too long.')
    .refine((value) => value === '' || httpUrl(value), 'Enter a full link starting with https://'),
  image_url: z.string(),
  featured: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  title: '',
  slug: '',
  type: 'Scholarship',
  organization: '',
  deadline: '',
  deadline_note: '',
  description: '',
  details: '',
  external_url: '',
  image_url: '',
  featured: false,
};

function toFormValues(row: OpportunityRow): FormValues {
  return {
    title: row.title,
    slug: row.slug,
    type: row.type,
    organization: row.organization,
    deadline: row.deadline ?? '',
    deadline_note: row.deadline_note ?? '',
    description: row.description,
    details: row.details,
    external_url: row.external_url ?? '',
    image_url: row.image_url ?? '',
    featured: row.featured,
  };
}

function toInput(values: FormValues, status: OpportunityInput['status']): OpportunityInput {
  return {
    title: values.title,
    slug: values.slug,
    type: values.type,
    organization: values.organization,
    deadline: values.deadline || null,
    deadline_note: values.deadline_note || null,
    description: values.description,
    details: values.details,
    external_url: values.external_url || null,
    image_url: values.image_url || null,
    featured: values.featured,
    status,
  };
}

export default function OpportunityEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;
  const record = useLoader(() => (id ? getOpportunity(id) : Promise.resolve(null)), id ?? 'new');
  const row = record.data ?? null;
  const [saving, setSaving] = useState<SaveIntent | null>(null);
  const slugTouched = useRef(!isNew);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues });

  useEffect(() => {
    if (row) {
      reset(toFormValues(row));
      slugTouched.current = true;
    }
  }, [row, reset]);

  useUnsavedChangesWarning(isDirty);

  const save = (intent: SaveIntent) =>
    handleSubmit(
      async (values) => {
        setSaving(intent);
        try {
          const status = statusFor(intent, row?.status ?? null);
          const input = toInput(values, status);
          if (row) {
            const updated = await updateOpportunity(row.id, input);
            record.setData(() => updated);
            reset(toFormValues(updated));
          } else {
            const created = await createOpportunity(input);
            reset(toFormValues(created));
            navigate(`/admin/opportunities/${created.id}`, { replace: true });
          }
          toast.success(
            intent === 'publish' ? 'Published — it is now live on the website.' : intent === 'unpublish' ? 'Moved to drafts. Visitors can no longer see it.' : 'Saved.'
          );
        } catch (error) {
          toast.error(error instanceof Error ? error.message : 'Could not save.');
        } finally {
          setSaving(null);
        }
      },
      () => toast.error('Please fix the highlighted fields.')
    )();

  if (!isNew && record.loading && !row) {
    return <AdminSpinner label="Loading opportunity..." />;
  }

  if (!isNew && record.error && !row) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center font-inter text-sm text-red-700">
        {record.error}
      </div>
    );
  }

  const values = watch();

  return (
    <form onSubmit={(event) => event.preventDefault()} noValidate>
      <EditorHeader
        backTo="/admin/opportunities"
        backLabel="All opportunities"
        title={isNew ? 'New opportunity' : row?.title ?? 'Edit opportunity'}
        status={row?.status ?? null}
        isDirty={isDirty}
        saving={saving}
        previewPath={row ? `/opportunities/${row.slug}` : undefined}
        onSave={(intent) => void save(intent)}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 rounded-2xl border border-gsc-border-gray bg-white p-6">
          <Field label="Title" htmlFor="title" error={errors.title?.message} required>
            <input
              id="title"
              className={inputClasses}
              aria-invalid={Boolean(errors.title)}
              placeholder="e.g. Chevening Scholarship 2026"
              {...register('title', {
                onChange: (event: ChangeEvent<HTMLInputElement>) => {
                  if (!slugTouched.current) {
                    setValue('slug', slugify(event.target.value), { shouldDirty: true });
                  }
                },
              })}
            />
          </Field>

          <Field
            label="URL slug"
            htmlFor="slug"
            error={errors.slug?.message}
            required
            hint={
              <>
                Page address: <code>/opportunities/{values.slug || 'your-slug'}</code>
                {row?.status === 'published' && ' · Changing this breaks links people have already shared.'}
              </>
            }
          >
            <input
              id="slug"
              className={`${inputClasses} font-mono`}
              aria-invalid={Boolean(errors.slug)}
              {...register('slug', {
                onChange: () => {
                  slugTouched.current = true;
                },
              })}
            />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Type" htmlFor="type" error={errors.type?.message} required>
              <select id="type" className={inputClasses} {...register('type')}>
                {OPPORTUNITY_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </Field>
            <Field label="Organisation" htmlFor="organization" error={errors.organization?.message} required>
              <input
                id="organization"
                className={inputClasses}
                aria-invalid={Boolean(errors.organization)}
                placeholder="e.g. UK FCDO, UNESCO, World Bank"
                {...register('organization')}
              />
            </Field>
          </div>

          <Field
            label="Short summary"
            htmlFor="description"
            error={errors.description?.message}
            required
            hint={<span className="flex justify-between"><span>Shown on cards and at the top of the page.</span><CharacterCount value={values.description} max={500} /></span>}
          >
            <textarea
              id="description"
              rows={3}
              className={inputClasses}
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
          </Field>

          <div>
            <p className="font-inter text-sm font-semibold text-gsc-dark-gray">Full details</p>
            <p className="-mb-5 font-inter text-xs text-gsc-medium-gray">
              Eligibility, benefits, required documents, how to apply... Optional.
            </p>
            <Controller
              control={control}
              name="details"
              render={({ field }) => (
                <Suspense fallback={<AdminSpinner label="Loading editor..." />}>
                <RichTextEditor
                  id="details"
                  value={field.value}
                  onChange={field.onChange}
                  folder="opportunities"
                  invalid={Boolean(errors.details)}
                  placeholder="Eligibility, benefits, required documents, how to apply..."
                />
                </Suspense>
              )}
            />
            {errors.details && <p className="mt-1.5 font-inter text-xs font-medium text-red-600">{errors.details.message}</p>}
          </div>
        </div>

        <div className="space-y-6">
          <SidebarSection title="Deadline">
            <Field label="Deadline date" htmlFor="deadline" error={errors.deadline?.message}>
              <input id="deadline" type="date" className={inputClasses} {...register('deadline')} />
            </Field>
            <Field
              label="Text if no date"
              htmlFor="deadline_note"
              error={errors.deadline_note?.message}
              hint="Used only when no date is set, e.g. “Rolling admissions”."
            >
              <input
                id="deadline_note"
                className={inputClasses}
                placeholder="Deadline: Rolling"
                disabled={Boolean(values.deadline)}
                {...register('deadline_note')}
              />
            </Field>
          </SidebarSection>

          <SidebarSection title="Links & visibility">
            <Field
              label="Official link"
              htmlFor="external_url"
              error={errors.external_url?.message}
              hint="Where applicants apply or read more."
            >
              <input
                id="external_url"
                type="url"
                inputMode="url"
                className={inputClasses}
                aria-invalid={Boolean(errors.external_url)}
                placeholder="https://"
                {...register('external_url')}
              />
            </Field>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gsc-border-gray p-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-gsc-blue" {...register('featured')} />
              <span>
                <span className="block font-inter text-sm font-semibold text-gsc-dark-gray">Feature on homepage</span>
                <span className="block font-inter text-xs text-gsc-medium-gray">The homepage shows up to 3 featured items, newest first.</span>
              </span>
            </label>
          </SidebarSection>

          <SidebarSection title="Image">
            <Controller
              control={control}
              name="image_url"
              render={({ field }) => (
                <ImageField label="Image (optional)" value={field.value} onChange={field.onChange} folder="opportunities" />
              )}
            />
          </SidebarSection>

          {row && (
            <SidebarSection title="Danger zone">
              <ConfirmDeleteButton
                itemLabel={row.title}
                onConfirm={async () => {
                  try {
                    await deleteOpportunity(row.id);
                    reset(toFormValues(row));
                    toast.success('Opportunity deleted.');
                    navigate('/admin/opportunities', { replace: true });
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Could not delete.');
                  }
                }}
              />
            </SidebarSection>
          )}
        </div>
      </div>
    </form>
  );
}
