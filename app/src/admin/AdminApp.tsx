import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import AdminLayout from '@/admin/AdminLayout';
import { AuthProvider, RequireAdmin } from '@/admin/auth';
import LoginPage from '@/admin/pages/LoginPage';
import ForgotPasswordPage from '@/admin/pages/ForgotPasswordPage';
import UpdatePasswordPage from '@/admin/pages/UpdatePasswordPage';
import DashboardPage from '@/admin/pages/DashboardPage';
import OpportunitiesPage from '@/admin/pages/OpportunitiesPage';
import OpportunityEditorPage from '@/admin/pages/OpportunityEditorPage';
import BlogPostsPage from '@/admin/pages/BlogPostsPage';
import BlogPostEditorPage from '@/admin/pages/BlogPostEditorPage';

/** Keeps the admin area out of search engines (also set as a header in vercel.json). */
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = 'Admin | Global Services Consult';
    return () => {
      meta.remove();
      document.title = previousTitle;
    };
  }, []);
}

export default function AdminApp() {
  useNoIndex();

  return (
    <AuthProvider>
      <Toaster position="bottom-right" richColors closeButton />
      <Routes>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin/update-password" element={<UpdatePasswordPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="opportunities" element={<OpportunitiesPage />} />
          <Route path="opportunities/new" element={<OpportunityEditorPage />} />
          <Route path="opportunities/:id" element={<OpportunityEditorPage />} />
          <Route path="blog" element={<BlogPostsPage />} />
          <Route path="blog/new" element={<BlogPostEditorPage />} />
          <Route path="blog/:id" element={<BlogPostEditorPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
