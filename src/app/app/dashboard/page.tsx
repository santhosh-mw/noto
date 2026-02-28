import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, CheckCircle2, Circle, Disc3, Sparkles } from 'lucide-react';
import WorkspaceSectionNav from '@/components/WorkspaceSectionNav';
import { getAuthContext } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Board from '@/models/Board';
import Note from '@/models/Note';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    const authContext = await getAuthContext();

    if (!authContext) {
        redirect('/login');
    }

    await dbConnect();

    const workspaceId = authContext.currentWorkspace?.id;
    const boards = workspaceId ? await Board.find({ workspaceId }).sort({ updatedAt: -1 }).lean() : [];
    const boardIds = boards.map((board) => board._id);
    const notes = boardIds.length > 0 ? await Note.find({ boardId: { $in: boardIds } }).sort({ updatedAt: -1 }).lean() : [];

    const completed = notes.filter((note) => note.status === 'Completed').length;
    const inProgress = notes.filter((note) => note.status === 'In Progress').length;
    const backlog = notes.filter((note) => note.status === 'Backlog').length;

    return (
        <main className="relative min-h-screen overflow-hidden px-6 py-8">
            <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
            <div className="pointer-events-none absolute left-[-8%] top-[-6%] h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(255,196,142,0.42),_transparent_62%)] blur-3xl" />
            <div className="relative mx-auto max-w-7xl space-y-6">
                <section className="shadow-board bg-noise rounded-[2rem] border border-white/70 bg-[#fffaf1]/90 p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Workspace Home
                            </div>
                            <h1 className="mt-4 font-serif text-5xl tracking-tight text-[#23180b]">
                                {authContext.currentWorkspace?.name || 'Workspace'}
                            </h1>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6d5d4b]">
                                Resume the important work, scan the flow, and jump into any board with context.
                            </p>
                        </div>
                        <WorkspaceSectionNav currentPath="/app/dashboard" />
                    </div>
                </section>

                <section className="grid gap-4 lg:grid-cols-4">
                    {[
                        { label: 'Boards', value: boards.length, tone: 'bg-[#fff4e7] text-[#8a5a35]' },
                        { label: 'Notes', value: notes.length, tone: 'bg-[#eef8ff] text-[#3b6882]' },
                        { label: 'In Progress', value: inProgress, tone: 'bg-[#eefbff] text-[#21667a]' },
                        { label: 'Completed', value: completed, tone: 'bg-[#f0fbeb] text-[#35624d]' },
                    ].map((item) => (
                        <div key={item.label} className="shadow-board rounded-[1.7rem] border border-white/70 bg-[#fffaf1]/88 p-5">
                            <div className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${item.tone}`}>
                                {item.label}
                            </div>
                            <div className="mt-5 font-serif text-4xl text-[#23180b]">{item.value}</div>
                        </div>
                    ))}
                </section>

                <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="shadow-board bg-noise rounded-[2rem] border border-white/70 bg-[#fffaf1]/88 p-6">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">Recent boards</div>
                                <div className="mt-2 font-serif text-3xl text-[#23180b]">Jump back in</div>
                            </div>
                            <Link href="/app/boards" className="inline-flex items-center gap-2 rounded-full bg-[#23180b] px-4 py-2 text-sm font-semibold text-white">
                                Open board studio
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="mt-5 grid gap-3">
                            {boards.slice(0, 4).map((board) => (
                                <Link
                                    key={String(board._id)}
                                    href="/app/boards"
                                    className="rounded-[1.5rem] border border-[#eadfcf] bg-white/82 px-4 py-4 transition-transform hover:-translate-y-0.5"
                                >
                                    <div className="font-semibold text-[#23180b]">{board.title}</div>
                                    <div className="mt-1 line-clamp-2 text-sm leading-6 text-[#6d5d4b]">{board.description}</div>
                                </Link>
                            ))}
                            {boards.length === 0 ? (
                                <div className="rounded-[1.5rem] border border-dashed border-[#ddd3c4] px-4 py-6 text-sm text-[#6d5d4b]">
                                    No boards yet. Start in the board studio.
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="shadow-board bg-noise rounded-[2rem] border border-white/70 bg-[#fffaf1]/88 p-6">
                        <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">Flow snapshot</div>
                        <div className="mt-2 font-serif text-3xl text-[#23180b]">Work distribution</div>
                        <div className="mt-5 grid gap-3">
                            <div className="rounded-[1.5rem] border border-[#e5dfcc] bg-white/82 px-4 py-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#5e5e5e]">
                                    <Circle className="h-4 w-4" />
                                    Backlog
                                </div>
                                <div className="mt-3 text-3xl font-semibold text-[#23180b]">{backlog}</div>
                            </div>
                            <div className="rounded-[1.5rem] border border-[#dbeaf0] bg-white/82 px-4 py-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#3b6882]">
                                    <Disc3 className="h-4 w-4" />
                                    In Progress
                                </div>
                                <div className="mt-3 text-3xl font-semibold text-[#23180b]">{inProgress}</div>
                            </div>
                            <div className="rounded-[1.5rem] border border-[#d7edd4] bg-white/82 px-4 py-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#35624d]">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Completed
                                </div>
                                <div className="mt-3 text-3xl font-semibold text-[#23180b]">{completed}</div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
