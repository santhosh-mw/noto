'use client';

import Link from 'next/link';
import React, { useEffect, useEffectEvent, useState } from 'react';
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { Blocks, CheckCircle2, Circle, Compass, Disc3, GalleryVerticalEnd, LayoutGrid, Menu, Plus, TimerReset, Trash2, X } from 'lucide-react';
import BoardWizard from './BoardWizard';
import ConfirmDialog from './ConfirmDialog';
import NoteDetailSheet from './NoteDetailSheet';
import StickyNote from './StickyNote';
import { boardThemes, defaultBoardTheme } from '@/lib/boardThemes';
import type { AuthUser, Board, Note, NoteStatus, Workspace } from '@/lib/types';
import { cn } from '@/lib/utils';

const noteColors = ['bg-yellow-100', 'bg-blue-100', 'bg-green-100', 'bg-pink-100', 'bg-purple-100'];

const accentClasses: Record<string, string> = {
    sunset: 'from-amber-400 via-orange-400 to-rose-400',
    lagoon: 'from-cyan-400 via-sky-400 to-indigo-400',
    mint: 'from-emerald-400 via-teal-300 to-lime-300',
    aurora: 'from-fuchsia-400 via-pink-400 to-orange-300',
};

function normalizeNote(note: Partial<Note>): Note {
    return {
        _id: note._id || '',
        boardId: note.boardId || '',
        title: note.title || 'Untitled Note',
        description: note.description || '',
        status: note.status || 'Backlog',
        laneOrder: typeof note.laneOrder === 'number' ? note.laneOrder : 0,
        priority: note.priority || 'Medium',
        color: note.color || 'bg-yellow-100',
        assignee: note.assignee || 'Unassigned',
        dueDate: note.dueDate || null,
        labels: Array.isArray(note.labels) ? note.labels : [],
        checklist: Array.isArray(note.checklist) ? note.checklist : [],
        position: note.position || { x: 56, y: 56 },
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
    };
}

function normalizeBoard(board: Partial<Board>): Board {
    return {
        _id: board._id || '',
        workspaceId: board.workspaceId || '',
        title: board.title || 'Untitled Board',
        description: board.description || '',
        accent: board.accent || 'sunset',
        projectType: board.projectType || 'personal',
        collaborators: Array.isArray(board.collaborators) ? board.collaborators : [],
        createdAt: board.createdAt,
        updatedAt: board.updatedAt,
    };
}

interface CanvasProps {
    initialUser: AuthUser;
    initialWorkspaces: Workspace[];
    initialWorkspaceId: string | null;
}

type DensityMode = 'comfortable' | 'compact';

function buildAssigneeOptions(notes: Note[]) {
    return Array.from(new Set(notes.map((note) => note.assignee).filter(Boolean))).sort((left, right) =>
        left.localeCompare(right)
    );
}

function sortLaneNotes(laneNotes: Note[]) {
    return [...laneNotes].sort((left, right) => left.laneOrder - right.laneOrder || left.title.localeCompare(right.title));
}

function normalizeLaneOrders(laneNotes: Note[], status?: NoteStatus) {
    return laneNotes.map((note, index) => normalizeNote({ ...note, status: status || note.status, laneOrder: index }));
}

export default function Canvas({ initialUser, initialWorkspaces, initialWorkspaceId }: CanvasProps) {
    const fallbackWorkspaceId = initialWorkspaceId || initialWorkspaces[0]?.id || null;
    const [user, setUser] = useState<AuthUser>({
        ...initialUser,
        currentWorkspaceId: initialUser.currentWorkspaceId || fallbackWorkspaceId,
    });
    const workspaces = initialWorkspaces;
    const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(fallbackWorkspaceId);
    const [boards, setBoards] = useState<Board[]>([]);
    const [selectedBoardId, setSelectedBoardId] = useState('');
    const [notes, setNotes] = useState<Note[]>([]);
    const [activeNote, setActiveNote] = useState<Note | null>(null);
    const [pendingBoardDelete, setPendingBoardDelete] = useState<Board | null>(null);
    const [pendingNoteDelete, setPendingNoteDelete] = useState<Note | null>(null);
    const [wizardOpen, setWizardOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [density, setDensity] = useState<DensityMode>('compact');
    const [composerOpen, setComposerOpen] = useState<NoteStatus | null>(null);
    const [composerTitles, setComposerTitles] = useState<Record<NoteStatus, string>>({
        Backlog: '',
        'In Progress': '',
        Completed: '',
    });

    const selectedWorkspace = workspaces.find((workspace) => workspace.id === selectedWorkspaceId) || workspaces[0] || null;
    const selectedBoard = boards.find((board) => board._id === selectedBoardId) || boards[0];
    const boardAccent = accentClasses[selectedBoard?.accent || 'sunset'] || accentClasses.sunset;
    const theme = boardThemes[selectedBoard?.accent || 'sunset'] || defaultBoardTheme;

    const completed = notes.filter((note) => note.status === 'Completed').length;
    const progress = notes.length === 0 ? 0 : Math.round((completed / notes.length) * 100);
    const assigneeOptions = Array.from(
        new Set([...(selectedBoard?.collaborators || []), ...buildAssigneeOptions(notes)])
    ).sort((left, right) => left.localeCompare(right));
    const notesByStatus: Record<NoteStatus, Note[]> = {
        Backlog: sortLaneNotes(notes.filter((note) => note.status === 'Backlog')),
        'In Progress': sortLaneNotes(notes.filter((note) => note.status === 'In Progress')),
        Completed: sortLaneNotes(notes.filter((note) => note.status === 'Completed')),
    };

    useEffect(() => {
        const run = async () => {
            if (!selectedWorkspaceId) {
                setBoards([]);
                setSelectedBoardId('');
                setNotes([]);
                return;
            }

            const response = await fetch(`/api/boards?workspaceId=${selectedWorkspaceId}`);
            const data = await response.json();

            if (!Array.isArray(data)) {
                return;
            }

            setBoards(data.map(normalizeBoard));

            if (data.length === 0) {
                setSelectedBoardId('');
                setNotes([]);
                return;
            }

            const storageKey = `noto-selected-board:${selectedWorkspaceId}`;
            const storedBoardId = window.localStorage.getItem(storageKey);
            const normalizedBoards = data.map(normalizeBoard);
            const boardId: string = storedBoardId && normalizedBoards.some((board: Board) => board._id === storedBoardId)
                ? storedBoardId
                : normalizedBoards[0]._id;
            setSelectedBoardId(boardId);
        };

        void run();
    }, [selectedWorkspaceId]);

    useEffect(() => {
        if (!selectedBoardId) {
            return;
        }

        const storageKey = selectedWorkspaceId ? `noto-selected-board:${selectedWorkspaceId}` : 'noto-selected-board';
        window.localStorage.setItem(storageKey, selectedBoardId);

        const run = async () => {
            const response = await fetch(`/api/notes?boardId=${selectedBoardId}`);
            const data = await response.json();
            setNotes(Array.isArray(data) ? data.map(normalizeNote) : []);
        };

        void run();
    }, [selectedBoardId, selectedWorkspaceId]);

    async function createBoard(payload: {
        title: string;
        description: string;
        accent: string;
        projectType: 'personal' | 'collaborative';
        collaborators: string[];
        starterNotes: Array<{ title: string; description: string; status: NoteStatus }>;
    }) {
        const workspaceId = selectedWorkspaceId || selectedWorkspace?.id;
        if (!workspaceId) {
            return;
        }

        const response = await fetch('/api/boards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...payload,
                workspaceId,
            }),
        });

        const board = normalizeBoard(await response.json());

        if (Array.isArray(payload.starterNotes) && payload.starterNotes.length > 0) {
            await Promise.all(
                payload.starterNotes.map((starterNote, index) =>
                    fetch('/api/notes', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            boardId: board._id,
                            title: starterNote.title,
                            description: starterNote.description,
                            status: starterNote.status,
                            laneOrder: index,
                            priority: starterNote.status === 'Completed' ? 'Low' : 'Medium',
                            color: noteColors[index % noteColors.length],
                            assignee: board.collaborators[0] || 'Unassigned',
                            labels: [],
                            checklist: [],
                            position: { x: 0, y: 0 },
                        }),
                    })
                )
            );
        }

        setBoards((currentBoards) => [board, ...currentBoards]);
        setSelectedBoardId(board._id);
        setNotes([]);
    }

    async function handleWorkspaceChange(workspaceId: string) {
        setSelectedWorkspaceId(workspaceId);
        setUser((currentUser) => ({ ...currentUser, currentWorkspaceId: workspaceId }));
        setSelectedBoardId('');
        setNotes([]);

        await fetch('/api/workspaces/current', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ workspaceId }),
        });
    }

    async function handleLogout() {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/';
    }

    async function deleteBoard(boardId: string) {
        await fetch(`/api/boards/${boardId}`, { method: 'DELETE' });

        setBoards((currentBoards) => {
            const nextBoards = currentBoards.filter((board) => board._id !== boardId);
            const fallbackBoard = nextBoards[0];

            if (selectedBoardId === boardId) {
                if (fallbackBoard) {
                    setSelectedBoardId(fallbackBoard._id);
                } else {
                    setSelectedBoardId('');
                    setNotes([]);
                    window.localStorage.removeItem('noto-selected-board');
                }
            }
            return nextBoards;
        });
    }

    async function confirmDeleteBoard() {
        if (!pendingBoardDelete) {
            return;
        }

        const boardId = pendingBoardDelete._id;
        setPendingBoardDelete(null);
        await deleteBoard(boardId);
    }

    async function addNote(status: NoteStatus = 'Backlog', title = 'New Sub-task') {
        if (!selectedBoard) {
            return;
        }

        const nextIndex = notes.length;
        const nextLaneOrder = notesByStatus[status].length;
        const response = await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                boardId: selectedBoard._id,
                title,
                description: status === 'Completed' ? 'Capture what shipped and any follow-up.' : 'Capture the outcome, scope, and next action.',
                status,
                laneOrder: nextLaneOrder,
                priority: 'Medium',
                color: noteColors[nextIndex % noteColors.length],
                assignee: selectedBoard.collaborators[0] || 'Unassigned',
                labels: [],
                checklist: [],
                position: {
                    x: 56 + (nextIndex % 3) * 32,
                    y: 56 + nextIndex * 26,
                },
            }),
        });

        const note = await response.json();
        setNotes((currentNotes) => [normalizeNote(note), ...currentNotes]);
    }

    async function updateNote(id: string, updates: Partial<Note>) {
        const existingNote = notes.find((note) => note._id === id);
        if (!existingNote) {
            return;
        }

        if (updates.status && updates.status !== existingNote.status) {
            const sourceLane = normalizeLaneOrders(
                sortLaneNotes(notes.filter((note) => note.status === existingNote.status && note._id !== id)),
                existingNote.status
            );
            const destinationLane = normalizeLaneOrders(
                [...sortLaneNotes(notes.filter((note) => note.status === updates.status)), normalizeNote({ ...existingNote, ...updates })],
                updates.status
            );
            const unaffectedNotes = notes.filter(
                (note) => note.status !== existingNote.status && note.status !== updates.status && note._id !== id
            );
            const updatedMovedNote = destinationLane[destinationLane.length - 1];
            setNotes([...unaffectedNotes, ...sourceLane, ...destinationLane]);

            await Promise.all([
                ...sourceLane.map((note) =>
                    fetch(`/api/notes/${note._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ laneOrder: note.laneOrder }),
                    })
                ),
                ...destinationLane.map((note) =>
                    fetch(`/api/notes/${note._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(
                            note._id === id
                                ? { ...updates, status: note.status, laneOrder: note.laneOrder }
                                : { laneOrder: note.laneOrder, status: note.status }
                        ),
                    })
                ),
            ]);
            setActiveNote((current) => (current?._id === id ? updatedMovedNote : current));
            return;
        }

        setNotes((currentNotes) =>
            currentNotes.map((note) => (note._id === id ? normalizeNote({ ...note, ...updates }) : note))
        );

        await fetch(`/api/notes/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
        });
    }

    function handleDragEnd(result: DropResult) {
        const { destination, source, draggableId } = result;

        if (!destination) {
            return;
        }

        const sourceStatus = source.droppableId as NoteStatus;
        const destinationStatus = destination.droppableId as NoteStatus;

        if (sourceStatus === destinationStatus && source.index === destination.index) {
            return;
        }

        const lanes: Record<NoteStatus, Note[]> = {
            Backlog: sortLaneNotes(notes.filter((note) => note.status === 'Backlog')),
            'In Progress': sortLaneNotes(notes.filter((note) => note.status === 'In Progress')),
            Completed: sortLaneNotes(notes.filter((note) => note.status === 'Completed')),
        };

        const sourceLane = [...lanes[sourceStatus]];
        const destinationLane = sourceStatus === destinationStatus ? sourceLane : [...lanes[destinationStatus]];
        const sourceIndex = sourceLane.findIndex((note) => note._id === draggableId);

        if (sourceIndex === -1) {
            return;
        }

        const [movedNote] = sourceLane.splice(sourceIndex, 1);
        const movedWithStatus = normalizeNote({ ...movedNote, status: destinationStatus });
        destinationLane.splice(destination.index, 0, movedWithStatus);

        const nextSourceLane = sourceLane.map((note, index) => normalizeNote({ ...note, laneOrder: index }));
        const nextDestinationLane = destinationLane.map((note, index) =>
            normalizeNote({ ...note, status: destinationStatus, laneOrder: index })
        );

        const unaffectedNotes = notes.filter(
            (note) => note.status !== sourceStatus && note.status !== destinationStatus
        );

        const merged = [...unaffectedNotes, ...nextSourceLane, ...(sourceStatus === destinationStatus ? [] : nextDestinationLane)];
        const sameLaneMerged = sourceStatus === destinationStatus ? [...unaffectedNotes, ...nextDestinationLane] : merged;
        setNotes(sameLaneMerged);

        const notesToPersist = sourceStatus === destinationStatus ? nextDestinationLane : [...nextSourceLane, ...nextDestinationLane];
        void Promise.all(
            notesToPersist.map((note) =>
                fetch(`/api/notes/${note._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: note.status, laneOrder: note.laneOrder }),
                })
            )
        );
    }

    async function deleteNote(id: string) {
        const existingNote = notes.find((note) => note._id === id);
        if (!existingNote) {
            return;
        }

        const remainingSameLane = normalizeLaneOrders(
            sortLaneNotes(notes.filter((note) => note.status === existingNote.status && note._id !== id)),
            existingNote.status
        );
        const unaffectedNotes = notes.filter((note) => note.status !== existingNote.status && note._id !== id);
        setNotes([...unaffectedNotes, ...remainingSameLane]);
        if (activeNote?._id === id) {
            setActiveNote(null);
        }
        await Promise.all([
            fetch(`/api/notes/${id}`, { method: 'DELETE' }),
            ...remainingSameLane.map((note) =>
                fetch(`/api/notes/${note._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ laneOrder: note.laneOrder }),
                })
            ),
        ]);
    }

    async function confirmDeleteNote() {
        if (!pendingNoteDelete) {
            return;
        }

        const id = pendingNoteDelete._id;
        setPendingNoteDelete(null);
        await deleteNote(id);
    }

    const handleQuickAdd = useEffectEvent(() => {
        void addNote('Backlog');
    });

    async function submitLaneComposer(status: NoteStatus) {
        const title = composerTitles[status].trim();
        await addNote(status, title || `New ${status === 'In Progress' ? 'In Progress' : status} Task`);
        setComposerTitles((current) => ({ ...current, [status]: '' }));
        setComposerOpen(null);
    }

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() === 'n' && !event.metaKey && !event.ctrlKey) {
                const target = event.target as HTMLElement | null;
                if (!target?.closest('input, textarea, select, button')) {
                    event.preventDefault();
                    handleQuickAdd();
                }
                return;
            }

            if (event.key === 'Escape') {
                setActiveNote(null);
                setPendingBoardDelete(null);
                setPendingNoteDelete(null);
                setSidebarOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedBoardId, notes.length]);

    if (!selectedBoard && boards.length === 0) {
        return (
            <div className="relative min-h-screen overflow-hidden text-slate-900">
                <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
                <div className="pointer-events-none absolute inset-0 bg-noise opacity-40" />
                <div className="pointer-events-none absolute left-[-8%] top-[-6%] h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(255,196,142,0.48),_transparent_62%)] blur-3xl" />
                <div className={cn('pointer-events-none absolute right-[-8%] top-[-2%] h-80 w-80 rounded-full bg-gradient-to-br opacity-25 blur-3xl', boardAccent)} />

                <div className="relative mx-auto flex min-h-screen max-w-5xl items-center justify-center p-6">
                    <section className="shadow-board bg-noise w-full max-w-3xl rounded-[2.5rem] border border-white/70 bg-[#fffaf1]/88 p-8 text-center backdrop-blur-2xl sm:p-12">
                        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                            <LayoutGrid className="h-3.5 w-3.5" />
                            Noto
                        </div>
                        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
                            Start with one board.
                        </h1>
                        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                            A lighter planning surface for sticky notes, quick edits, and freeform organization.
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setWizardOpen(true)}
                                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                            >
                                <Plus className="h-4 w-4" />
                                Create Board
                            </button>
                            <p className="text-sm text-slate-500">You can add notes after the board is created.</p>
                        </div>
                    </section>
                </div>

                <ConfirmDialog
                    open={Boolean(pendingBoardDelete)}
                    title="Delete board?"
                    description={
                        pendingBoardDelete
                            ? `Delete "${pendingBoardDelete.title}" and all of its notes. This cannot be undone.`
                            : ''
                    }
                    confirmLabel="Delete board"
                    onCancel={() => setPendingBoardDelete(null)}
                    onConfirm={() => void confirmDeleteBoard()}
                />

                <BoardWizard
                    open={wizardOpen}
                    onClose={() => setWizardOpen(false)}
                    currentUserName={user.name}
                    existingCollaborators={selectedWorkspace?.collaborators || []}
                    onCreate={createBoard}
                />

                <ConfirmDialog
                    open={Boolean(pendingNoteDelete)}
                    title="Delete note?"
                    description={
                        pendingNoteDelete
                            ? `Delete "${pendingNoteDelete.title}" from this board. This cannot be undone.`
                            : ''
                    }
                    confirmLabel="Delete note"
                    onCancel={() => setPendingNoteDelete(null)}
                    onConfirm={() => void confirmDeleteNote()}
                />
            </div>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden text-slate-900">
            <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
            <div className={cn('pointer-events-none absolute left-[-10%] top-[-8%] h-80 w-80 rounded-full blur-3xl', theme.pageGlow)} />
            <div className={cn('pointer-events-none absolute right-[-8%] top-[-4%] h-96 w-96 rounded-full bg-gradient-to-br opacity-20 blur-3xl', boardAccent)} />
            <div className="pointer-events-none absolute bottom-[-10%] right-[10%] h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(123,211,255,0.25),_transparent_64%)] blur-3xl" />

            {sidebarOpen ? (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/28 backdrop-blur-sm"
                />
            ) : null}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 w-[19rem] max-w-[88vw] p-4 transition-transform duration-300 ease-out',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-[110%]'
                )}
            >
                <div className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#3d2710]/20 bg-[linear-gradient(180deg,#221508_0%,#101827_100%)] px-4 py-5 text-white shadow-[0_28px_90px_rgba(28,19,9,0.36)]">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-white/70">
                                <LayoutGrid className="h-3.5 w-3.5" />
                                Noto
                            </div>
                            <h1 className="mt-3 font-serif text-[2rem] leading-none tracking-tight text-[#fff4dc]">Studio</h1>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            className="rounded-full bg-white/10 p-2 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
                            aria-label="Close sidebar"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="mt-6 rounded-[1.6rem] border border-white/10 bg-white/[0.06] p-4">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/45">Workspace</div>
                        <select
                            value={selectedWorkspace?.id || ''}
                            onChange={(event) => void handleWorkspaceChange(event.target.value)}
                            className="mt-3 w-full rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white outline-none"
                        >
                            {workspaces.map((workspace) => (
                                <option key={workspace.id} value={workspace.id} className="text-slate-900">
                                    {workspace.name}
                                </option>
                            ))}
                        </select>
                        <div className="mt-3 text-xs text-white/50">Signed in as {user.name}</div>
                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/70"
                        >
                            Log out
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setWizardOpen(true)}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[1.4rem] bg-[#fff1cf] px-4 py-3 text-sm font-semibold text-[#25160a] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                        <Plus className="h-4 w-4" />
                        Create Board
                    </button>

                    <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
                        {[
                            { href: '/app/dashboard', label: 'Dashboard', icon: Compass },
                            { href: '/app/boards', label: 'Boards', icon: LayoutGrid },
                            { href: '/app/templates', label: 'Templates', icon: GalleryVerticalEnd },
                            { href: '/app/activity', label: 'Activity', icon: TimerReset },
                            { href: '/app/focus', label: 'Focus', icon: Blocks },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className="inline-flex items-center gap-2 rounded-[1.1rem] border border-white/10 bg-white/6 px-3 py-2.5 text-white/72 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <Icon className="h-4 w-4" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-6 flex-1 space-y-3 overflow-y-auto pr-1">
                        {boards.map((board) => (
                            <button
                                key={board._id}
                                type="button"
                                onClick={() => {
                                    setSelectedBoardId(board._id);
                                    setSidebarOpen(false);
                                }}
                                className={cn(
                                    'w-full rounded-[1.45rem] border px-4 py-4 text-left transition-all duration-200',
                                    selectedBoardId === board._id
                                        ? 'border-[#f5d38f]/40 bg-[#fff0c2]/10 shadow-[0_12px_30px_rgba(255,227,168,0.08)]'
                                        : 'border-white/8 bg-white/[0.04] hover:border-white/16 hover:bg-white/[0.08]'
                                )}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={cn(
                                                    'inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-r',
                                                    accentClasses[board.accent] || accentClasses.sunset
                                                )}
                                            />
                                            <span className="font-medium">{board.title}</span>
                                        </div>
                                        <p className="mt-2 line-clamp-2 text-sm text-white/55">{board.description}</p>
                                    </div>

                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            setPendingBoardDelete(board);
                                        }}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter' || event.key === ' ') {
                                                event.preventDefault();
                                                setPendingBoardDelete(board);
                                            }
                                        }}
                                        className="rounded-full bg-white/10 p-2 text-white/40 transition-colors hover:text-rose-300"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                        <div className="rounded-[1.25rem] border border-white/10 bg-white/8 p-3 text-center">
                            <div className="text-lg font-semibold">{notes.length}</div>
                            <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">Notes</div>
                        </div>
                        <div className="rounded-[1.25rem] border border-white/10 bg-white/8 p-3 text-center">
                            <div className="text-lg font-semibold">{progress}%</div>
                            <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">Done</div>
                        </div>
                        <div className="rounded-[1.25rem] border border-white/10 bg-white/8 p-3 text-center">
                            <div className="text-lg font-semibold">{assigneeOptions.length}</div>
                            <div className="text-[11px] uppercase tracking-[0.2em] text-white/45">People</div>
                        </div>
                    </div>
                </div>
            </aside>

            <div className="relative mx-auto max-w-[1600px] p-4 lg:p-6">
                <main className="space-y-4">
                    <section className={cn('shadow-board bg-noise rounded-[1.75rem] border border-white/70 bg-gradient-to-br px-4 py-3 backdrop-blur-2xl', theme.shell)}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen(true)}
                                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[1.15rem] border border-[#dacdb9] bg-white/90 text-slate-700 shadow-sm transition-colors hover:border-[#b89f7b] hover:text-slate-950"
                                    aria-label="Open sidebar"
                                >
                                    <Menu className="h-5 w-5" />
                                </button>
                                <div className="min-w-0">
                                    <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7b6853]">
                                        {selectedWorkspace?.name || 'Workspace'}
                                    </div>
                                    <div className="truncate font-serif text-[1.3rem] leading-none text-[#23180b]">
                                        {selectedBoard?.title || 'No board selected'}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Link
                                    href="/app/dashboard"
                                    className="inline-flex items-center gap-2 rounded-full border border-[#e6d8c5] bg-white/80 px-4 py-2.5 text-sm font-semibold text-[#5d4934] transition-colors hover:text-[#23180b]"
                                >
                                    <Compass className="h-4 w-4" />
                                    Dashboard
                                </Link>
                                <div className="hidden items-center gap-1 rounded-full border border-[#e6d8c5] bg-white/75 p-1 sm:inline-flex">
                                    {(['compact', 'comfortable'] as DensityMode[]).map((mode) => (
                                        <button
                                            key={mode}
                                            type="button"
                                            onClick={() => setDensity(mode)}
                                            className={cn(
                                                'rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-colors',
                                                density === mode ? 'bg-[#23180b] text-white' : 'text-[#7b6853] hover:text-[#23180b]'
                                            )}
                                        >
                                            {mode}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setWizardOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#23180b] px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create Board
                                </button>
                            </div>
                        </div>
                    </section>

                    <section className={cn('shadow-board bg-noise relative overflow-hidden rounded-[2.2rem] border border-white/70 bg-gradient-to-br p-4 backdrop-blur-xl sm:p-5', theme.shell)}>
                        <div className={cn('pointer-events-none absolute inset-x-8 top-0 h-24 rounded-full bg-gradient-to-r opacity-25 blur-3xl', boardAccent)} />

                        <div className="relative mb-4 flex items-center justify-between">
                            <div>
                                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8b7558]">
                                    {selectedBoard?.projectType === 'collaborative' ? 'Collaborative board' : 'Personal board'}
                                </div>
                                <h2 className="mt-1 font-serif text-[1.65rem] tracking-tight text-[#23180b]">{selectedBoard?.title}</h2>
                                <p className="mt-1 max-w-2xl text-sm text-[#7b6853]">
                                    {selectedBoard?.description || 'Keep work moving lane by lane.'}
                                </p>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    {(selectedBoard?.collaborators || []).slice(0, 5).map((name) => (
                                        <div
                                            key={name}
                                            className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/82 px-2.5 py-1.5 text-xs font-medium text-[#5a4731]"
                                        >
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#23180b] text-[10px] font-semibold text-[#fff4dc]">
                                                {name
                                                    .split(' ')
                                                    .map((part) => part[0])
                                                    .join('')
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </span>
                                            {name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={cn('rounded-[1.4rem] px-4 py-3 text-sm font-medium shadow-sm', theme.progressShell)}>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4" />
                                    {completed}/{notes.length} done
                                </div>
                                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#d9efcf]">
                                    <div className={cn('h-full rounded-full bg-gradient-to-r', boardAccent)} style={{ width: `${progress}%` }} />
                                </div>
                            </div>
                        </div>

                        {notes.length === 0 ? (
                            <div className="relative grid min-h-72 place-items-center rounded-[1.75rem] border border-dashed border-slate-200 bg-white/60 text-center">
                                <div className="max-w-sm px-6">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 text-white">
                                        <Plus className="h-6 w-6" />
                                    </div>
                                    <h3 className="mt-5 text-xl font-semibold text-slate-900">Nothing on the canvas yet</h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Add a note to start planning work in lanes.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => void addNote()}
                                        className="mt-5 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                                    >
                                        Add Sub-task
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <DragDropContext onDragEnd={handleDragEnd}>
                                <div className="grid gap-5 xl:grid-cols-3">
                                {([
                                    {
                                        status: 'Backlog' as NoteStatus,
                                        label: 'Backlog',
                                        icon: <Circle className="h-4 w-4 text-slate-400" />,
                                        shell: theme.laneBacklog,
                                        badge: 'bg-[#f0ebe3] text-[#6e6256]',
                                        empty: 'Capture rough ideas, scope, and tasks that are not active yet.',
                                        dashed: theme.laneBacklog.includes('border-[') ? theme.laneBacklog.match(/border-\[[^\]]+\]/)?.[0] || 'border-[#ddd3c4]' : 'border-[#ddd3c4]',
                                        tab: theme.laneTabBacklog,
                                    },
                                    {
                                        status: 'In Progress' as NoteStatus,
                                        label: 'In Progress',
                                        icon: <Disc3 className="h-4 w-4 text-sky-500" />,
                                        shell: theme.laneProgress,
                                        badge: 'bg-white text-[#5f7280]',
                                        empty: 'Pull the most important work here while it is actively moving.',
                                        dashed: theme.laneProgress.includes('border-[') ? theme.laneProgress.match(/border-\[[^\]]+\]/)?.[0] || 'border-[#cde8f3]' : 'border-[#cde8f3]',
                                        tab: theme.laneTabProgress,
                                    },
                                    {
                                        status: 'Completed' as NoteStatus,
                                        label: 'Completed',
                                        icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
                                        shell: theme.laneDone,
                                        badge: 'bg-white text-[#5f7268]',
                                        empty: 'Shipped work lands here so the board still tells a full story.',
                                        dashed: theme.laneDone.includes('border-[') ? theme.laneDone.match(/border-\[[^\]]+\]/)?.[0] || 'border-[#d4ebdf]' : 'border-[#d4ebdf]',
                                        tab: theme.laneTabDone,
                                    },
                                ]).map((lane) => (
                                    <Droppable key={lane.status} droppableId={lane.status}>
                                        {(provided, snapshot) => (
                                            <div className={cn('rounded-[1.8rem] border p-3', lane.shell)}>
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.droppableProps}
                                                    className={cn(
                                                        'max-h-[74vh] overflow-y-auto rounded-[1.25rem]',
                                                        snapshot.isDraggingOver && 'bg-white/55'
                                                    )}
                                                >
                                                    <div className="sticky top-0 z-10 -mx-1 mb-3 rounded-[1.35rem] border border-white/80 bg-white/88 px-3 py-3 backdrop-blur-xl">
                                            <div className="mb-3 flex items-center justify-between">
                                                <div className={cn('rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em]', lane.tab)}>
                                                    {lane.label}
                                                </div>
                                                <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9c8c79]">
                                                    {lane.status === 'Completed' ? 'Archive lane' : 'Working lane'}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                                    {lane.icon}
                                                    {lane.label}
                                                </div>
                                                <div className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', lane.badge)}>
                                                    {notesByStatus[lane.status].length}
                                                </div>
                                            </div>
                                            <div className="mt-3 flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setComposerOpen((current) => (current === lane.status ? null : lane.status))}
                                                    className="inline-flex items-center gap-2 rounded-full bg-[#23180b] px-3 py-2 text-xs font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                                                >
                                                    <Plus className="h-3.5 w-3.5" />
                                                    Add card
                                                </button>
                                                <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                                                    {lane.status === 'Completed' ? 'Resolved' : 'Active lane'}
                                                </div>
                                            </div>
                                            {composerOpen === lane.status ? (
                                                <div className="mt-3 rounded-[1.25rem] border border-[#e6d8c5] bg-[#fffdf8] px-3 py-3 shadow-sm">
                                                    <input
                                                        value={composerTitles[lane.status]}
                                                        onChange={(event) =>
                                                            setComposerTitles((current) => ({
                                                                ...current,
                                                                [lane.status]: event.target.value,
                                                            }))
                                                        }
                                                        onKeyDown={(event) => {
                                                            if (event.key === 'Enter') {
                                                                event.preventDefault();
                                                                void submitLaneComposer(lane.status);
                                                            }
                                                        }}
                                                        autoFocus
                                                        placeholder={`Add a ${lane.label.toLowerCase()} task`}
                                                        className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none"
                                                    />
                                                    <div className="mt-3 flex items-center justify-between gap-2">
                                                        <div className="text-xs text-slate-400">Press Enter to create fast.</div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setComposerOpen(null)}
                                                                className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => void submitLaneComposer(lane.status)}
                                                                className="rounded-full bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
                                                            >
                                                                Create
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : null}
                                                    </div>

                                                    <div className="grid gap-3 pr-1">
                                            {notesByStatus[lane.status].length === 0 ? (
                                                <div className={cn('rounded-[1.5rem] border border-dashed bg-white/78 px-4 py-6 text-sm text-slate-500', lane.dashed)}>
                                                    <div className="font-serif text-lg text-[#23180b]">Nothing here yet</div>
                                                    <p className="mt-1 leading-6">{lane.empty}</p>
                                                    <button
                                                        type="button"
                                                        onClick={() => setComposerOpen(lane.status)}
                                                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#d8c9b7] bg-white px-3 py-2 text-xs font-semibold text-[#5d4934] transition-colors hover:border-[#bca282] hover:text-[#23180b]"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add first card
                                                    </button>
                                                </div>
                                            ) : (
                                                notesByStatus[lane.status].map((note, index) => (
                                                    <Draggable key={note._id} draggableId={note._id} index={index}>
                                                        {(dragProvided, dragSnapshot) => (
                                                            <div
                                                                ref={dragProvided.innerRef}
                                                                {...dragProvided.draggableProps}
                                                                className={cn(dragSnapshot.isDragging && 'rotate-[1.5deg]')}
                                                            >
                                                                <StickyNote
                                                                    note={note}
                                                                    density={density}
                                                                    onOpenDetails={setActiveNote}
                                                                    collaboratorOptions={selectedBoard?.collaborators || []}
                                                                    onUpdate={updateNote}
                                                                    onDelete={setPendingNoteDelete}
                                                                    dragHandleProps={dragProvided.dragHandleProps}
                                                                />
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))
                                            )}
                                                        {provided.placeholder}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </Droppable>
                                ))}
                                </div>
                            </DragDropContext>
                        )}
                    </section>
                </main>
            </div>

            <NoteDetailSheet
                note={activeNote}
                open={Boolean(activeNote)}
                collaboratorOptions={selectedBoard?.collaborators || []}
                onClose={() => setActiveNote(null)}
                onSave={updateNote}
            />

            <BoardWizard
                open={wizardOpen}
                onClose={() => setWizardOpen(false)}
                currentUserName={user.name}
                existingCollaborators={selectedWorkspace?.collaborators || []}
                onCreate={createBoard}
            />

            <ConfirmDialog
                open={Boolean(pendingBoardDelete)}
                title="Delete board?"
                description={
                    pendingBoardDelete
                        ? `Delete "${pendingBoardDelete.title}" and all of its notes. This cannot be undone.`
                        : ''
                }
                confirmLabel="Delete board"
                onCancel={() => setPendingBoardDelete(null)}
                onConfirm={() => void confirmDeleteBoard()}
            />

            <ConfirmDialog
                open={Boolean(pendingNoteDelete)}
                title="Delete note?"
                description={
                    pendingNoteDelete
                        ? `Delete "${pendingNoteDelete.title}" from this board. This cannot be undone.`
                        : ''
                }
                confirmLabel="Delete note"
                onCancel={() => setPendingNoteDelete(null)}
                onConfirm={() => void confirmDeleteNote()}
            />
        </div>
    );
}
