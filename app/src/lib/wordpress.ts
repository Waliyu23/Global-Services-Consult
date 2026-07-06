import { blogPosts, type BlogPost } from '@/data/blog';
import { opportunities, type Opportunity } from '@/data/opportunities';

interface WpRenderedField {
  rendered?: string;
}

interface WpFeaturedMedia {
  source_url?: string;
}

interface WpTerm {
  name?: string;
  taxonomy?: string;
}

interface WpEmbedded {
  'wp:featuredmedia'?: WpFeaturedMedia[];
  'wp:term'?: WpTerm[][];
}

interface WpPost {
  id: number;
  date: string;
  link?: string;
  title?: WpRenderedField;
  excerpt?: WpRenderedField;
  content?: WpRenderedField;
  acf?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  _embedded?: WpEmbedded;
}

class WordPressRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const sanitizeBaseUrl = (url: string) => url.trim().replace(/\/+$/, '');
const sanitizeEndpoint = (endpoint: string) => endpoint.trim().replace(/^\/+|\/+$/g, '');

const WORDPRESS_SITE_URL = sanitizeBaseUrl(
  (import.meta.env.VITE_WORDPRESS_URL as string | undefined) ?? 'https://globalservicesconsult.com'
);

const WORDPRESS_API_BASE_URL = sanitizeBaseUrl(
  (import.meta.env.VITE_WORDPRESS_API_BASE_URL as string | undefined) ?? `${WORDPRESS_SITE_URL}/wp-json/wp/v2`
);

const RESOURCE_ENDPOINTS = [
  import.meta.env.VITE_WP_RESOURCES_POST_TYPE as string | undefined,
  'resources',
  'posts',
].filter(Boolean) as string[];

const OPPORTUNITY_ENDPOINTS = [
  import.meta.env.VITE_WP_OPPORTUNITIES_POST_TYPE as string | undefined,
  'opportunities',
  'opportunity',
].filter(Boolean) as string[];

const unique = <T,>(values: T[]) => Array.from(new Set(values));
const uniqueResourceEndpoints = unique(RESOURCE_ENDPOINTS.map(sanitizeEndpoint));
const uniqueOpportunityEndpoints = unique(OPPORTUNITY_ENDPOINTS.map(sanitizeEndpoint));

function decodeAndStripHtml(input?: string): string {
  if (!input) {
    return '';
  }

  const doc = new DOMParser().parseFromString(input, 'text/html');
  return doc.body.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

function parseDate(value: string): Date | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim();
  const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(normalized)
    ? new Date(`${normalized}T00:00:00`)
    : new Date(normalized);

  return Number.isNaN(dateValue.getTime()) ? null : dateValue;
}

function formatHumanDate(value: string): string {
  const parsed = parseDate(value);
  if (!parsed) {
    return value;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

function readAcfString(acf: Record<string, unknown> | undefined, keys: string[]): string | undefined {
  if (!acf) {
    return undefined;
  }

  for (const key of keys) {
    const value = acf[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function readMetaString(meta: Record<string, unknown> | undefined, keys: string[]): string | undefined {
  if (!meta) {
    return undefined;
  }

  for (const key of keys) {
    const value = meta[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function readPostFieldString(post: WpPost, keys: string[]): string | undefined {
  return readAcfString(post.acf, keys) ?? readMetaString(post.meta, keys);
}

function getTermNames(post: WpPost, taxonomy?: string): string[] {
  const termGroups = post._embedded?.['wp:term'] ?? [];
  const names = new Set<string>();

  for (const group of termGroups) {
    for (const term of group ?? []) {
      if (!term?.name) {
        continue;
      }

      if (!taxonomy || term.taxonomy === taxonomy) {
        names.add(term.name);
      }
    }
  }

  return [...names];
}

function getFeaturedImage(post: WpPost, fallbackImage: string): string {
  return post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? fallbackImage;
}

function getSafeExcerpt(post: WpPost, fallback: string): string {
  const excerpt = decodeAndStripHtml(post.excerpt?.rendered);
  if (excerpt) {
    return excerpt;
  }

  const content = decodeAndStripHtml(post.content?.rendered);
  if (content) {
    return content.slice(0, 180).trimEnd() + (content.length > 180 ? '...' : '');
  }

  return fallback;
}

async function fetchWordPressCollection<T>(
  endpoint: string,
  params: Record<string, string | number | undefined>
): Promise<T[]> {
  const url = new URL(`${WORDPRESS_API_BASE_URL}/${sanitizeEndpoint(endpoint)}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    const details = await response.text();
    throw new WordPressRequestError(response.status, details || response.statusText);
  }

  return response.json() as Promise<T[]>;
}

async function fetchFromFirstWorkingEndpoint<T>(
  endpoints: string[],
  params: Record<string, string | number | undefined>
): Promise<T[]> {
  let latestError: unknown;

  for (const endpoint of endpoints) {
    try {
      return await fetchWordPressCollection<T>(endpoint, params);
    } catch (error) {
      latestError = error;
      if (error instanceof WordPressRequestError && error.status === 404) {
        continue;
      }
      throw error;
    }
  }

  throw latestError ?? new Error('No working WordPress endpoint found.');
}

function mapOpportunity(post: WpPost): Opportunity {
  const type =
    readPostFieldString(post, ['type', 'opportunity_type', 'category']) ??
    getTermNames(post, 'category')[0] ??
    getTermNames(post)[0] ??
    'Opportunity';
  const organization =
    readPostFieldString(post, ['organization', 'organisation', 'provider', 'institution']) ??
    'Global Services Consult';
  const rawDeadline =
    readPostFieldString(post, ['deadline', 'application_deadline', 'deadline_text']) ?? '';
  const formattedDeadline = rawDeadline
    ? /^deadline:/i.test(rawDeadline)
      ? rawDeadline
      : `Deadline: ${formatHumanDate(rawDeadline)}`
    : 'Deadline: Rolling';

  return {
    id: post.id,
    type,
    title: decodeAndStripHtml(post.title?.rendered) || 'Untitled Opportunity',
    organization,
    deadline: formattedDeadline,
    description: getSafeExcerpt(post, 'No description available yet.'),
    link:
      readPostFieldString(post, ['external_url', 'opportunity_url', 'apply_url']) ??
      post.link ??
      undefined,
  };
}

function estimateReadTime(post: WpPost): string {
  const content = decodeAndStripHtml(post.content?.rendered);
  if (!content) {
    return '3 min read';
  }

  const words = content.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function mapResource(post: WpPost): BlogPost {
  const categories = getTermNames(post, 'category');
  const category = categories[0] ?? getTermNames(post)[0] ?? 'General';

  return {
    id: post.id,
    image: getFeaturedImage(post, '/assets/featured-article.jpg'),
    category,
    title: decodeAndStripHtml(post.title?.rendered) || 'Untitled Resource',
    excerpt: getSafeExcerpt(post, 'No excerpt available yet.'),
    date: formatHumanDate(post.date),
    link: post.link,
    readTime: estimateReadTime(post),
  };
}

export async function getWordPressOpportunities(): Promise<Opportunity[]> {
  try {
    const posts = await fetchFromFirstWorkingEndpoint<WpPost>(uniqueOpportunityEndpoints, {
      _embed: 1,
      per_page: 100,
      status: 'publish',
      orderby: 'date',
      order: 'desc',
    });

    const mapped = posts.map(mapOpportunity).filter((item) => item.title.trim().length > 0);
    return mapped.length > 0 ? mapped : opportunities;
  } catch (error) {
    console.error('Unable to load opportunities from WordPress. Falling back to static data.', error);
    return opportunities;
  }
}

export async function getWordPressResources(): Promise<BlogPost[]> {
  try {
    const posts = await fetchFromFirstWorkingEndpoint<WpPost>(uniqueResourceEndpoints, {
      _embed: 1,
      per_page: 100,
      status: 'publish',
      orderby: 'date',
      order: 'desc',
    });

    const mapped = posts.map(mapResource).filter((item) => item.title.trim().length > 0);
    return mapped.length > 0 ? mapped : blogPosts;
  } catch (error) {
    console.error('Unable to load resources from WordPress. Falling back to static data.', error);
    return blogPosts;
  }
}

export const wordpressConfig = {
  siteUrl: WORDPRESS_SITE_URL,
  apiBaseUrl: WORDPRESS_API_BASE_URL,
  opportunityEndpoints: uniqueOpportunityEndpoints,
  resourceEndpoints: uniqueResourceEndpoints,
};
