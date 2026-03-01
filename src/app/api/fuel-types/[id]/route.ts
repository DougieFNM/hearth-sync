import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const body = await request.json();
        const { name } = body;

        const data: any = {};
        if (name !== undefined) data.name = name;

        const updatedType = await prisma.fuelType.update({
            where: { id: params.id },
            data,
        });

        return NextResponse.json({ data: updatedType });
    } catch (error: any) {
        console.error('Failed to update fuel type:', error);
        return NextResponse.json({ error: error.message || 'Failed to update fuel type' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        await prisma.fuelType.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Failed to delete fuel type:', error);
        return NextResponse.json({ error: error.message || 'Failed to delete fuel type' }, { status: 500 });
    }
}
