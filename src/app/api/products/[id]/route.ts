import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import DOMPurify from 'isomorphic-dompurify';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { name, shortDescription, description, categoryIds, ...otherOptions } = body;

        const data: any = { ...otherOptions };

        console.log("Incoming PATCH body:", body);

        // Convert empty string properties to null

        if (data.modelNumber === "") data.modelNumber = null;
        if (data.sku === "") data.sku = null;
        if (data.ventingType === "") data.ventingType = null;

        if (name !== undefined) data.name = DOMPurify.sanitize(name);
        if (shortDescription !== undefined) data.shortDescription = DOMPurify.sanitize(shortDescription);
        if (description !== undefined) data.description = DOMPurify.sanitize(description);

        if (Array.isArray(categoryIds)) {
            data.categories = {
                set: categoryIds.map((id: string) => ({ id }))
            };
        }
        if (Array.isArray(data.fuelTypeIds)) {
            data.fuelTypes = {
                set: data.fuelTypeIds.map((id: string) => ({ id }))
            };
            delete data.fuelTypeIds;
        }
        if (Array.isArray(data.productTypeIds)) {
            data.productTypes = {
                set: data.productTypeIds.map((id: string) => ({ id }))
            };
            delete data.productTypeIds;
        }

        console.log("Data to update:", data);

        const updatedProduct = await prisma.product.update({
            where: { id: params.id },
            data,
        });

        console.log("Updated product in DB:", updatedProduct.id);

        return NextResponse.json({ data: updatedProduct });
    } catch (error) {
        console.error('Failed to update product', error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}
