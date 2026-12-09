'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import styles from '@/styles/modules/components/Header.module.scss';
import { NavLink } from '@/types/shared/header';

const PRIMARY_LINKS: NavLink[] = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/classes', label: 'Classes' },
    { href: '/programs', label: 'Programs' },
    { href: '/roadmap', label: 'Roadmap' },
    { href: '/applications', label: 'Applications' },
    { href: '/scenarios', label: 'Scenarios' },
];

const MORE_LINKS: NavLink[] = [
    { href: '/transcript', label: 'Transcript' },
    { href: '/plans', label: 'Plans' },
    { href: '/institutions', label: 'Institutions' },
    { href: '/settings', label: 'Settings' },
];

export default function Header() {
    const router = useRouter();
    const pathname = usePathname() ?? '';
    const [moreOpen, setMoreOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const closeMenus = () => {
        setMoreOpen(false);
        setMobileOpen(false);
    };

    const handleLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
            });

            if (response.ok) {
                router.push('/');
                router.refresh();
            }
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const renderLink = (link: NavLink, className: string) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
            <Link
                key={link.href}
                href={link.href}
                className={`${className} ${active ? styles.active : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={closeMenus}
            >
                {link.label}
            </Link>
        );
    };

    return (
        <header className={styles.header}>
            <a href="#main-content" className="skip-link">Skip to content</a>
            <div className={styles.container}>
                <Link href="/dashboard" className={styles.logo}>
                    <Image src="/primary_logo.png" alt="" width={32} height={32} className={styles.logoImage} />
                    <span>PrereqPilot</span>
                </Link>

                <nav className={`${styles.nav} ${mobileOpen ? styles.navOpen : ''}`} aria-label="Main">
                    {PRIMARY_LINKS.map((link) => renderLink(link, styles.navLink))}

                    <div
                        className={styles.dropdown}
                        onMouseEnter={() => setMoreOpen(true)}
                        onMouseLeave={() => setMoreOpen(false)}
                    >
                        <button
                            type="button"
                            className={styles.dropdownTrigger}
                            aria-expanded={moreOpen}
                            onClick={() => setMoreOpen(true)}
                        >
                            More
                            <ChevronDown size={16} />
                        </button>
                        <div className={`${styles.dropdownMenu} ${moreOpen ? styles.dropdownMenuOpen : ''}`}>
                            {(moreOpen || mobileOpen) && MORE_LINKS.map((link) => renderLink(link, styles.dropdownItem))}
                        </div>
                    </div>

                    <button type="button" onClick={handleLogout} className={styles.actionLink}>
                        Logout
                    </button>
                </nav>

                <button
                    type="button"
                    className={styles.menuButton}
                    onClick={() => setMobileOpen((open) => !open)}
                    aria-label="Toggle menu"
                    aria-expanded={mobileOpen}
                >
                    {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>
        </header>
    );
}
