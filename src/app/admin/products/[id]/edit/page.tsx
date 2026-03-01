import prisma from '@/lib/db';
import { notFound } from 'next/navigation';
import EditProductClient from './EditProductClient';

export default async function EditProductPage({ params }: { params: { id: string } }) {
    const product = await prisma.product.findUnique({
        where: { id: params.id },
        include: {
            images: { orderBy: { sortOrder: 'asc' } },
            documents: true,
            categories: true,
        }
    });

    const allCategories = await prisma.productCategory.findMany({
        orderBy: [{ parentId: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }]
    });

    const fuelTypes = await prisma.fuelType.findMany({ orderBy: { name: 'asc' } });
    const productTypes = await prisma.productType.findMany({ orderBy: { name: 'asc' } });

    if (!product) {
        notFound();
    }

    return (
        <div className="max-w-4xl mx-auto app-content" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', margin: '0 auto' }}>
            <div className="page-header pb-6 border-b border-[var(--color-border)]">
                <div>
                    <h2 className="page-title">Edit {product.name}</h2>
                    <p className="page-subtitle">Update product details below</p>
                </div>
            </div>
            <EditProductClient product={product} allCategories={allCategories} fuelTypes={fuelTypes} productTypes={productTypes} />
        </div>
    );
}
