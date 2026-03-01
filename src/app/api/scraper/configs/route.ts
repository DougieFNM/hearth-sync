import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { brandId, type, baseUrl, syncFrequency, isActive, notes, config, defaultCategoryIds } = body;

        if (!brandId) {
            return NextResponse.json({ error: 'Brand ID is required' }, { status: 400 });
        }

        const data: any = {
            brandId,
            type: type || 'PRODUCT_LIST',
            isActive: isActive ?? false,
            syncFrequency: syncFrequency || 'weekly',
            config: config || {},
        };

        if (baseUrl) data.baseUrl = baseUrl;
        if (notes) data.notes = notes;

        if (Array.isArray(defaultCategoryIds) && defaultCategoryIds.length > 0) {
            data.defaultCategories = {
                connect: defaultCategoryIds.map((id: string) => ({ id }))
            };
        }

        const newConfig = await prisma.scraperConfig.create({
            data,
        });

        return NextResponse.json({ data: newConfig }, { status: 201 });
    } catch (error: any) {
        console.error('Failed to create scraper config:', error);
        return NextResponse.json({ error: error.message || 'Failed to create config' }, { status: 500 });
    }
}
