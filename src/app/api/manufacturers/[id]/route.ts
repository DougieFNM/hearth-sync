import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { name, website, country, description, logoUrl } = body;

        const data: any = {};
        if (name !== undefined) data.name = name;
        if (website !== undefined) data.website = website;
        if (country !== undefined) data.country = country;
        if (description !== undefined) data.description = description;
        if (logoUrl !== undefined) data.logoUrl = logoUrl;

        const manufacturer = await prisma.manufacturer.update({
            where: { id: params.id },
            data,
        });

        return NextResponse.json({ data: manufacturer });
    } catch (error: any) {
        console.error('Failed to update manufacturer:', error);
        return NextResponse.json({ error: error.message || 'Failed to update manufacturer' }, { status: 500 });
    }
}
