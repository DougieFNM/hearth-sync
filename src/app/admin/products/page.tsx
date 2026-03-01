import prisma from '@/lib/db';
import Link from 'next/link';
import ProductsTableClient from './products-table-client';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';

async function getProducts(searchParams: Record<string, string | string[] | undefined>) {
    try {
        const pageStr = Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page;
        const page = parseInt(pageStr || '1');
        const limitStr = Array.isArray(searchParams.limit) ? searchParams.limit[0] : searchParams.limit;
        const limit = parseInt(limitStr || '25');
        const skip = (page - 1) * limit;

        const where: Record<string, unknown> = {};
        const brand = Array.isArray(searchParams.brand) ? searchParams.brand[0] : searchParams.brand;
        const status = Array.isArray(searchParams.status) ? searchParams.status[0] : searchParams.status;
        const fuel = Array.isArray(searchParams.fuel) ? searchParams.fuel[0] : searchParams.fuel;
        const productTypeId = Array.isArray(searchParams.productType) ? searchParams.productType[0] : searchParams.productType;
        const q = Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q;

        if (brand) where.brandId = brand;
        if (status) where.status = status;
        if (fuel) where.fuelTypes = { some: { id: fuel } };
        if (productTypeId) where.productTypes = { some: { id: productTypeId } };
        if (searchParams.category) {
            const categories = Array.isArray(searchParams.category)
                ? searchParams.category
                : typeof searchParams.category === 'string' && searchParams.category.includes(',')
                    ? searchParams.category.split(',')
                    : [searchParams.category as string];
            where.categories = { some: { id: { in: categories } } };
        }
        if (q) {
            where.OR = [
                { name: { contains: q, mode: 'insensitive' } },
                { modelNumber: { contains: q, mode: 'insensitive' } },
                { sku: { contains: q, mode: 'insensitive' } },
            ];
        }

        const [products, total, brands, categories, fuelTypes, productTypes] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: { updatedAt: 'desc' },
                include: {
                    brand: { select: { name: true, manufacturer: { select: { name: true } } } },
                    images: { where: { isPrimary: true }, take: 1 },
                    fuelTypes: { select: { name: true } },
                    productTypes: { select: { name: true } },
                    _count: { select: { specs: true, documents: true } },
                },
            }),
            prisma.product.count({ where }),
            prisma.brand.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
            prisma.productCategory.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
            prisma.fuelType.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
            prisma.productType.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
        ]);

        return { products, total, page, limit, totalPages: Math.ceil(total / limit), brands, categories, fuelTypes, productTypes };
    } catch {
        return { products: [], total: 0, page: 1, limit: 25, totalPages: 0, brands: [], categories: [], fuelTypes: [], productTypes: [] };
    }
}

export default async function ProductsPage({
    searchParams,
}: {
    searchParams: Record<string, string | string[] | undefined>;
}) {
    const { products, total, page, limit, totalPages, brands, categories, fuelTypes = [], productTypes = [] } = await getProducts(searchParams);

    // Ensure selectedCategories is an array
    const selectedCategories = searchParams.category
        ? (Array.isArray(searchParams.category)
            ? searchParams.category
            : typeof searchParams.category === 'string' && searchParams.category.includes(',')
                ? searchParams.category.split(',')
                : [searchParams.category as string])
        : [];

    return (
        <>
            <div className="page-header">
                <div>
                    <h2 className="page-title">Products</h2>
                    <p className="page-subtitle">
                        {total} products in the master catalog
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    <Link href="/admin/products/import" className="btn btn-primary text-sm">
                        + Bulk Import Products
                    </Link>
                </div>
            </div>

            {/* Filters Row */}
            <div
                style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    marginBottom: 'var(--space-6)',
                    flexWrap: 'wrap',
                }}
            >
                <form
                    style={{ display: 'flex', gap: 'var(--space-3)', flex: 1 }}
                >
                    <input
                        type="text"
                        name="q"
                        className="form-input"
                        placeholder="Search by name, model, or SKU..."
                        defaultValue={Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q}
                        style={{ maxWidth: '350px' }}
                    />
                    <select name="status" className="form-select" defaultValue={Array.isArray(searchParams.status) ? searchParams.status[0] : searchParams.status} style={{ maxWidth: '160px' }}>
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="DISCONTINUED">Discontinued</option>
                        <option value="COMING_SOON">Coming Soon</option>
                        <option value="DRAFT">Draft</option>
                    </select>
                    <select name="fuel" className="form-select" defaultValue={Array.isArray(searchParams.fuel) ? searchParams.fuel[0] : searchParams.fuel} style={{ maxWidth: '160px' }}>
                        <option value="">All Fuel Types</option>
                        {fuelTypes.map((ft: any) => (
                            <option key={ft.id} value={ft.id}>{ft.name}</option>
                        ))}
                    </select>

                    <select name="productType" className="form-select" defaultValue={Array.isArray(searchParams.productType) ? searchParams.productType[0] : searchParams.productType} style={{ maxWidth: '160px' }}>
                        <option value="">All Prod Types</option>
                        {productTypes.map((pt: any) => (
                            <option key={pt.id} value={pt.id}>{pt.name}</option>
                        ))}
                    </select>

                    <MultiSelectDropdown
                        options={categories}
                        initialSelected={selectedCategories}
                        name="category"
                        placeholder="All Categories"
                    />

                    <select name="limit" className="form-select" defaultValue={limit.toString()} style={{ maxWidth: '100px' }}>
                        <option value="10">10 per page</option>
                        <option value="25">25 per page</option>
                        <option value="50">50 per page</option>
                        <option value="100">100 per page</option>
                    </select>

                    <button type="submit" className="btn btn-secondary">
                        Filter
                    </button>
                    <Link href="/admin/products" className="btn btn-ghost" style={{ padding: 'var(--space-2) var(--space-3)' }}>
                        Clear
                    </Link>
                </form>
            </div>

            {/* Products Table */}
            <ProductsTableClient products={products} brands={brands} categories={categories} fuelTypes={fuelTypes} productTypes={productTypes} />

            {/* Pagination */}
            {totalPages > 1 && (
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 'var(--space-3)',
                        marginTop: 'var(--space-6)',
                    }}
                >
                    {page > 1 && (
                        <Link
                            href={`/admin/products?${new URLSearchParams(
                                Object.entries(searchParams).reduce((acc: any, [key, value]) => {
                                    if (Array.isArray(value)) value.forEach(v => acc.append(key, v));
                                    else if (value) acc.append(key, value as string);
                                    return acc;
                                }, new URLSearchParams([['page', (page - 1).toString()]]))).toString()
                                }`}
                            className="btn btn-secondary btn-sm"
                        >
                            ← Previous
                        </Link>
                    )}
                    <span
                        style={{
                            padding: 'var(--space-2) var(--space-4)',
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--color-text-muted)',
                        }}
                    >
                        Page {page} of {totalPages}
                    </span>
                    {page < totalPages && (
                        <Link
                            href={`/admin/products?${new URLSearchParams(
                                Object.entries(searchParams).reduce((acc: any, [key, value]) => {
                                    if (Array.isArray(value)) value.forEach(v => acc.append(key, v));
                                    else if (value) acc.append(key, value as string);
                                    return acc;
                                }, new URLSearchParams([['page', (page + 1).toString()]]))).toString()
                                }`}
                            className="btn btn-secondary btn-sm"
                        >
                            Next →
                        </Link>
                    )}
                </div>
            )}
        </>
    );
}
