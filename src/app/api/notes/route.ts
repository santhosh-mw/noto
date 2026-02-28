import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireAuthContext } from '@/lib/auth';
import Note from '@/models/Note';
import Board from '@/models/Board';

export async function GET(request: Request) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const boardId = searchParams.get('boardId');

        if (!boardId) {
            return NextResponse.json([]);
        }

        const board = await Board.findById(boardId);
        if (!board || !authContext.workspaces.some((workspace) => workspace.id === board.workspaceId.toString())) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        const query = { boardId };
        const notes = await Note.find(query).sort({ status: 1, laneOrder: 1, updatedAt: -1, createdAt: -1 });
        return NextResponse.json(notes);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const body = await request.json();
        await dbConnect();

        const boardId = body.boardId;
        if (!boardId) {
            return NextResponse.json({ error: 'boardId is required' }, { status: 400 });
        }

        const board = await Board.findById(boardId);
        if (!board || !authContext.workspaces.some((workspace) => workspace.id === board.workspaceId.toString())) {
            return NextResponse.json({ error: 'Board not found' }, { status: 404 });
        }

        const newNote = await Note.create({
            boardId,
            title: body.title || 'New Note',
            description: body.description || '',
            status: body.status || 'Backlog',
            laneOrder: typeof body.laneOrder === 'number' ? body.laneOrder : 0,
            priority: body.priority || 'Medium',
            color: body.color || 'bg-yellow-100',
            assignee: body.assignee || 'Unassigned',
            dueDate: body.dueDate || null,
            labels: Array.isArray(body.labels) ? body.labels : [],
            checklist: Array.isArray(body.checklist) ? body.checklist : [],
            position: body.position || { x: Math.floor(Math.random() * 80) + 60, y: Math.floor(Math.random() * 80) + 60 },
        });

        return NextResponse.json(newNote, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
    }
}
