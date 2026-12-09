import Link from 'next/link';
import Image from 'next/image';
import styles from '@/styles/modules/components/public-footer.module.scss';
import { APP_VERSION_STATUS, APP_VERSION } from '@/lib/config';
import { PATHWAYS } from '@/content/pathways';
import { TOOLS } from '@/content/tools';

const COLUMNS = [
  {
    heading: 'Free tools',
    links: TOOLS.map((tool) => ({ href: `/tools/${tool.slug}`, label: tool.shortName })),
  },
  {
    heading: 'Pathways',
    links: PATHWAYS.map((pathway) => ({ href: `/pathways/${pathway.slug}`, label: pathway.name })),
  },
  {
    heading: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/demo', label: 'Live demo' },
      { href: '/explore-programs', label: 'Explore programs' },
      { href: '/guides', label: 'Guides' },
      { href: '/forinstitutions', label: 'For institutions' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { href: '/about', label: 'About Us' },
      { href: '/faq', label: 'FAQ' },
      { href: '/help', label: 'Help Center' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
    ],
  },
];

export default function PublicFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.footerBrandColumn}>
          <div className={styles.footerBrand}>
            <Image src="/primary_logo.png" alt="" width={36} height={36} className={styles.footerLogo} />
            <p className={styles.footerTitle}>PrereqPilot</p>
          </div>
          <p className={styles.footerDescription}>
            Track prerequisites, understand your GPA and plan your path to graduate and health-professions programs.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.heading} className={styles.footerSection} aria-label={column.heading}>
            <h2 className={styles.footerHeading}>{column.heading}</h2>
            <ul className={styles.footerLinks}>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={styles.footerBottom}>
        <p>
          &copy; {new Date().getFullYear()} PrereqPilot {APP_VERSION_STATUS} ({APP_VERSION}). Created by{' '}
          <Link href="https://www.foundryframe.com">Foundry Frame</Link>
        </p>
        <p>
          PrereqPilot is a planning aid and is not affiliated with any application service or institution. Always confirm requirements with each program.
        </p>
      </div>
    </footer>
  );
}
