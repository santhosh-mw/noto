import { redirect } from 'next/navigation';
import Canvas from '@/components/Canvas';
import { getAuthContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function BoardsPage() {
    const authContext = await getAuthContext();

    if (!authContext) {
        redirect('/login');
    }

    return (
        <main className="min-h-screen">
            <Canvas
                initialUser={authContext.user}
                initialWorkspaces={authContext.workspaces}
                initialWorkspaceId={authContext.currentWorkspace?.id || null}
            />
        </main>
    );
}
