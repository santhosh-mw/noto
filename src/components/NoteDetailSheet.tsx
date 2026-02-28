'use client';

import { useEffect, useState } from 'react';
import {
    CalendarDays,
    Check,
    Circle,
    ClipboardList,
    Flag,
    Plus,
    Tag,
    UserRound,
    X,
} from 'lucide-react';
import type { ChecklistItem, Note, NotePriority, NoteStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface NoteDetailSheetProps {
    note: Note | null;
    open: boolean;
    collaboratorOptions: string[];
    onClose: () => void;
    onSave: (id: string, updates: Partial<Note>) => Promise<void>;
}

const statuses: NoteStatus[] = ['Backlog', 'In Progress', 'Completed'];
const priorities: NotePriority[] = ['Low', 'Medium', 'High', 'Urgent'];

function createChecklistItem(): ChecklistItem {
    return {
        id: crypto.randomUUID(),
        text: '',
        completed: false,
    };
}

export default function NoteDetailSheet({ note, open, collaboratorOptions, onClose, onSave }: NoteDetailSheetProps) {
    const [draft, setDraft] = useState<Note | null>(note);

    useEffect(() => {
        setDraft(note);
    }, [note]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    if (!open || !draft) {
        return null;
    }

    const completedItems = draft.checklist.filter((item) => item.completed).length;

    async function commit() {
        const currentDraft = draft;
        if (!currentDraft) {
            return;
        }

        await onSave(currentDraft._id, {
            title: currentDraft.title,
            description: currentDraft.description,
            status: currentDraft.status,
            priority: currentDraft.priority,
            assignee: currentDraft.assignee,
            dueDate: currentDraft.dueDate,
            labels: currentDraft.labels,
            checklist: currentDraft.checklist,
        });
        onClose();
    }

    return (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#2b1807]/28 backdrop-blur-md">
            <div className="bg-noise ml-auto flex min-h-full w-full max-w-2xl flex-col border-l border-white/70 bg-[#fffaf1] shadow-[-24px_0_90px_rgba(63,37,8,0.18)]">
                <div className="shrink-0 p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">
                                <ClipboardList className="h-3.5 w-3.5" />
                                Note Detail
                            </div>
                            <h2 className="mt-4 font-serif text-4xl tracking-tight text-[#23180b]">Task details</h2>
                            <p className="mt-2 text-sm text-[#7b6853]">Shape the task like a studio note, not a form field stack.</p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-full bg-white/90 p-3 text-[#7c6648] shadow-sm"
                            aria-label="Close details"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-7 sm:pb-7">
                    <div className="grid gap-6">
                        <section className="shadow-board rounded-[1.9rem] border border-white/70 bg-[#fffdf8]/88 p-5">
                            <input
                                value={draft.title}
                                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                                className="w-full bg-transparent font-serif text-4xl tracking-tight text-[#23180b] outline-none"
                            />
                            <textarea
                                value={draft.description}
                                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                                className="mt-4 min-h-28 w-full resize-none bg-transparent text-sm leading-7 text-[#5f5448] outline-none"
                                placeholder="Document the desired outcome, constraints, open questions, and next action."
                            />
                        </section>

                        <section className="grid gap-4 lg:grid-cols-2">
                            <div className="rounded-[1.75rem] border border-[#eddcc0] bg-[#fff7e8] p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#7c6648]">
                                    <Flag className="h-4 w-4" />
                                    Priority
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {priorities.map((priority) => (
                                        <button
                                            key={priority}
                                            type="button"
                                            onClick={() => setDraft({ ...draft, priority })}
                                            className={cn(
                                                'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                                                draft.priority === priority ? 'bg-[#23180b] text-white' : 'bg-white/80 text-[#6d5d4b]'
                                            )}
                                        >
                                            {priority}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-[1.75rem] border border-[#dbeaf0] bg-[#f1fbff] p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#5e7380]">
                                    <Circle className="h-4 w-4" />
                                    Status
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {statuses.map((status) => (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() => setDraft({ ...draft, status })}
                                            className={cn(
                                                'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                                                draft.status === status ? 'bg-[#23180b] text-white' : 'bg-white/80 text-[#5f7280]'
                                            )}
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <section className="grid gap-4 lg:grid-cols-3">
                            <label className="rounded-[1.75rem] border border-[#eddcc0] bg-[#fffdf8]/88 p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#7c6648]">
                                    <UserRound className="h-4 w-4" />
                                    Assignee
                                </div>
                                <select
                                    value={draft.assignee}
                                    onChange={(event) => setDraft({ ...draft, assignee: event.target.value })}
                                    className="mt-4 w-full bg-transparent text-sm text-[#3f3226] outline-none"
                                >
                                    <option value="Unassigned">Unassigned</option>
                                    {collaboratorOptions.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="rounded-[1.75rem] border border-[#dbeaf0] bg-[#f9fdff] p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#5e7380]">
                                    <CalendarDays className="h-4 w-4" />
                                    Due date
                                </div>
                                <input
                                    type="date"
                                    value={draft.dueDate ? draft.dueDate.slice(0, 10) : ''}
                                    onChange={(event) => setDraft({ ...draft, dueDate: event.target.value || null })}
                                    className="mt-4 w-full bg-transparent text-sm text-[#3f3226] outline-none"
                                />
                            </label>

                            <label className="rounded-[1.75rem] border border-[#e5dfcc] bg-[#f9f7f1] p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#7a6c59]">
                                    <Tag className="h-4 w-4" />
                                    Labels
                                </div>
                                <input
                                    value={draft.labels.join(', ')}
                                    onChange={(event) =>
                                        setDraft({
                                            ...draft,
                                            labels: event.target.value
                                                .split(',')
                                                .map((label) => label.trim())
                                                .filter(Boolean),
                                        })
                                    }
                                    className="mt-4 w-full bg-transparent text-sm text-[#3f3226] outline-none"
                                    placeholder="Design, launch, polish"
                                />
                            </label>
                        </section>

                        <section className="rounded-[1.9rem] border border-[#e7dcc7] bg-[#fffdf8] p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <div className="text-sm font-semibold text-[#7c6648]">Checklist</div>
                                    <div className="mt-1 text-sm text-[#8a7a67]">
                                        {completedItems} of {draft.checklist.length} items completed
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setDraft({ ...draft, checklist: [...draft.checklist, createChecklistItem()] })}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#23180b] px-4 py-2 text-sm font-semibold text-white"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Item
                                </button>
                            </div>

                            <div className="mt-4 grid gap-3">
                                {draft.checklist.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-[#ddd3c4] px-4 py-5 text-sm text-[#8a7a67]">
                                        No checklist items yet.
                                    </div>
                                ) : (
                                    draft.checklist.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center gap-3 rounded-2xl border border-[#eee2cd] bg-[#fff8ec] px-4 py-3"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDraft({
                                                        ...draft,
                                                        checklist: draft.checklist.map((entry) =>
                                                            entry.id === item.id
                                                                ? { ...entry, completed: !entry.completed }
                                                                : entry
                                                        ),
                                                    })
                                                }
                                                className={cn(
                                                    'flex h-6 w-6 items-center justify-center rounded-full border',
                                                    item.completed
                                                        ? 'border-emerald-500 bg-emerald-500 text-white'
                                                        : 'border-[#cbbca7] text-[#9a8670]'
                                                )}
                                            >
                                                {item.completed ? <Check className="h-3.5 w-3.5" /> : null}
                                            </button>
                                            <input
                                                value={item.text}
                                                onChange={(event) =>
                                                    setDraft({
                                                        ...draft,
                                                        checklist: draft.checklist.map((entry) =>
                                                            entry.id === item.id ? { ...entry, text: event.target.value } : entry
                                                        ),
                                                    })
                                                }
                                                className="flex-1 bg-transparent text-sm text-[#3f3226] outline-none"
                                                placeholder="Checklist item"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDraft({
                                                        ...draft,
                                                        checklist: draft.checklist.filter((entry) => entry.id !== item.id),
                                                    })
                                                }
                                                className="rounded-full bg-white px-3 py-2 text-xs font-medium text-[#8a755c]"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>

                <div className="shrink-0 border-t border-[#eadfcf] bg-[#fffaf1] px-5 py-4 sm:px-7">
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-full bg-white px-5 py-3 text-sm font-medium text-[#6c5b48]"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => void commit()}
                            className="rounded-full bg-[#23180b] px-5 py-3 text-sm font-semibold text-white"
                        >
                            Save changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
