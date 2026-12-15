import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { deleteOpportunity, listOpportunities, setOpportunityStatus } from '@/admin/api';
import { ContentList, type ListItem } from '@/admin/ContentList';
import { PageHeader } from '@/admin/ui';
import { useLoader } from '@/admin/useLoader';
import { formatDeadline } from '@/lib/format';
import type { OpportunityRow } from '@/types/content';

function toListItem(row: OpportunityRow): ListItem {
  return {
    id: row.id,
    title: row.title,
    featured: row.featured,
    slug: row.slug,
    status: row.status,
    updated_at: row.updated_at,
    subtitle: `${row.organization} · ${formatDeadline(row.deadline, row.deadline_note)}`,
    label: row.type,
    searchText: `${row.title} ${row.organization} ${row.type} ${row.description}`,
  };
}

export default function OpportunitiesPage() {
  const { data, loading, error, setData } = useLoader(listOpportunities, 'opportunities');

  return (
    <>
      <PageHeader
        title="Opportunities"
        description="Scholarships, courses, internships and programs shown on the Opportunities page. ★ = featured on the homepage."
        actions={
          <Link to="/admin/opportunities/new" className="admin-btn-primary">
            <Plus className="h-4 w-4" /> New opportunity
          </Link>
        }
      />
      <ContentList
        items={data?.map(toListItem)}
        loading={loading}
        error={error}
        labelHeading="Type"
        editPath={(id) => `/admin/opportunities/${id}`}
        publicPath={(slug) => `/opportunities/${slug}`}
        emptyMessage={
          <>
            No opportunities yet.{' '}
            <Link to="/admin/opportunities/new" className="font-semibold text-gsc-blue hover:text-gsc-orange">Create the first one</Link>.
          </>
        }
        onToggleStatus={async (item) => {
          const updated = await setOpportunityStatus(item.id, item.status === 'published' ? 'draft' : 'published');
          setData((rows) => (rows ?? []).map((row) => (row.id === updated.id ? updated : row)));
        }}
        onDelete={async (item) => {
          await deleteOpportunity(item.id);
          setData((rows) => (rows ?? []).filter((row) => row.id !== item.id));
        }}
      />
    </>
  );
}
