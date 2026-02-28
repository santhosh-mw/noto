'use client';

import React from 'react';
import { motion } from 'framer-motion';
import type { DraggableProvidedDragHandleProps } from '@hello-pangea/dnd';
import { CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Circle, Disc3, Flag, GripVertical, Trash2, UserRound } from 'lucide-react';
import type { Note, NotePriority, NoteStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StickyNoteProps {
    note: Note;
    density: 'comfortable' | 'compact';
    onOpenDetails: (note: Note) => void;
    collaboratorOptions: string[];
    onUpdate: (id: string, updates: Partial<Note>) => Promise<void>;
    onDelete: (note: Note) => void;
    dragHandleProps?: DraggableProvidedDragHandleProps | null;
}

const statusStyles: Record<NoteStatus, string> = {
    Backlog: 'bg-slate-900 text-white',
    'In Progress': 'bg-sky-500 text-white shadow-[0_0_0_6px_rgba(14,165,233,0.14)]',
    Completed: 'bg-emerald-500 text-white',
};

const noteSurfaceStyles: Record<string, string> = {
    'bg-yellow-100': 'from-amber-100 via-yellow-50 to-orange-100',
    'bg-blue-100': 'from-sky-100 via-cyan-50 to-indigo-100',
    'bg-green-100': 'from-emerald-100 via-lime-50 to-teal-100',
    'bg-pink-100': 'from-rose-100 via-pink-50 to-fuchsia-100',
    'bg-purple-100': 'from-violet-100 via-fuchsia-50 to-pink-100',
};

const priorityStyles: Record<NotePriority, string> = {
    Low: 'bg-slate-100 text-slate-600',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-orange-100 text-orange-700',
    Urgent: 'bg-rose-100 text-rose-700',
};

function formatDueDate(date?: string | null) {
    if (!date) {
        return 'No date';
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
    }).format(new Date(date));
}

function statusIcon(status: NoteStatus) {
    if (status === 'Completed') {
        return <CheckCircle2 className="h-4 w-4" />;
    }

    if (status === 'In Progress') {
        return <Disc3 className="h-4 w-4 animate-pulse" />;
    }

    return <Circle className="h-4 w-4" />;
}

function getInitials(name: string) {
    const parts = name
        .split(' ')
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 2);

    if (parts.length === 0 || name === 'Unassigned') {
        return 'U';
    }

    return parts.map((part) => part[0]?.toUpperCase() || '').join('');
}

export default function StickyNote({
    note,
    density,
    onOpenDetails,
    collaboratorOptions,
    onUpdate,
    onDelete,
    dragHandleProps,
}: StickyNoteProps) {
    const [assigneeMenuOpen, setAssigneeMenuOpen] = React.useState(false);
    const tapeRotation = (note.laneOrder % 3) - 1;
    const noteTilt = density === 'compact' ? ((note.laneOrder % 4) - 1.5) * 0.6 : ((note.laneOrder % 4) - 1.5) * 0.4;

    return (
        <motion.article
            layout
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className={cn(
                'shadow-note group relative overflow-hidden rounded-[1.55rem] border border-white/70 bg-gradient-to-br transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_42px_rgba(73,38,6,0.16)]',
                density === 'compact' ? 'p-2.5' : 'p-3.5',
                noteSurfaceStyles[note.color] || noteSurfaceStyles['bg-yellow-100'],
                note.status === 'Completed' && 'opacity-75 saturate-75',
                'w-full'
            )}
            style={{ transform: `rotate(${noteTilt}deg)` }}
        >
            <div className="absolute right-0 top-0 h-14 w-14 rounded-full bg-white/60 blur-2xl" />
            <div
                className="absolute left-1/2 top-0 h-5 w-20 -translate-x-1/2 rounded-b-xl bg-white/55 shadow-sm backdrop-blur-sm"
                style={{ transform: `translateX(-50%) rotate(${tapeRotation * 5}deg)` }}
            />
            <div className="absolute inset-x-3 top-4 h-px bg-black/5" />

            <div className={cn('relative flex h-full flex-col', density === 'compact' ? 'gap-1.5' : 'gap-2.5')}>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            className="rounded-full bg-white/80 p-1.5 text-[#7c6648] shadow-sm transition-colors hover:text-[#2c241b]"
                            aria-label="Drag note"
                            {...dragHandleProps}
                        >
                            <GripVertical className="h-3.5 w-3.5" />
                        </button>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7c6648]">Pinned note</div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onDelete(note)}
                        className="rounded-full bg-white/70 p-1.5 text-[#8a7560] transition-colors hover:text-rose-500"
                        aria-label="Delete note"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                    <div
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full text-xs font-semibold transition-all duration-200',
                            density === 'compact' ? 'px-2.5 py-1' : 'px-3 py-1.5',
                            statusStyles[note.status]
                        )}
                    >
                        {statusIcon(note.status)}
                        {note.status}
                    </div>

                    <span
                        className={cn(
                            'rounded-full text-[11px] font-semibold',
                            density === 'compact' ? 'px-2 py-1' : 'px-2.5 py-1',
                            priorityStyles[note.priority]
                        )}
                    >
                        <Flag className="mr-1 inline h-3 w-3" />
                        {note.priority}
                    </span>
                </div>

                <input
                    defaultValue={note.title}
                    onBlur={(event) => void onUpdate(note._id, { title: event.target.value.trim() || note.title })}
                    className={cn(
                        'bg-transparent font-semibold tracking-tight text-[#23180b] outline-none',
                        density === 'compact' ? 'text-[14px]' : 'text-[15px]'
                    )}
                />

                <button
                    type="button"
                    onClick={() => onOpenDetails(note)}
                    className={cn(
                        'text-left text-[#5e5347]',
                        density === 'compact' ? 'line-clamp-1 text-[13px] leading-5' : 'line-clamp-2 text-sm leading-5'
                    )}
                >
                    {note.description || 'Add context...'}
                </button>

                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setAssigneeMenuOpen((current) => !current)}
                        className={cn(
                            'flex w-full items-center gap-2 rounded-2xl border border-white/80 bg-white/70 text-slate-600',
                            density === 'compact' ? 'px-2.5 py-1.5 text-[13px]' : 'px-3 py-2 text-sm'
                        )}
                    >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#23180b] text-[11px] font-semibold text-[#fff4dc] shadow-sm">
                            {getInitials(note.assignee || 'Unassigned')}
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                            <div className="truncate font-medium text-[#3c3024]">{note.assignee || 'Unassigned'}</div>
                        </div>
                        <ChevronDown className="h-4 w-4 text-[#8b7558]" />
                    </button>

                    {assigneeMenuOpen ? (
                        <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 rounded-[1.1rem] border border-white/90 bg-[#fffdf8]/96 p-2 shadow-[0_18px_42px_rgba(73,38,6,0.14)] backdrop-blur-xl">
                            <div className="grid gap-1">
                                {['Unassigned', ...collaboratorOptions].map((name) => (
                                    <button
                                        key={name}
                                        type="button"
                                        onClick={() => {
                                            void onUpdate(note._id, { assignee: name });
                                            setAssigneeMenuOpen(false);
                                        }}
                                        className={cn(
                                            'flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-[#f5efe5]',
                                            note.assignee === name && 'bg-[#f5efe5]'
                                        )}
                                    >
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#23180b] text-[11px] font-semibold text-[#fff4dc]">
                                            {getInitials(name)}
                                        </div>
                                        <span className="truncate text-[#3c3024]">{name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="mt-auto flex items-center justify-between text-[11px] text-[#7c6648]">
                    <span className="inline-flex items-center gap-1.5 truncate">
                        <UserRound className="h-3.5 w-3.5 text-[#8b7558]" />
                        {note.assignee || 'Unassigned'}
                    </span>
                    <button
                        type="button"
                        onClick={() => onOpenDetails(note)}
                        className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.18em] text-[#7c6648] transition-colors hover:text-[#23180b]"
                    >
                        {note.dueDate ? (
                            <>
                                <CalendarDays className="h-3.5 w-3.5" />
                                {formatDueDate(note.dueDate)}
                            </>
                        ) : (
                            <>
                                Details
                                <ChevronRight className="h-3.5 w-3.5" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </motion.article>
    );
}
