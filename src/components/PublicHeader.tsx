'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import styles from '@/styles/modules/components/public-header.module.scss';

import type { User } from '@supabase/supabase-js';

interface PublicHeaderProps {
  user?: User | null;
}

const PRIMARY_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/tools', label: 'Free tools' },
  { href: '/pathways', label: 'Pathways' },
  { href: '/guides', label: 'Guides' },
];

const RESOURCE_LINKS = [
  { href: '/explore-programs', label: 'Explore programs' },
  { href: '/faq', label: 'FAQ' },
  { href: '/forinstitutions', label: 'For institutions' },
  { href: '/about', label: 'About' },
  { href: '/help', label: 'Help' },
  { href: '/contact', label: 'Contact' },
];

export default function PublicHeader({ user }: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const resourcesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (resourcesRef.current && !resourcesRef.current.contains(event.target as Node)) {
        setResourcesOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const close = () => {
    setMobileOpen(false);
    setResourcesOpen(false);
  };

  const account = user ? (
    <>
      <Link href="/dashboard" className={styles.dashboardButton} onClick={close}>
        Dashboard
      </Link>
      <form action="/auth/signout" method="post">
        <button type="submit" className={styles.signOutButton}>
          Sign Out
        </button>
      </form>
    </>
  ) : (
    <>
      <Link href="/login" className={styles.signInLink} onClick={close}>
        Sign In
      </Link>
      <Link href="/signup" className={styles.signupButton} onClick={close}>
        Get Started
      </Link>
    </>
  );

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <Image src="/primary_logo.png" alt="" width={32} height={32} className={styles.logoImage} />
          <span>PrereqPilot</span>
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {PRIMARY_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </Link>
          ))}
          <div className={styles.navDropdown} ref={resourcesRef}>
            <button
              type="button"
              className={styles.navDropdownToggle}
              onClick={() => setResourcesOpen((prev) => !prev)}
              aria-expanded={resourcesOpen}
            >
              Resources
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            {resourcesOpen && (
              <div className={styles.navDropdownMenu}>
                {RESOURCE_LINKS.map((link) => (
                  <Link key={link.href} href={link.href} className={styles.navDropdownLink} onClick={close}>
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className={styles.actions}>{account}</div>

        <button
          type="button"
          className={styles.mobileMenuButton}
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className={styles.mobileMenu}>
          {[...PRIMARY_LINKS, { href: '/demo', label: 'Try the demo' }, ...RESOURCE_LINKS].map((link) => (
            <Link key={link.href} href={link.href} className={styles.mobileNavLink} onClick={close}>
              {link.label}
            </Link>
          ))}
          <div className={styles.mobileActions}>{account}</div>
        </div>
      )}
    </header>
  );
}
