import { redirect } from 'next/navigation';
import { CheckCircle2, Disc3, Sparkles } from 'lucide-react';
import WorkspaceSectionNav from '@/components/WorkspaceSectionNav';
import { getAuthContext } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Board from '@/models/Board';
import Note from '@/models/Note';

export const dynamic = 'force-dynamic';

export default async function FocusPage() {
    const authContext = await getAuthContext();
    if (!authContext) {
        redirect('/login');
    }

    await dbConnect();
    const workspaceId = authContext.currentWorkspace?.id;
    const boards = workspaceId ? await Board.find({ workspaceId }).lean() : [];
    const boardIds = boards.map((board) => board._id);
    const notes = boardIds.length > 0 ? await Note.find({ boardId: { $in: boardIds } }).sort({ laneOrder: 1, updatedAt: -1 }).lean() : [];
    const focusedNotes = notes.filter((note) => note.status !== 'Completed').slice(0, 8);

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
                                Focus
                            </div>
                            <h1 className="mt-4 font-serif text-5xl tracking-tight text-[#23180b]">Today’s most active work</h1>
                        </div>
                        <WorkspaceSectionNav currentPath="/app/focus" />
                    </div>
                </section>

                <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {focusedNotes.map((note) => (
                        <div key={String(note._id)} className="shadow-note rounded-[1.9rem] border border-white/80 bg-[#fff7ea]/92 p-5">
                            <div className="inline-flex items-center gap-2 rounded-full bg-[#23180b] px-3 py-1 text-xs font-semibold text-white">
                                {note.status === 'In Progress' ? <Disc3 className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                                {note.status}
                            </div>
                            <div className="mt-4 font-serif text-3xl tracking-tight text-[#23180b]">{note.title}</div>
                            <p className="mt-2 text-sm leading-7 text-[#6d5d4b]">{note.description}</p>
                            <div className="mt-4 text-xs uppercase tracking-[0.22em] text-[#8a7a67]">{note.assignee || 'Unassigned'}</div>
                        </div>
                    ))}
                    {focusedNotes.length === 0 ? (
                        <div className="rounded-[1.9rem] border border-dashed border-[#ddd3c4] px-5 py-8 text-sm text-[#6d5d4b]">
                            No active notes yet. Move work into `In Progress` to build a focus stack.
                        </div>
                    ) : null}
                </section>
            </div>
        </main>
    );
}
