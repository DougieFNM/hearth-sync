import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { name, parentId, sortOrder } = body;

        const data: any = {};
        if (name !== undefined) data.name = name;
        if (parentId !== undefined) data.parentId = parentId;
        if (sortOrder !== undefined) data.sortOrder = sortOrder;

        const updatedCategory = await prisma.productCategory.update({
            where: { id: params.id },
            data,
        });

        return NextResponse.json({ data: updatedCategory });
    } catch (error: any) {
        console.error('Failed to update category:', error);
        return NextResponse.json({ error: error.message || 'Failed to update category' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        await prisma.productCategory.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Failed to delete category:', error);
        return NextResponse.json({ error: error.message || 'Failed to delete category' }, { status: 500 });
    }
}
