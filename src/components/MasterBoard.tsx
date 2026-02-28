'use client';

import { Sparkles } from 'lucide-react';
import type { Board } from '@/lib/types';
import { cn } from '@/lib/utils';

interface MasterBoardProps {
    board: Board;
    progress: number;
    total: number;
    completed: number;
    inProgress: number;
    backlog: number;
    accentClasses: string;
    onFieldCommit: (field: 'title' | 'description', value: string) => void;
    onAccentChange: (accent: string) => void;
}

const accents = [
    { key: 'sunset', label: 'Sunset', classes: 'from-amber-300 via-orange-300 to-rose-300' },
    { key: 'lagoon', label: 'Lagoon', classes: 'from-cyan-300 via-sky-300 to-indigo-300' },
    { key: 'mint', label: 'Mint', classes: 'from-emerald-300 via-lime-200 to-teal-300' },
    { key: 'aurora', label: 'Aurora', classes: 'from-fuchsia-300 via-pink-300 to-orange-200' },
];

export default function MasterBoard({
    board,
    progress,
    completed,
    inProgress,
    backlog,
    accentClasses,
    onFieldCommit,
    onAccentChange,
}: MasterBoardProps) {
    return (
        <section className="relative overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/70 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
            <div className={cn('absolute inset-x-8 top-0 h-12 rounded-full bg-gradient-to-r opacity-55 blur-3xl', accentClasses)} />

            <div className="relative flex flex-col gap-3">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                    <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                            <Sparkles className="h-3.5 w-3.5" />
                            Board
                        </div>
                        <input
                            className="mt-2 w-full bg-transparent text-xl font-semibold tracking-tight text-slate-900 outline-none sm:text-2xl"
                            defaultValue={board.title}
                            onBlur={(event) => onFieldCommit('title', event.target.value.trim() || board.title)}
                        />
                        <textarea
                            className="mt-1 min-h-0 w-full resize-none bg-transparent text-sm leading-6 text-slate-600 outline-none"
                            defaultValue={board.description}
                            onBlur={(event) => onFieldCommit('description', event.target.value.trim() || board.description)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 xl:w-auto">
                        <div className="rounded-2xl bg-white/85 px-3 py-2 shadow-sm">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Progress</div>
                            <div className="mt-1 text-lg font-semibold text-slate-900">{progress}%</div>
                        </div>
                        <div className="rounded-2xl bg-slate-950 px-3 py-2 text-white shadow-sm">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">Flow</div>
                            <div className="mt-1 text-sm font-semibold">{backlog} / {inProgress} / {completed}</div>
                        </div>
                    </div>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                        className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', accentClasses)}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {accents.map((accent) => (
                        <button
                            key={accent.key}
                            type="button"
                            onClick={() => onAccentChange(accent.key)}
                            className={cn(
                                'rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200',
                                board.accent === accent.key
                                    ? 'border-slate-900 bg-slate-900 text-white'
                                    : 'border-white/70 bg-white/75 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                            )}
                        >
                            <span className={cn('mr-2 inline-block h-2 w-2 rounded-full bg-gradient-to-r align-middle', accent.classes)} />
                            {accent.label}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
