'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers3, Plus, Sparkles, UserRound, Users } from 'lucide-react';
import { boardTemplates } from '@/lib/boardTemplates';
import { boardThemes } from '@/lib/boardThemes';
import type { NoteStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface BoardWizardProps {
    open: boolean;
    onClose: () => void;
    currentUserName: string;
    existingCollaborators: string[];
    onCreate: (payload: {
        title: string;
        description: string;
        accent: string;
        projectType: 'personal' | 'collaborative';
        collaborators: string[];
        starterNotes: Array<{ title: string; description: string; status: NoteStatus }>;
    }) => Promise<void>;
}

const planningModes = [
    {
        key: 'studio',
        label: 'Studio',
        description: 'Loose, visual, and idea friendly.',
    },
    {
        key: 'command',
        label: 'Command',
        description: 'Sharper flow for execution and deadlines.',
    },
];

export default function BoardWizard({ open, onClose, onCreate, currentUserName, existingCollaborators }: BoardWizardProps) {
    const [step, setStep] = useState(0);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [projectType, setProjectType] = useState<'personal' | 'collaborative'>('personal');
    const [collaboratorsInput, setCollaboratorsInput] = useState('');
    const [accent, setAccent] = useState('sunset');
    const [templateKey, setTemplateKey] = useState('blank');
    const [planningMode, setPlanningMode] = useState('studio');
    const [submitting, setSubmitting] = useState(false);

    const selectedTemplate = boardTemplates.find((template) => template.key === templateKey) || boardTemplates[0];
    const selectedTheme = boardThemes[accent] || boardThemes.sunset;

    const parsedCollaborators = collaboratorsInput
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean);

    const canContinue = useMemo(() => {
        if (step === 0) {
            return true;
        }

        if (step === 1) {
            return title.trim().length > 0;
        }

        if (step === 3 && projectType === 'collaborative') {
            return parsedCollaborators.length > 0;
        }

        return true;
    }, [parsedCollaborators.length, projectType, step, title]);

    function reset() {
        setStep(0);
        setTitle('');
        setDescription('');
        setProjectType('personal');
        setCollaboratorsInput('');
        setAccent('sunset');
        setTemplateKey('blank');
        setPlanningMode('studio');
        setSubmitting(false);
    }

    async function handleClose() {
        if (submitting) {
            return;
        }

        reset();
        onClose();
    }

    async function handleCreate() {
        if (submitting) {
            return;
        }

        setSubmitting(true);

        await onCreate({
            title: title.trim(),
            description:
                description.trim() ||
                `${selectedTemplate.description} Built in ${planningMode === 'studio' ? 'a looser studio style' : 'a sharper command style'}.`,
            accent,
            projectType,
            collaborators: projectType === 'personal' ? [currentUserName] : Array.from(new Set(parsedCollaborators)),
            starterNotes: selectedTemplate.starterNotes,
        });

        reset();
        onClose();
    }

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

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[110] overflow-hidden bg-[#2b1807]/40 px-3 py-3 backdrop-blur-md sm:px-4 sm:py-6">
            <div className="flex h-full items-center justify-center">
                <div className="shadow-board bg-noise flex max-h-[min(92dvh,56rem)] w-full max-w-5xl flex-col overflow-hidden rounded-[2.2rem] border border-white/70 bg-[#fffaf1]/95 sm:rounded-[2.6rem]">
                    <div className="shrink-0 border-b border-[#eadfcf] px-5 py-4 sm:px-8 sm:py-5">
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Board Studio
                                </div>
                                <h2 className="mt-3 font-serif text-3xl tracking-tight text-[#23180b] sm:mt-4 sm:text-4xl">Design a board world</h2>
                                <p className="mt-1 text-sm leading-6 text-[#6b5b49] sm:mt-2">
                                    Choose the planning style, mood, and starter structure before the board exists.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => void handleClose()}
                                className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#6b5b49]"
                            >
                                Close
                            </button>
                        </div>

                        <div className="mt-4 flex items-center gap-2 sm:mt-5">
                            {[0, 1, 2, 3, 4].map((index) => (
                                <div
                                    key={index}
                                    className={cn('h-2 flex-1 rounded-full transition-colors', index <= step ? 'bg-[#23180b]' : 'bg-[#eadfcf]')}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(22rem,0.92fr)]">
                        <div className="min-h-0 overflow-y-auto px-5 py-4 sm:px-8 sm:py-6">
                            {step === 0 ? (
                                <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                                    <div>
                                        <div className="text-sm font-semibold text-[#7b6853]">Step 1</div>
                                        <h3 className="mt-2 font-serif text-3xl tracking-tight text-[#23180b]">Pick a starting ritual</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            Begin with a template if you want the board to open with structure.
                                        </p>
                                    </div>

                                    <div className="grid gap-3">
                                        {boardTemplates.map((template) => (
                                            <button
                                                key={template.key}
                                                type="button"
                                                onClick={() => {
                                                    setTemplateKey(template.key);
                                                    setAccent(template.accent);
                                                    setTitle((current) => current.trim() || template.label);
                                                    setDescription((current) => current.trim() || template.description);
                                                }}
                                                className={cn(
                                                    'rounded-[1.7rem] border p-5 text-left transition-all',
                                                    templateKey === template.key
                                                        ? 'border-[#23180b] bg-[#23180b] text-white'
                                                        : 'border-[#eadfcf] bg-white/75 text-[#23180b]'
                                                )}
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div>
                                                        <div className="font-semibold">{template.label}</div>
                                                        <div className={cn('mt-2 text-sm leading-6', templateKey === template.key ? 'text-white/72' : 'text-[#6b5b49]')}>
                                                            {template.description}
                                                        </div>
                                                    </div>
                                                    {templateKey === template.key ? <Check className="h-5 w-5" /> : null}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {step === 1 ? (
                                <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                                    <div>
                                        <div className="text-sm font-semibold text-[#7b6853]">Step 2</div>
                                        <h3 className="mt-2 font-serif text-3xl tracking-tight text-[#23180b]">Name the board</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            Give it a title that feels like the board has a job in the workspace.
                                        </p>
                                    </div>

                                    <label className="block rounded-[1.8rem] border border-[#eadfcf] bg-white/75 px-5 py-4">
                                        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b6853]">Title</div>
                                        <input
                                            autoFocus
                                            value={title}
                                            onChange={(event) => setTitle(event.target.value)}
                                            placeholder="Launch Room, Weekly Studio, Sprint Command..."
                                            className="mt-3 w-full bg-transparent font-serif text-3xl text-[#23180b] outline-none"
                                        />
                                    </label>

                                    <label className="block rounded-[1.8rem] border border-[#e5dfcc] bg-[#faf7f1] px-5 py-4">
                                        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b6853]">Description</div>
                                        <textarea
                                            value={description}
                                            onChange={(event) => setDescription(event.target.value)}
                                            placeholder="What kind of work belongs here?"
                                            className="mt-3 min-h-28 w-full resize-none bg-transparent text-base leading-7 text-[#3d3228] outline-none"
                                        />
                                    </label>
                                </div>
                            ) : null}

                            {step === 2 ? (
                                <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                                    <div>
                                        <div className="text-sm font-semibold text-[#7b6853]">Step 3</div>
                                        <h3 className="mt-2 font-serif text-3xl tracking-tight text-[#23180b]">Choose the planning energy</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            Decide whether this board should feel loose and creative or sharp and operational.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 md:grid-cols-2">
                                        {planningModes.map((mode) => (
                                            <button
                                                key={mode.key}
                                                type="button"
                                                onClick={() => setPlanningMode(mode.key)}
                                                className={cn(
                                                    'rounded-[1.75rem] border p-5 text-left transition-all',
                                                    planningMode === mode.key
                                                        ? 'border-[#23180b] bg-[#23180b] text-white'
                                                        : 'border-[#eadfcf] bg-white/75 text-[#23180b]'
                                                )}
                                            >
                                                <div className="text-xl font-semibold">{mode.label}</div>
                                                <div className={cn('mt-2 text-sm leading-6', planningMode === mode.key ? 'text-white/72' : 'text-[#6b5b49]')}>
                                                    {mode.description}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            {step === 3 ? (
                                <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                                    <div>
                                        <div className="text-sm font-semibold text-[#7b6853]">Step 4</div>
                                        <h3 className="mt-2 font-serif text-3xl tracking-tight text-[#23180b]">Pick the collaborator setup</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            Personal boards stay scoped to you. Collaborative boards reuse names across the workspace.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 md:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => setProjectType('personal')}
                                            className={cn(
                                                'rounded-[1.75rem] border p-5 text-left transition-all',
                                                projectType === 'personal'
                                                    ? 'border-[#23180b] bg-[#23180b] text-white'
                                                    : 'border-[#eadfcf] bg-white/75 text-[#23180b]'
                                            )}
                                        >
                                            <UserRound className="h-5 w-5" />
                                            <div className="mt-4 text-xl font-semibold">Personal</div>
                                            <div className={cn('mt-2 text-sm leading-6', projectType === 'personal' ? 'text-white/72' : 'text-[#6b5b49]')}>
                                                Keep it private to your own planning flow.
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setProjectType('collaborative')}
                                            className={cn(
                                                'rounded-[1.75rem] border p-5 text-left transition-all',
                                                projectType === 'collaborative'
                                                    ? 'border-[#23180b] bg-[#23180b] text-white'
                                                    : 'border-[#eadfcf] bg-white/75 text-[#23180b]'
                                            )}
                                        >
                                            <Users className="h-5 w-5" />
                                            <div className="mt-4 text-xl font-semibold">Collaborative</div>
                                            <div className={cn('mt-2 text-sm leading-6', projectType === 'collaborative' ? 'text-white/72' : 'text-[#6b5b49]')}>
                                                Seed the board with collaborators you will reuse later.
                                            </div>
                                        </button>
                                    </div>

                                    {projectType === 'personal' ? (
                                        <div className="rounded-[1.75rem] border border-[#eadfcf] bg-white/75 p-5">
                                            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b6853]">Default collaborator</div>
                                            <div className="mt-3 text-lg font-semibold text-[#23180b]">{currentUserName}</div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4 rounded-[1.75rem] border border-[#eadfcf] bg-white/75 p-5">
                                            <div>
                                                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b6853]">Collaborators</div>
                                                <input
                                                    value={collaboratorsInput}
                                                    onChange={(event) => setCollaboratorsInput(event.target.value)}
                                                    placeholder="Anita, Ravi, Priya"
                                                    className="mt-3 w-full rounded-2xl border border-[#eadfcf] bg-white px-4 py-3 text-base text-[#23180b] outline-none"
                                                />
                                            </div>

                                            {existingCollaborators.length > 0 ? (
                                                <div>
                                                    <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b6853]">Workspace collaborators</div>
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {existingCollaborators.map((name) => (
                                                            <button
                                                                key={name}
                                                                type="button"
                                                                onClick={() => setCollaboratorsInput(Array.from(new Set([...parsedCollaborators, name])).join(', '))}
                                                                className="rounded-full border border-[#eadfcf] bg-white px-3 py-1.5 text-sm font-medium text-[#5c4934]"
                                                            >
                                                                {name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            ) : null}

                            {step === 4 ? (
                                <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
                                    <div>
                                        <div className="text-sm font-semibold text-[#7b6853]">Step 5</div>
                                        <h3 className="mt-2 font-serif text-3xl tracking-tight text-[#23180b]">Choose the board world</h3>
                                        <p className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            Pick the visual identity that will drive the board surface, lanes, and cards.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 md:grid-cols-2">
                                        {Object.values(boardThemes).map((option) => (
                                            <button
                                                key={option.key}
                                                type="button"
                                                onClick={() => setAccent(option.key)}
                                                className={cn(
                                                    'rounded-[1.75rem] border p-4 text-left transition-all',
                                                    accent === option.key
                                                        ? 'border-[#23180b] bg-[#23180b] text-white'
                                                        : 'border-[#eadfcf] bg-white/75 text-[#23180b]'
                                                )}
                                            >
                                                <div className={cn('h-16 rounded-2xl bg-gradient-to-r', option.preview)} />
                                                <div className="mt-4 flex items-center justify-between gap-3">
                                                    <div>
                                                        <div className="font-semibold">{option.label}</div>
                                                        <div className={cn('text-sm', accent === option.key ? 'text-white/72' : 'text-[#6b5b49]')}>
                                                            {option.description}
                                                        </div>
                                                    </div>
                                                    {accent === option.key ? <Check className="h-5 w-5" /> : null}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : null}
                        </div>

                        <div className="hidden min-h-0 border-t border-[#eadfcf] bg-[#f8f3ea] p-6 lg:block lg:border-l lg:border-t-0">
                            <div className="mx-auto h-full max-w-xl">
                            <div className="flex h-full max-h-full flex-col rounded-[2rem] border border-white/80 bg-white/78 p-5 shadow-sm">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#7b6853]">
                                    <Layers3 className="h-4 w-4" />
                                    Live preview
                                </div>
                                <div className="mt-4 min-h-0 flex-1 overflow-hidden rounded-[1.8rem] border border-white/80 bg-white">
                                    <div className={cn('h-24 shrink-0 bg-gradient-to-r', selectedTheme.preview)} />
                                    <div className="bg-noise h-full overflow-y-auto px-5 py-5">
                                        <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7b6853]">
                                            {selectedTemplate.label}
                                        </div>
                                        <div className="mt-4 font-serif text-3xl tracking-tight text-[#23180b]">
                                            {title || 'Untitled Board'}
                                        </div>
                                        <div className="mt-2 text-sm leading-6 text-[#6b5b49]">
                                            {description.trim() || selectedTemplate.description}
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span className="rounded-full bg-[#f5eee2] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#6b5b49]">
                                                {planningMode}
                                            </span>
                                            <span className="rounded-full bg-[#eef7ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5f7280]">
                                                {projectType}
                                            </span>
                                        </div>

                                        <div className="mt-5 grid gap-3">
                                            {(selectedTemplate.starterNotes.length > 0 ? selectedTemplate.starterNotes : [
                                                { title: 'Your first note', description: 'Starter notes from the chosen template will appear here.', status: 'Backlog' as NoteStatus },
                                            ]).slice(0, 3).map((entry, index) => (
                                                <div
                                                    key={`${entry.title}-${index}`}
                                                    className="rounded-[1.3rem] border border-[#eadfcf] bg-[#fffaf1] px-4 py-3 shadow-sm"
                                                >
                                                    <div className="text-sm font-semibold text-[#23180b]">{entry.title}</div>
                                                    <div className="mt-1 text-xs leading-5 text-[#6b5b49]">{entry.description}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            </div>
                        </div>
                    </div>

                    <div className="shrink-0 border-t border-[#eadfcf] px-5 py-4 sm:px-8 sm:py-5">
                        <div className="flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={() => (step === 0 ? void handleClose() : setStep(step - 1))}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#6b5b49]"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                {step === 0 ? 'Cancel' : 'Back'}
                            </button>

                            {step < 4 ? (
                                <button
                                    type="button"
                                    disabled={!canContinue}
                                    onClick={() => setStep(step + 1)}
                                    className="inline-flex min-w-28 items-center justify-center gap-2 rounded-full bg-[#23180b] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={submitting || !title.trim()}
                                    onClick={() => void handleCreate()}
                                    className="inline-flex min-w-36 items-center justify-center gap-2 rounded-full bg-[#23180b] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Plus className="h-4 w-4" />
                                    {submitting ? 'Creating...' : 'Create Board'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
