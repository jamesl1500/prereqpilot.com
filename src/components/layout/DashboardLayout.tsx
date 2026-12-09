import type { User } from '@supabase/supabase-js';
import Header from '@/components/Header';
import { AuthFooter } from '@/components/AuthFooter';
import AuthenticatedProviders from '@/components/shared/AuthenticatedProviders';
import AIAdvisorWidget from '@/components/shared/AIAdvisorWidget';

interface DashboardLayoutProps {
  user?: User;
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <AuthenticatedProviders>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />
        <main id="main-content" style={{ flex: 1, paddingTop: 'var(--header-height)' }}>{children}</main>
        <AuthFooter />
        <AIAdvisorWidget />
      </div>
    </AuthenticatedProviders>
  );
}
