import { redirect } from 'next/navigation';
import { Clock3, FolderKanban, StickyNote, Sparkles } from 'lucide-react';
import WorkspaceSectionNav from '@/components/WorkspaceSectionNav';
import { getAuthContext } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Board from '@/models/Board';
import Note from '@/models/Note';

export const dynamic = 'force-dynamic';

interface ActivityBoard {
    _id: { toString(): string } | string;
    title: string;
    description: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface ActivityNote {
    _id: { toString(): string } | string;
    title: string;
    status: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export default async function ActivityPage() {
    const authContext = await getAuthContext();
    if (!authContext) {
        redirect('/login');
    }

    await dbConnect();
    const workspaceId = authContext.currentWorkspace?.id;
    const boards: ActivityBoard[] = workspaceId
        ? ((await Board.find({ workspaceId }).sort({ updatedAt: -1 }).limit(8).lean()) as unknown as ActivityBoard[])
        : [];
    const boardIds = boards.map((board) => board._id.toString());
    const notes: ActivityNote[] = boardIds.length > 0
        ? ((await Note.find({ boardId: { $in: boardIds } }).sort({ updatedAt: -1 }).limit(12).lean()) as unknown as ActivityNote[])
        : [];

    return (
        <main className="relative min-h-screen overflow-hidden px-6 py-8">
            <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
            <div className="relative mx-auto max-w-7xl space-y-6">
                <section className="shadow-board bg-noise rounded-[2rem] border border-white/70 bg-[#fffaf1]/90 p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Activity
                            </div>
                            <h1 className="mt-4 font-serif text-5xl tracking-tight text-[#23180b]">Recent movement</h1>
                        </div>
                        <WorkspaceSectionNav currentPath="/app/activity" />
                    </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-2">
                    <div className="shadow-board rounded-[2rem] border border-white/70 bg-[#fffaf1]/88 p-6">
                        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-[#7c6648]">
                            <StickyNote className="h-4 w-4" />
                            Notes
                        </div>
                        <div className="mt-5 grid gap-3">
                            {notes.map((note) => (
                                <div key={String(note._id)} className="rounded-[1.4rem] border border-[#eadfcf] bg-white/78 px-4 py-4">
                                    <div className="font-semibold text-[#23180b]">{note.title}</div>
                                    <div className="mt-1 text-sm text-[#6d5d4b]">{note.status}</div>
                                    <div className="mt-2 inline-flex items-center gap-2 text-xs text-[#8a7a67]">
                                        <Clock3 className="h-3.5 w-3.5" />
                                        {new Date(note.updatedAt || note.createdAt || 0).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="shadow-board rounded-[2rem] border border-white/70 bg-[#fffaf1]/88 p-6">
                        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-[#7c6648]">
                            <FolderKanban className="h-4 w-4" />
                            Boards
                        </div>
                        <div className="mt-5 grid gap-3">
                            {boards.map((board) => (
                                <div key={String(board._id)} className="rounded-[1.4rem] border border-[#eadfcf] bg-white/78 px-4 py-4">
                                    <div className="font-semibold text-[#23180b]">{board.title}</div>
                                    <div className="mt-1 line-clamp-2 text-sm leading-6 text-[#6d5d4b]">{board.description}</div>
                                    <div className="mt-2 inline-flex items-center gap-2 text-xs text-[#8a7a67]">
                                        <Clock3 className="h-3.5 w-3.5" />
                                        {new Date(board.updatedAt || board.createdAt || 0).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
