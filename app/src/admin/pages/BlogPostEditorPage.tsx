import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { createBlogPost, deleteBlogPost, getBlogPost, listBlogCategories, updateBlogPost } from '@/admin/api';
import { CharacterCount, EditorHeader, SidebarSection } from '@/admin/editor';
import { statusFor, useUnsavedChangesWarning, type SaveIntent } from '@/admin/editor-utils';
import { AdminSpinner, ConfirmDeleteButton, Field, ImageField, MarkdownField, inputClasses } from '@/admin/ui';
import { useLoader } from '@/admin/useLoader';
import { SLUG_PATTERN, estimateReadTime, formatLongDate, slugify } from '@/lib/format';
import { SUGGESTED_BLOG_CATEGORIES, type BlogPostInput, type BlogPostRow } from '@/types/content';

const schema = z.object({
  title: z.string().trim().min(1, 'Give the post a title.').max(200, 'Keep the title under 200 characters.'),
  slug: z
    .string()
    .trim()
    .min(1, 'A URL slug is required.')
    .max(120, 'Keep the slug under 120 characters.')
    .regex(SLUG_PATTERN, 'Use lowercase letters, numbers and single hyphens only (e.g. student-visa-tips).'),
  category: z.string().trim().min(1, 'Choose or type a category.').max(60, 'Keep the category under 60 characters.'),
  excerpt: z.string().trim().min(1, 'Write a short excerpt.').max(400, 'Keep the excerpt under 400 characters.'),
  content: z.string().trim().min(1, 'The article needs some content.').max(100000, 'The article is too long.'),
  cover_image_url: z.string(),
  author_name: z.string().trim().max(120, 'Keep this under 120 characters.'),
});

type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  title: '',
  slug: '',
  category: '',
  excerpt: '',
  content: '',
  cover_image_url: '',
  author_name: '',
};

function toFormValues(row: BlogPostRow): FormValues {
  return {
    title: row.title,
    slug: row.slug,
    category: row.category,
    excerpt: row.excerpt,
    content: row.content,
    cover_image_url: row.cover_image_url ?? '',
    author_name: row.author_name ?? '',
  };
}

function toInput(values: FormValues, status: BlogPostInput['status']): BlogPostInput {
  return {
    title: values.title,
    slug: values.slug,
    category: values.category,
    excerpt: values.excerpt,
    content: values.content,
    cover_image_url: values.cover_image_url || null,
    author_name: values.author_name || null,
    status,
  };
}

export default function BlogPostEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;
  const record = useLoader(() => (id ? getBlogPost(id) : Promise.resolve(null)), id ?? 'new');
  const categories = useLoader(listBlogCategories, 'categories');
  const row = record.data ?? null;
  const [saving, setSaving] = useState<SaveIntent | null>(null);
  const slugTouched = useRef(!isNew);
  const categoryListId = useId();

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
            const updated = await updateBlogPost(row.id, input);
            record.setData(() => updated);
            reset(toFormValues(updated));
          } else {
            const created = await createBlogPost(input);
            reset(toFormValues(created));
            navigate(`/admin/blog/${created.id}`, { replace: true });
          }
          toast.success(
            intent === 'publish' ? 'Published — the post is now live.' : intent === 'unpublish' ? 'Moved to drafts. Visitors can no longer see it.' : 'Saved.'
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
    return <AdminSpinner label="Loading post..." />;
  }

  if (!isNew && record.error && !row) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center font-inter text-sm text-red-700">
        {record.error}
      </div>
    );
  }

  const values = watch();
  const categoryOptions = Array.from(new Set([...SUGGESTED_BLOG_CATEGORIES, ...(categories.data ?? [])])).sort();

  return (
    <form onSubmit={(event) => event.preventDefault()} noValidate>
      <EditorHeader
        backTo="/admin/blog"
        backLabel="All blog posts"
        title={isNew ? 'New blog post' : row?.title ?? 'Edit blog post'}
        status={row?.status ?? null}
        isDirty={isDirty}
        saving={saving}
        previewPath={row ? `/resources/${row.slug}` : undefined}
        onSave={(intent) => void save(intent)}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6 rounded-2xl border border-gsc-border-gray bg-white p-6">
          <Field label="Title" htmlFor="title" error={errors.title?.message} required>
            <input
              id="title"
              className={`${inputClasses} text-base font-semibold`}
              aria-invalid={Boolean(errors.title)}
              placeholder="e.g. How to Ace Your Student Visa Interview"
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
                Page address: <code>/resources/{values.slug || 'your-slug'}</code>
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

          <Field
            label="Excerpt"
            htmlFor="excerpt"
            error={errors.excerpt?.message}
            required
            hint={<span className="flex justify-between"><span>One or two sentences shown on the blog cards.</span><CharacterCount value={values.excerpt} max={400} /></span>}
          >
            <textarea id="excerpt" rows={3} className={inputClasses} aria-invalid={Boolean(errors.excerpt)} {...register('excerpt')} />
          </Field>

          <div>
            <p className="mb-1.5 font-inter text-sm font-semibold text-gsc-dark-gray">
              Article <span className="text-red-600" aria-hidden="true">*</span>
            </p>
            <p className="mb-2 font-inter text-xs text-gsc-medium-gray">
              {values.content.trim() ? `About ${estimateReadTime(values.content)}.` : 'Write the full article. Use Preview to check how it will look.'}
            </p>
            <Controller
              control={control}
              name="content"
              render={({ field }) => (
                <MarkdownField
                  id="content"
                  value={field.value}
                  onChange={field.onChange}
                  folder="blog"
                  rows={22}
                  invalid={Boolean(errors.content)}
                  placeholder={'Start with an introduction...\n\n## First section\nYour text here.'}
                />
              )}
            />
            {errors.content && <p className="mt-1.5 font-inter text-xs font-medium text-red-600" role="alert">{errors.content.message}</p>}
          </div>
        </div>

        <div className="space-y-6">
          <SidebarSection title="Details">
            <Field label="Category" htmlFor="category" error={errors.category?.message} required hint="Pick one or type a new category.">
              <input
                id="category"
                list={categoryListId}
                className={inputClasses}
                aria-invalid={Boolean(errors.category)}
                placeholder="e.g. Visa Tips"
                {...register('category')}
              />
              <datalist id={categoryListId}>
                {categoryOptions.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </Field>
            <Field label="Author (optional)" htmlFor="author_name" error={errors.author_name?.message}>
              <input id="author_name" className={inputClasses} placeholder="e.g. GSC Team" {...register('author_name')} />
            </Field>
            {row?.published_at && (
              <p className="font-inter text-xs text-gsc-medium-gray">
                First published {formatLongDate(row.published_at)}. This is the date shown on the site.
              </p>
            )}
          </SidebarSection>

          <SidebarSection title="Cover image">
            <Controller
              control={control}
              name="cover_image_url"
              render={({ field }) => (
                <ImageField
                  label="Cover image"
                  value={field.value}
                  onChange={field.onChange}
                  folder="blog"
                  hint="Shown on cards and at the top of the article. Landscape works best. JPG, PNG, WebP or GIF, up to 5 MB."
                />
              )}
            />
          </SidebarSection>

          {row && (
            <SidebarSection title="Danger zone">
              <ConfirmDeleteButton
                itemLabel={row.title}
                onConfirm={async () => {
                  try {
                    await deleteBlogPost(row.id);
                    reset(toFormValues(row));
                    toast.success('Blog post deleted.');
                    navigate('/admin/blog', { replace: true });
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
