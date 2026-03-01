'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
    {
        section: 'Overview',
        links: [
            { href: '/admin', label: 'Dashboard', icon: '📊' },
        ],
    },
    {
        section: 'Catalog',
        links: [
            { href: '/admin/manufacturers', label: 'Manufacturers', icon: '🏭' },
            { href: '/admin/products', label: 'Products', icon: '🔥' },
            { href: '/admin/categories', label: 'Taxonomy', icon: '📁' },
        ],
    },
    {
        section: 'Data Pipeline',
        links: [
            { href: '/admin/scraper', label: 'Scraper Jobs', icon: '🤖' },
            { href: '/admin/audit', label: 'Audit Log', icon: '📝' },
            { href: '/admin/data-actualization', label: 'Data Actualization', icon: '✨' },
        ],
    },
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="app-layout">
            <aside className="app-sidebar">
                <div className="sidebar-logo">
                    <span style={{ fontSize: '1.5rem' }}>🔥</span>
                    <h1>HearthSync</h1>
                </div>
                <nav className="sidebar-nav">
                    {NAV_ITEMS.map((section) => (
                        <div key={section.section}>
                            <div className="sidebar-nav-section">{section.section}</div>
                            {section.links.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={
                                        pathname === link.href
                                            ? 'active'
                                            : ''
                                    }
                                >
                                    <span>{link.icon}</span>
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>
                <div
                    style={{
                        padding: 'var(--space-4)',
                        borderTop: '1px solid var(--color-border)',
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--color-text-muted)',
                    }}
                >
                    HearthSync v0.1.0
                </div>
            </aside>

            <main className="app-main">
                <header className="app-header">
                    <div className="search-bar">
                        <span className="search-icon">🔍</span>
                        <input type="text" placeholder="Search products, brands..." />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                        <span style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                            Admin
                        </span>
                    </div>
                </header>
                <div className="app-content">{children}</div>
            </main>
        </div>
    );
}
