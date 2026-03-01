import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function DELETE(request: Request) {
    try {
        const { ids } = await request.json();

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });
        }

        const result = await prisma.product.deleteMany({
            where: {
                id: { in: ids },
            },
        });

        return NextResponse.json({ success: true, count: result.count });
    } catch (error: any) {
        console.error('Bulk delete error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const { ids, data } = await request.json();

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: 'No IDs provided' }, { status: 400 });
        }
        if (!data || Object.keys(data).length === 0) {
            return NextResponse.json({ error: 'No data provided' }, { status: 400 });
        }

        // If data includes relational updates (like categoryId), we can't use updateMany easily.
        // We will just do a transaction of individual updates to be safe with relations,
        // or updateMany for scalars and a loop for relations.

        let updatedCount = 0;

        if (data.categoryId || data.fuelTypeId || data.productTypeId) {
            // Updating a many-to-many relation requires individual updates
            const categoryId = data.categoryId;
            const fuelTypeId = data.fuelTypeId;
            const productTypeId = data.productTypeId;
            delete data.categoryId;
            delete data.fuelTypeId;
            delete data.productTypeId;

            const updates = ids.map((id: string) => prisma.product.update({
                where: { id },
                data: {
                    ...data, // apply any other scalar updates
                    ...(categoryId ? { categories: { set: [{ id: categoryId }] } } : {}),
                    ...(fuelTypeId ? { fuelTypes: { set: [{ id: fuelTypeId }] } } : {}),
                    ...(productTypeId ? { productTypes: { set: [{ id: productTypeId }] } } : {})
                }
            }));

            await prisma.$transaction(updates);
            updatedCount = ids.length;
        } else {
            // Safe to use updateMany for purely scalar fields (status, brandId, fuelType)
            const result = await prisma.product.updateMany({
                where: { id: { in: ids } },
                data,
            });
            updatedCount = result.count;
        }

        return NextResponse.json({ success: true, count: updatedCount });
    } catch (error: any) {
        console.error('Bulk update error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
