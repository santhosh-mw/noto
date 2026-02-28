import type { NoteStatus } from '@/lib/types';

export interface BoardTemplateNote {
    title: string;
    description: string;
    status: NoteStatus;
}

export interface BoardTemplate {
    key: string;
    label: string;
    description: string;
    accent: string;
    starterNotes: BoardTemplateNote[];
}

export const boardTemplates: BoardTemplate[] = [
    {
        key: 'blank',
        label: 'Blank Studio',
        description: 'Start from a clean board and shape the workflow yourself.',
        accent: 'sunset',
        starterNotes: [],
    },
    {
        key: 'launch',
        label: 'Product Launch',
        description: 'Plan messaging, build milestones, and shipping follow-ups.',
        accent: 'aurora',
        starterNotes: [
            { title: 'Shape launch story', description: 'Define the narrative, target audience, and key moments.', status: 'Backlog' },
            { title: 'Finalize rollout plan', description: 'Map channels, milestones, and responsible owners.', status: 'In Progress' },
            { title: 'Launch retrospective', description: 'Capture what shipped well and what to refine next.', status: 'Completed' },
        ],
    },
    {
        key: 'sprint',
        label: 'Sprint Command',
        description: 'A sharper setup for active sprint work and flow management.',
        accent: 'lagoon',
        starterNotes: [
            { title: 'Prioritize sprint backlog', description: 'Trim scope and lock the work for this cycle.', status: 'Backlog' },
            { title: 'Ship critical story', description: 'Focus on the highest-value task in motion.', status: 'In Progress' },
        ],
    },
    {
        key: 'content',
        label: 'Content Engine',
        description: 'Organize ideation, production, and publishing in one place.',
        accent: 'mint',
        starterNotes: [
            { title: 'Story ideas', description: 'Collect campaign ideas, hooks, and rough concepts.', status: 'Backlog' },
            { title: 'Draft in progress', description: 'Move current writing or design work here.', status: 'In Progress' },
            { title: 'Published work', description: 'Archive shipped content with notes for reuse.', status: 'Completed' },
        ],
    },
];
