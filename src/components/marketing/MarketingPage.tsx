import Link from 'next/link';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import JsonLd from '@/components/marketing/JsonLd';
import { breadcrumbSchema } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

interface MarketingPageProps {
  title: string;
  intro: string;
  eyebrow?: string;
  crumbs: { name: string; path: string }[];
  children: React.ReactNode;
}

export default function MarketingPage({ title, intro, eyebrow, crumbs, children }: MarketingPageProps) {
  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PublicHeader />
      <main id="main-content" className={styles.main}>
        <header className={styles.hero}>
          <nav aria-label="Breadcrumb">
            <ol className={styles.breadcrumbs}>
              <li><Link href="/">Home</Link></li>
              {crumbs.map((crumb, index) => (
                <li key={crumb.path}>
                  {index === crumbs.length - 1 ? (
                    <span aria-current="page">{crumb.name}</span>
                  ) : (
                    <Link href={crumb.path}>{crumb.name}</Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1>{title}</h1>
          <p className={styles.intro}>{intro}</p>
        </header>
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
