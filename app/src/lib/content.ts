import { blogPosts as fallbackBlogPosts, type BlogPost } from '@/data/blog';
import { opportunities as fallbackOpportunities, type Opportunity } from '@/data/opportunities';
import { estimateReadTime, formatDeadline, formatLongDate, stripHtml } from '@/lib/format';
import type { BlogPostRow, OpportunityRow } from '@/types/content';

// The Supabase client is loaded on demand so it stays out of the first page load.
async function getClient() {
  if (!import.meta.env.VITE_SUPABASE_URL) {
    return null;
  }
  const { supabase } = await import('@/lib/supabase');
  return supabase;
}

/** 'live' = from the database, 'fallback' = built-in sample data (Supabase not set up or unreachable). */
export type ContentSource = 'live' | 'fallback';

export interface ContentResult<T> {
  items: T[];
  source: ContentSource;
}

// Built-in sample items the site has always hidden. Content managed in the
// dashboard is never hidden: admins decide what to publish.
const HIDDEN_FALLBACK_OPPORTUNITY_TYPES = new Set(['conference', 'fellowship', 'exchange']);
const HIDDEN_FALLBACK_BLOG_CATEGORIES = new Set(['job search', 'conference alerts']);

export const visibleFallbackOpportunities = fallbackOpportunities.filter(
  (item) => !HIDDEN_FALLBACK_OPPORTUNITY_TYPES.has(item.type.trim().toLowerCase())
);
export const visibleFallbackBlogPosts = fallbackBlogPosts.filter(
  (item) => !HIDDEN_FALLBACK_BLOG_CATEGORIES.has(item.category.trim().toLowerCase())
);

const OPPORTUNITY_LIST_COLUMNS =
  'id, slug, title, type, organization, deadline, deadline_note, description, external_url, image_url, featured, status, published_at';
const BLOG_LIST_COLUMNS =
  'id, slug, title, category, excerpt, content, cover_image_url, author_name, status, published_at';

type OpportunityListRow = Omit<OpportunityRow, 'details' | 'created_at' | 'updated_at'> & { details?: string };
type BlogListRow = Omit<BlogPostRow, 'created_at' | 'updated_at'>;

export function mapOpportunityRow(row: OpportunityListRow): Opportunity {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    title: row.title,
    organization: row.organization,
    deadline: formatDeadline(row.deadline, row.deadline_note),
    description: row.description,
    details: row.details,
    applyUrl: row.external_url ?? undefined,
    image: row.image_url ?? undefined,
    featured: row.featured,
    isDraft: row.status !== 'published',
  };
}

export function mapBlogPostRow(row: BlogListRow): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    image: row.cover_image_url || '/assets/featured-article.jpg',
    category: row.category,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    author: row.author_name ?? undefined,
    date: formatLongDate(row.published_at),
    readTime: estimateReadTime(stripHtml(row.content || row.excerpt)),
    isDraft: row.status !== 'published',
  };
}

export async function fetchPublishedOpportunities(): Promise<ContentResult<Opportunity>> {
  const supabase = await getClient();
  if (!supabase) {
    return { items: visibleFallbackOpportunities, source: 'fallback' };
  }

  const { data, error } = await supabase
    .from('opportunities')
    .select(OPPORTUNITY_LIST_COLUMNS)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(500);

  if (error) {
    console.error('Unable to load opportunities. Showing built-in content instead.', error);
    return { items: visibleFallbackOpportunities, source: 'fallback' };
  }

  return { items: (data as OpportunityListRow[]).map(mapOpportunityRow), source: 'live' };
}

/** Featured items first, then the newest, for the homepage. */
export async function fetchFeaturedOpportunities(limit = 3): Promise<ContentResult<Opportunity>> {
  const supabase = await getClient();
  if (!supabase) {
    return { items: visibleFallbackOpportunities.slice(0, limit), source: 'fallback' };
  }

  const { data, error } = await supabase
    .from('opportunities')
    .select(OPPORTUNITY_LIST_COLUMNS)
    .eq('status', 'published')
    .order('featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Unable to load featured opportunities. Showing built-in content instead.', error);
    return { items: visibleFallbackOpportunities.slice(0, limit), source: 'fallback' };
  }

  return { items: (data as OpportunityListRow[]).map(mapOpportunityRow), source: 'live' };
}

/**
 * Loads one opportunity by slug. Visitors only ever receive published items;
 * a signed-in admin also receives drafts (Row Level Security), which lets the
 * dashboard's "Preview" link work.
 */
export async function fetchOpportunityBySlug(slug: string): Promise<Opportunity | null> {
  const supabase = await getClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('opportunities')
    .select(`${OPPORTUNITY_LIST_COLUMNS}, details`)
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapOpportunityRow(data as OpportunityListRow) : null;
}

export async function fetchPublishedBlogPosts(): Promise<ContentResult<BlogPost>> {
  const supabase = await getClient();
  if (!supabase) {
    return { items: visibleFallbackBlogPosts, source: 'fallback' };
  }

  const { data, error } = await supabase
    .from('blog_posts')
    .select(BLOG_LIST_COLUMNS)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(500);

  if (error) {
    console.error('Unable to load blog posts. Showing built-in content instead.', error);
    return { items: visibleFallbackBlogPosts, source: 'fallback' };
  }

  return { items: (data as BlogListRow[]).map(mapBlogPostRow), source: 'live' };
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await getClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.from('blog_posts').select(BLOG_LIST_COLUMNS).eq('slug', slug).maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapBlogPostRow(data as BlogListRow) : null;
}
