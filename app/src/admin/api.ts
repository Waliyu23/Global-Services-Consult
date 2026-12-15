import type { PostgrestError } from '@supabase/supabase-js';
import { getSupabase, MEDIA_BUCKET } from '@/lib/supabase';
import type {
  BlogPostInput,
  BlogPostRow,
  ContentStatus,
  OpportunityInput,
  OpportunityRow,
} from '@/types/content';

// All writes below are authorised by Row Level Security in the database:
// a request from anyone who is not in public.admins is rejected there, even if
// this browser code were modified.

export class AdminApiError extends Error {}

function toFriendlyError(error: PostgrestError | Error | { message?: string; code?: string; statusCode?: string }): AdminApiError {
  const code = 'code' in error ? error.code : undefined;
  const status = 'statusCode' in error ? error.statusCode : undefined;

  if (code === '23505') {
    return new AdminApiError('That URL slug is already used by another item. Please choose a different one.');
  }
  if (code === '23514' || code === '22P02' || code === '22007') {
    return new AdminApiError('Some fields have values the database does not accept. Please check the form and try again.');
  }
  if (code === '42501' || code === 'PGRST301' || status === '403' || status === '401') {
    return new AdminApiError('You do not have permission to do that, or your session has expired. Please sign in again.');
  }
  if (code === 'PGRST116') {
    return new AdminApiError('This item no longer exists. It may have been deleted.');
  }
  return new AdminApiError(error.message || 'Something went wrong. Please try again.');
}

function unwrap<T>({ data, error }: { data: T | null; error: PostgrestError | null }): T {
  if (error) {
    throw toFriendlyError(error);
  }
  if (data === null) {
    throw new AdminApiError('This item no longer exists. It may have been deleted.');
  }
  return data;
}

function ensureChanged(rows: unknown[] | null, error: PostgrestError | null) {
  if (error) {
    throw toFriendlyError(error);
  }
  // RLS silently filters rows the user may not touch, so zero rows = not allowed / gone.
  if (!rows || rows.length === 0) {
    throw new AdminApiError('Nothing was changed. The item may have been deleted, or your account lacks permission.');
  }
}

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------
export async function checkIsAdmin(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('is_admin');
  if (error) {
    throw toFriendlyError(error);
  }
  return data === true;
}

// ---------------------------------------------------------------------------
// Opportunities
// ---------------------------------------------------------------------------
export async function listOpportunities(): Promise<OpportunityRow[]> {
  return unwrap(
    await getSupabase().from('opportunities').select('*').order('updated_at', { ascending: false }).limit(1000)
  ) as OpportunityRow[];
}

export async function getOpportunity(id: string): Promise<OpportunityRow> {
  return unwrap(await getSupabase().from('opportunities').select('*').eq('id', id).single()) as OpportunityRow;
}

export async function createOpportunity(input: OpportunityInput): Promise<OpportunityRow> {
  return unwrap(await getSupabase().from('opportunities').insert(input).select('*').single()) as OpportunityRow;
}

export async function updateOpportunity(id: string, input: Partial<OpportunityInput>): Promise<OpportunityRow> {
  return unwrap(
    await getSupabase().from('opportunities').update(input).eq('id', id).select('*').single()
  ) as OpportunityRow;
}

export async function deleteOpportunity(id: string): Promise<void> {
  const { data, error } = await getSupabase().from('opportunities').delete().eq('id', id).select('id');
  ensureChanged(data, error);
}

export async function setOpportunityStatus(id: string, status: ContentStatus): Promise<OpportunityRow> {
  return updateOpportunity(id, { status });
}

// ---------------------------------------------------------------------------
// Blog posts
// ---------------------------------------------------------------------------
export async function listBlogPosts(): Promise<BlogPostRow[]> {
  return unwrap(
    await getSupabase().from('blog_posts').select('*').order('updated_at', { ascending: false }).limit(1000)
  ) as BlogPostRow[];
}

export async function getBlogPost(id: string): Promise<BlogPostRow> {
  return unwrap(await getSupabase().from('blog_posts').select('*').eq('id', id).single()) as BlogPostRow;
}

export async function createBlogPost(input: BlogPostInput): Promise<BlogPostRow> {
  return unwrap(await getSupabase().from('blog_posts').insert(input).select('*').single()) as BlogPostRow;
}

export async function updateBlogPost(id: string, input: Partial<BlogPostInput>): Promise<BlogPostRow> {
  return unwrap(
    await getSupabase().from('blog_posts').update(input).eq('id', id).select('*').single()
  ) as BlogPostRow;
}

export async function deleteBlogPost(id: string): Promise<void> {
  const { data, error } = await getSupabase().from('blog_posts').delete().eq('id', id).select('id');
  ensureChanged(data, error);
}

export async function setBlogPostStatus(id: string, status: ContentStatus): Promise<BlogPostRow> {
  return updateBlogPost(id, { status });
}

export async function listBlogCategories(): Promise<string[]> {
  const rows = unwrap(await getSupabase().from('blog_posts').select('category').limit(1000)) as { category: string }[];
  return Array.from(new Set(rows.map((row) => row.category.trim()).filter(Boolean))).sort();
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
async function countRows(table: 'opportunities' | 'blog_posts', status: ContentStatus): Promise<number> {
  const { count, error } = await getSupabase()
    .from(table)
    .select('id', { count: 'exact', head: true })
    .eq('status', status);
  if (error) {
    throw toFriendlyError(error);
  }
  return count ?? 0;
}

export interface DashboardStats {
  opportunities: { published: number; draft: number };
  blogPosts: { published: number; draft: number };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [oppPublished, oppDraft, blogPublished, blogDraft] = await Promise.all([
    countRows('opportunities', 'published'),
    countRows('opportunities', 'draft'),
    countRows('blog_posts', 'published'),
    countRows('blog_posts', 'draft'),
  ]);
  return {
    opportunities: { published: oppPublished, draft: oppDraft },
    blogPosts: { published: blogPublished, draft: blogDraft },
  };
}

export interface RecentItem {
  id: string;
  kind: 'opportunity' | 'blog';
  title: string;
  status: ContentStatus;
  updated_at: string;
}

export async function getRecentItems(limit = 6): Promise<RecentItem[]> {
  const supabase = getSupabase();
  const [opps, posts] = await Promise.all([
    supabase.from('opportunities').select('id, title, status, updated_at').order('updated_at', { ascending: false }).limit(limit),
    supabase.from('blog_posts').select('id, title, status, updated_at').order('updated_at', { ascending: false }).limit(limit),
  ]);
  type Row = Omit<RecentItem, 'kind'>;
  const oppRows = unwrap(opps) as Row[];
  const postRows = unwrap(posts) as Row[];
  return [
    ...oppRows.map((row) => ({ ...row, kind: 'opportunity' as const })),
    ...postRows.map((row) => ({ ...row, kind: 'blog' as const })),
  ]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
export const IMAGE_ACCEPT = Object.keys(ALLOWED_IMAGE_TYPES).join(',');

export async function uploadImage(file: File, folder: 'opportunities' | 'blog'): Promise<string> {
  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) {
    throw new AdminApiError('Please choose a JPG, PNG, WebP or GIF image.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AdminApiError('That image is larger than 5 MB. Please choose a smaller one.');
  }

  const supabase = getSupabase();
  // Random names: uploads never overwrite each other and the original file name is not exposed.
  const path = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    throw toFriendlyError(error);
  }
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
