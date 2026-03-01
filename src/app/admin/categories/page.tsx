import prisma from '@/lib/db';
import Link from 'next/link';
import CategoriesClient from './CategoriesClient';
import SimpleTaxonomyClient from './SimpleTaxonomyClient';

export const dynamic = 'force-dynamic';

export default async function CategoriesPage({ searchParams }: { searchParams: { tab?: string } }) {
    const activeTab = searchParams.tab || 'categories';

    let content = null;

    if (activeTab === 'categories') {
        const categories = await prisma.productCategory.findMany({
            orderBy: [
                { parentId: 'asc' },
                { sortOrder: 'asc' },
                { name: 'asc' }
            ],
            include: {
                parent: true,
                _count: {
                    select: { products: true, children: true }
                }
            }
        });
        content = <CategoriesClient categories={categories} />;
    } else if (activeTab === 'fuel-types') {
        const fuelTypes = await prisma.fuelType.findMany({
            orderBy: [{ name: 'asc' }],
            include: { _count: { select: { products: true } } }
        });
        content = <SimpleTaxonomyClient items={fuelTypes} title="Fuel Type" apiUrlBase="/api/fuel-types" />;
    } else if (activeTab === 'product-types') {
        const productTypes = await prisma.productType.findMany({
            orderBy: [{ name: 'asc' }],
            include: { _count: { select: { products: true } } }
        });
        content = <SimpleTaxonomyClient items={productTypes} title="Product Type" apiUrlBase="/api/product-types" />;
    }

    return (
        <div className="space-y-6">
            <div className="page-header pb-6 border-b border-[var(--color-border)] mb-6 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold">Taxonomy Engine</h2>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Manage global hierarchies, variants, and product objects
                    </p>
                </div>
            </div>

            <div style={{
                display: 'flex',
                gap: 'var(--space-2)',
                padding: 'var(--space-1)',
                background: 'var(--color-bg-elevated)',
                borderRadius: 'var(--radius-lg)',
                marginBottom: 'var(--space-8)',
                width: 'fit-content',
                border: '1px solid var(--color-border)'
            }}>
                <Link
                    href="/admin/categories?tab=categories"
                    style={{
                        padding: 'var(--space-2) var(--space-5)',
                        fontSize: 'var(--font-size-sm)',
                        fontWeight: 600,
                        borderRadius: 'var(--radius-md)',
                        transition: 'all var(--transition-base)',
                        background: activeTab === 'categories' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'categories' ? 'white' : 'var(--color-text-secondary)',
                        boxShadow: activeTab === 'categories' ? 'var(--glass-shadow)' : 'none',
                    }}
                >
                    Product Categories
                </Link>
                <Link
                    href="/admin/categories?tab=fuel-types"
                    style={{
                        padding: 'var(--space-2) var(--space-5)',
                        fontSize: 'var(--font-size-sm)',
                        fontWeight: 600,
                        borderRadius: 'var(--radius-md)',
                        transition: 'all var(--transition-base)',
                        background: activeTab === 'fuel-types' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'fuel-types' ? 'white' : 'var(--color-text-secondary)',
                        boxShadow: activeTab === 'fuel-types' ? 'var(--glass-shadow)' : 'none',
                    }}
                >
                    Fuel Types
                </Link>
                <Link
                    href="/admin/categories?tab=product-types"
                    style={{
                        padding: 'var(--space-2) var(--space-5)',
                        fontSize: 'var(--font-size-sm)',
                        fontWeight: 600,
                        borderRadius: 'var(--radius-md)',
                        transition: 'all var(--transition-base)',
                        background: activeTab === 'product-types' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'product-types' ? 'white' : 'var(--color-text-secondary)',
                        boxShadow: activeTab === 'product-types' ? 'var(--glass-shadow)' : 'none',
                    }}
                >
                    Product Types
                </Link>
            </div>

            <div className="card" style={{ padding: '0', background: 'transparent', border: 'none', boxShadow: 'none' }}>
                {content}
            </div>
        </div>
    );
}
