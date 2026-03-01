import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

function slugify(text: string) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, parentId, sortOrder } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const slug = slugify(name);

        const newCategory = await prisma.productCategory.create({
            data: {
                name,
                slug,
                parentId: parentId || null,
                sortOrder: sortOrder || 0
            }
        });

        return NextResponse.json({ data: newCategory });
    } catch (error: any) {
        console.error('Failed to create category:', error);
        return NextResponse.json({ error: error.message || 'Failed to create category' }, { status: 500 });
    }
}
