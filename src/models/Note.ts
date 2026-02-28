import mongoose from 'mongoose';

export interface INote extends mongoose.Document {
    boardId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    status: 'Backlog' | 'In Progress' | 'Completed';
    laneOrder: number;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    color: string;
    assignee?: string;
    dueDate?: Date | null;
    labels: string[];
    checklist: Array<{
        id: string;
        text: string;
        completed: boolean;
    }>;
    position: {
        x: number;
        y: number;
    };
}

const NoteSchema = new mongoose.Schema<INote>(
    {
        boardId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Board',
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            default: 'New Noto',
        },
        description: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: ['Backlog', 'In Progress', 'Completed'],
            default: 'Backlog',
        },
        laneOrder: {
            type: Number,
            default: 0,
            index: true,
        },
        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Urgent'],
            default: 'Medium',
        },
        color: {
            type: String,
            default: 'bg-yellow-100', // Using Tailwind color classes for simplicity
        },
        assignee: {
            type: String,
            default: 'Unassigned',
        },
        dueDate: {
            type: Date,
            default: null,
        },
        labels: {
            type: [String],
            default: [],
        },
        checklist: {
            type: [
                new mongoose.Schema(
                    {
                        id: { type: String, required: true },
                        text: { type: String, default: '' },
                        completed: { type: Boolean, default: false },
                    },
                    { _id: false }
                ),
            ],
            default: [],
        },
        position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
        },
    },
    { timestamps: true }
);

const NoteModel =
    (mongoose.models.Note as mongoose.Model<INote> | undefined) ||
    mongoose.model<INote>('Note', NoteSchema);

export default NoteModel;
