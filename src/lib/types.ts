export type NoteStatus = 'Backlog' | 'In Progress' | 'Completed';
export type NotePriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface ChecklistItem {
    id: string;
    text: string;
    completed: boolean;
}

export interface Board {
    _id: string;
    workspaceId: string;
    title: string;
    description: string;
    accent: string;
    projectType: 'personal' | 'collaborative';
    collaborators: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface Workspace {
    id: string;
    name: string;
    slug: string;
    ownerId: string;
    collaborators: string[];
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    currentWorkspaceId: string | null;
}

export interface Note {
    _id: string;
    boardId: string;
    title: string;
    description: string;
    status: NoteStatus;
    laneOrder: number;
    priority: NotePriority;
    color: string;
    assignee: string;
    dueDate?: string | null;
    labels: string[];
    checklist: ChecklistItem[];
    position: {
        x: number;
        y: number;
    };
    createdAt?: string;
    updatedAt?: string;
}
