import { Link } from 'react-router-dom';
import { FilePlus2, FileText, PencilLine, Plus, Trophy } from 'lucide-react';
import { getDashboardStats, getRecentItems } from '@/admin/api';
import { useAuth } from '@/admin/auth-context';
import { AdminSpinner, Card, PageHeader, StatusBadge } from '@/admin/ui';
import { useLoader } from '@/admin/useLoader';
import { formatShortDateTime } from '@/lib/format';

function StatTile({ label, value, to, tone }: { label: string; value: number | undefined; to: string; tone: 'blue' | 'amber' }) {
  return (
    <Link to={to} className="group rounded-2xl border border-gsc-border-gray bg-white p-5 transition-all hover:border-gsc-blue hover:shadow-[0_4px_20px_rgba(39,51,173,0.1)]">
      <p className="font-inter text-xs font-semibold uppercase tracking-wide text-gsc-medium-gray">{label}</p>
      <p className={`mt-2 font-montserrat text-3xl font-bold ${tone === 'blue' ? 'text-gsc-blue' : 'text-amber-600'}`}>
        {value ?? '–'}
      </p>
    </Link>
  );
}

export default function DashboardPage() {
  const { email } = useAuth();
  const stats = useLoader(getDashboardStats, 'stats');
  const recent = useLoader(() => getRecentItems(8), 'recent');

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={email ? `Welcome back, ${email}.` : undefined}
        actions={
          <>
            <Link to="/admin/opportunities/new" className="admin-btn-primary">
              <Plus className="h-4 w-4" /> New opportunity
            </Link>
            <Link to="/admin/blog/new" className="admin-btn-secondary">
              <FilePlus2 className="h-4 w-4" /> New blog post
            </Link>
          </>
        }
      />

      {stats.error && (
        <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-inter text-sm text-red-700" role="alert">
          {stats.error}
        </p>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Published opportunities" value={stats.data?.opportunities.published} to="/admin/opportunities?status=published" tone="blue" />
        <StatTile label="Draft opportunities" value={stats.data?.opportunities.draft} to="/admin/opportunities?status=draft" tone="amber" />
        <StatTile label="Published posts" value={stats.data?.blogPosts.published} to="/admin/blog?status=published" tone="blue" />
        <StatTile label="Draft posts" value={stats.data?.blogPosts.draft} to="/admin/blog?status=draft" tone="amber" />
      </div>

      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-gsc-border-gray px-6 py-4">
          <h2 className="text-base">Recently edited</h2>
        </div>
        {recent.loading && !recent.data ? (
          <AdminSpinner />
        ) : recent.error ? (
          <p className="px-6 py-8 font-inter text-sm text-red-700">{recent.error}</p>
        ) : recent.data && recent.data.length > 0 ? (
          <ul className="divide-y divide-gsc-border-gray">
            {recent.data.map((item) => (
              <li key={`${item.kind}-${item.id}`}>
                <Link
                  to={item.kind === 'opportunity' ? `/admin/opportunities/${item.id}` : `/admin/blog/${item.id}`}
                  className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-gsc-light-blue/50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gsc-light-blue text-gsc-blue">
                    {item.kind === 'opportunity' ? <Trophy className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-inter text-sm font-semibold text-gsc-dark-gray">{item.title}</span>
                    <span className="block font-inter text-xs text-gsc-medium-gray">
                      {item.kind === 'opportunity' ? 'Opportunity' : 'Blog post'} · edited {formatShortDateTime(item.updated_at)}
                    </span>
                  </span>
                  <StatusBadge status={item.status} />
                  <PencilLine className="hidden h-4 w-4 text-gsc-medium-gray sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-6 py-10 text-center font-inter text-sm text-gsc-medium-gray">
            Nothing here yet. Create your first opportunity or blog post.
          </p>
        )}
      </Card>
    </>
  );
}
