import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireAuthContext } from '@/lib/auth';
import Note from '@/models/Note';
import Board from '@/models/Board';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function PATCH(request: Request, context: any) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const params = await context.params;
        const body = await request.json();
        await dbConnect();

        const existingNote = await Note.findById(params.id);
        if (!existingNote) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        const board = await Board.findById(existingNote.boardId);
        if (!board || !authContext.workspaces.some((workspace) => workspace.id === board.workspaceId.toString())) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        const updatedNote = await Note.findByIdAndUpdate(
            params.id,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!updatedNote) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        return NextResponse.json(updatedNote);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to update note' }, { status: 500 });
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function DELETE(request: Request, context: any) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const params = await context.params;
        await dbConnect();

        const existingNote = await Note.findById(params.id);
        if (!existingNote) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        const board = await Board.findById(existingNote.boardId);
        if (!board || !authContext.workspaces.some((workspace) => workspace.id === board.workspaceId.toString())) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        const deletedNote = await Note.findByIdAndDelete(params.id);

        if (!deletedNote) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
    }
}
