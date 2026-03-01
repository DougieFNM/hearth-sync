import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { baseUrl, syncFrequency, isActive, notes, config, defaultCategoryIds } = body;

        const data: any = {};
        if (baseUrl !== undefined) data.baseUrl = baseUrl;
        if (syncFrequency !== undefined) data.syncFrequency = syncFrequency;
        if (isActive !== undefined) data.isActive = isActive;
        if (notes !== undefined) data.notes = notes;
        if (config !== undefined) data.config = config;

        if (Array.isArray(defaultCategoryIds)) {
            data.defaultCategories = {
                set: defaultCategoryIds.map((id: string) => ({ id }))
            };
        }

        const updatedConfig = await prisma.scraperConfig.update({
            where: { id: params.id },
            data,
        });

        return NextResponse.json({ data: updatedConfig });
    } catch (error: any) {
        console.error('Failed to update scraper config:', error);
        return NextResponse.json({ error: error.message || 'Failed to update config' }, { status: 500 });
    }
}
