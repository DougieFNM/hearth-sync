import prisma from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import EditScraperClient from './EditScraperClient';

export default async function ScraperConfigPage({ params }: { params: { id: string } }) {
    const isNew = params.id === 'new';

    let config = null;
    if (!isNew) {
        config = await prisma.scraperConfig.findUnique({
            where: { id: params.id },
            include: {
                brand: { select: { name: true } },
                defaultCategories: true
            }
        });

        if (!config) return notFound();
    }

    const allCategories = await prisma.productCategory.findMany({
        orderBy: [{ parentId: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }]
    });

    const allBrands = await prisma.brand.findMany({
        orderBy: { name: 'asc' }
    });

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="page-header pb-6 border-b border-[var(--color-border)]">
                <div>
                    <Link href="/admin/scraper" className="text-sm text-[var(--color-text-muted)] mb-2 block">← Back to Scrapers</Link>
                    <h2 className="text-2xl font-bold">{isNew ? 'New Scraper Configuration' : `${config?.brand.name} Scraper Configuration`}</h2>
                    <p className="text-[var(--color-text-secondary)] mt-1">{isNew ? 'Create a new ingestion configuration' : 'Manage ingestion settings and default category mappings'}</p>
                </div>
            </div>

            <EditScraperClient config={config} allCategories={allCategories} allBrands={allBrands} isNew={isNew} />
        </div>
    );
}
