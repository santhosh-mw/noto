import { NextResponse } from 'next/server';
import { requireAuthContext, setCurrentWorkspace } from '@/lib/auth';

export async function PATCH(request: Request) {
    const { authContext, error } = await requireAuthContext();
    if (error) {
        return error;
    }

    try {
        const body = await request.json();
        const workspaceId = body.workspaceId;

        const workspace = authContext.workspaces.find((entry) => entry.id === workspaceId);
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        await setCurrentWorkspace(authContext.user.id, workspaceId);
        return NextResponse.json({ success: true, workspace });
    } catch (updateError) {
        console.error(updateError);
        return NextResponse.json({ error: 'Failed to update current workspace' }, { status: 500 });
    }
}
