import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth';

export async function GET() {
    try {
        const authContext = await getAuthContext();

        if (!authContext) {
            return NextResponse.json({ authenticated: false });
        }

        return NextResponse.json({
            authenticated: true,
            user: authContext.user,
            workspaces: authContext.workspaces,
            currentWorkspace: authContext.currentWorkspace,
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to fetch session' }, { status: 500 });
    }
}
