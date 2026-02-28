import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireAuthContext } from '@/lib/auth';
import Board from '@/models/Board';
import Workspace from '@/models/Workspace';

export async function GET(request: Request) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const workspaceId = searchParams.get('workspaceId') || authContext.currentWorkspace?.id;

        if (!workspaceId) {
            return NextResponse.json([]);
        }

        const workspace = authContext.workspaces.find((entry) => entry.id === workspaceId);
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const boards = await Board.find({ workspaceId }).sort({ updatedAt: -1 });
        return NextResponse.json(boards);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to fetch boards' }, { status: 500 });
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

        const workspaceId = body.workspaceId || authContext.currentWorkspace?.id;
        if (!workspaceId) {
            return NextResponse.json({ error: 'workspaceId is required' }, { status: 400 });
        }

        const workspace = authContext.workspaces.find((entry) => entry.id === workspaceId);
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const projectType = body.projectType === 'collaborative' ? 'collaborative' : 'personal';
        const providedCollaborators = Array.isArray(body.collaborators)
            ? body.collaborators.map((name: string) => name.trim()).filter(Boolean)
            : [];
        const collaborators = Array.from(
            new Set(
                projectType === 'personal'
                    ? [authContext.user.name]
                    : [authContext.user.name, ...providedCollaborators]
            )
        );

        const board = await Board.create({
            workspaceId,
            title: body.title || 'Untitled Board',
            description: body.description || 'A fresh canvas for ideas, tasks, and experiments.',
            accent: body.accent || 'sunset',
            projectType,
            collaborators,
        });

        if (collaborators.length > 0) {
            await Workspace.findByIdAndUpdate(workspaceId, {
                $addToSet: {
                    collaborators: { $each: collaborators },
                },
            });
        }

        return NextResponse.json(board, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create board' }, { status: 500 });
    }
}
