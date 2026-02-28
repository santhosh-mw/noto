import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { requireAuthContext, setCurrentWorkspace, slugifyWorkspaceName } from '@/lib/auth';
import Workspace from '@/models/Workspace';

export async function GET() {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    return NextResponse.json(authContext.workspaces);
}

export async function POST(request: Request) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const body = await request.json();
        const name = body.name?.trim();

        if (!name) {
            return NextResponse.json({ error: 'Workspace name is required' }, { status: 400 });
        }

        await dbConnect();

        let slug = slugifyWorkspaceName(name);
        let suffix = 1;

        while (await Workspace.findOne({ slug })) {
            suffix += 1;
            slug = `${slugifyWorkspaceName(name)}-${suffix}`;
        }

        const workspace = await Workspace.create({
            name,
            slug,
            ownerId: authContext.user.id,
            memberIds: [authContext.user.id],
            collaborators: [authContext.user.name],
        });

        await setCurrentWorkspace(authContext.user.id, workspace._id.toString());

        return NextResponse.json(
            {
                id: workspace._id.toString(),
                name: workspace.name,
                slug: workspace.slug,
                ownerId: workspace.ownerId.toString(),
                collaborators: workspace.collaborators || [],
            },
            { status: 201 }
        );
    } catch (authError) {
        console.error(authError);
        return NextResponse.json({ error: 'Failed to create workspace' }, { status: 500 });
    }
}
