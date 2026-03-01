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
        const { name } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const slug = slugify(name);

        const newType = await prisma.productType.create({
            data: { name, slug }
        });

        return NextResponse.json({ data: newType });
    } catch (error: any) {
        console.error('Failed to create product type:', error);
        return NextResponse.json({ error: error.message || 'Failed to create product type' }, { status: 500 });
    }
}
