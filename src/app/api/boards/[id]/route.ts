import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireAuthContext } from '@/lib/auth';
import Board from '@/models/Board';
import Note from '@/models/Note';

interface RouteContext {
    params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const { id } = await context.params;
        await dbConnect();

        const board = await Board.findById(id);

        if (!board || !authContext.workspaces.some((workspace) => workspace.id === board.workspaceId.toString())) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        return NextResponse.json(board);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to fetch board' }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const { id } = await context.params;
        const body = await request.json();
        await dbConnect();

        const existingBoard = await Board.findById(id);
        if (!existingBoard || !authContext.workspaces.some((workspace) => workspace.id === existingBoard.workspaceId.toString())) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        const board = await Board.findByIdAndUpdate(
            id,
            {
                $set: {
                    ...(body.title !== undefined ? { title: body.title } : {}),
                    ...(body.description !== undefined ? { description: body.description } : {}),
                    ...(body.accent !== undefined ? { accent: body.accent } : {}),
                },
            },
            { new: true, runValidators: true }
        );

        if (!board) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        return NextResponse.json(board);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to update board' }, { status: 500 });
    }
}

export async function DELETE(_request: Request, context: RouteContext) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const { id } = await context.params;
        await dbConnect();

        const existingBoard = await Board.findById(id);
        if (!existingBoard || !authContext.workspaces.some((workspace) => workspace.id === existingBoard.workspaceId.toString())) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        const deletedBoard = await Board.findByIdAndDelete(id);

        if (!deletedBoard) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        await Note.deleteMany({ boardId: deletedBoard._id });

        return NextResponse.json({ message: 'Board deleted successfully' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to delete board' }, { status: 500 });
    }
}
