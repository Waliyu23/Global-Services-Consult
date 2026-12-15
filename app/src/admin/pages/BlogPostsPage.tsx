import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { deleteBlogPost, listBlogPosts, setBlogPostStatus } from '@/admin/api';
import { ContentList, type ListItem } from '@/admin/ContentList';
import { PageHeader } from '@/admin/ui';
import { useLoader } from '@/admin/useLoader';
import type { BlogPostRow } from '@/types/content';

function toListItem(row: BlogPostRow): ListItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    updated_at: row.updated_at,
    subtitle: row.excerpt,
    label: row.category,
    searchText: `${row.title} ${row.category} ${row.excerpt} ${row.author_name ?? ''}`,
  };
}

export default function BlogPostsPage() {
  const { data, loading, error, setData } = useLoader(listBlogPosts, 'blog-posts');

  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Articles shown on the Resources & Blog page. The newest published post is featured at the top."
        actions={
          <Link to="/admin/blog/new" className="admin-btn-primary">
            <Plus className="h-4 w-4" /> New blog post
          </Link>
        }
      />
      <ContentList
        items={data?.map(toListItem)}
        loading={loading}
        error={error}
        labelHeading="Category"
        editPath={(id) => `/admin/blog/${id}`}
        publicPath={(slug) => `/resources/${slug}`}
        emptyMessage={
          <>
            No blog posts yet.{' '}
            <Link to="/admin/blog/new" className="font-semibold text-gsc-blue hover:text-gsc-orange">Write the first one</Link>.
          </>
        }
        onToggleStatus={async (item) => {
          const updated = await setBlogPostStatus(item.id, item.status === 'published' ? 'draft' : 'published');
          setData((rows) => (rows ?? []).map((row) => (row.id === updated.id ? updated : row)));
        }}
        onDelete={async (item) => {
          await deleteBlogPost(item.id);
          setData((rows) => (rows ?? []).filter((row) => row.id !== item.id));
        }}
      />
    </>
  );
}
