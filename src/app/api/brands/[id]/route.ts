import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { name, website, logoUrl, brandSku, isActive } = body;

        const data: any = {};
        if (name !== undefined) data.name = name;
        if (website !== undefined) data.website = website || null;
        if (logoUrl !== undefined) data.logoUrl = logoUrl || null;
        if (brandSku !== undefined) data.brandSku = brandSku || null;
        if (isActive !== undefined) data.isActive = isActive;

        const updatedBrand = await prisma.brand.update({
            where: { id: params.id },
            data,
        });

        return NextResponse.json({ data: updatedBrand });
    } catch (error: any) {
        console.error('Failed to update brand:', error);
        return NextResponse.json({ error: error.message || 'Failed to update brand' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        await prisma.brand.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Failed to delete brand:', error);
        return NextResponse.json({ error: error.message || 'Failed to delete brand' }, { status: 500 });
    }
}
