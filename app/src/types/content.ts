// Row shapes of the Supabase content tables (see supabase/migrations).

export type ContentStatus = 'draft' | 'published';

// Keep these lists in sync with the check constraints in
// supabase/migrations/20261215010000_fixed_categories.sql.
export const OPPORTUNITY_TYPES = [
  'Scholarship',
  'Course',
  'Internship',
  'Fellowship',
  'Conference',
  'Exchange',
  'Job',
] as const;

export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export interface OpportunityRow {
  id: string;
  slug: string;
  title: string;
  type: OpportunityType;
  organization: string;
  deadline: string | null; // YYYY-MM-DD
  deadline_note: string | null;
  description: string;
  details: string;
  external_url: string | null;
  image_url: string | null;
  featured: boolean;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type OpportunityInput = Pick<
  OpportunityRow,
  | 'slug'
  | 'title'
  | 'type'
  | 'organization'
  | 'deadline'
  | 'deadline_note'
  | 'description'
  | 'details'
  | 'external_url'
  | 'image_url'
  | 'featured'
  | 'status'
>;

export interface BlogPostRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  author_name: string | null;
  status: ContentStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type BlogPostInput = Pick<
  BlogPostRow,
  'slug' | 'title' | 'category' | 'excerpt' | 'content' | 'cover_image_url' | 'author_name' | 'status'
>;

export const BLOG_CATEGORIES = ['Visa Tips', 'Scholarship Updates', 'Study Abroad', 'Travel Advice'] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
