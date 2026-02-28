import mongoose from 'mongoose';

export interface IBoard extends mongoose.Document {
    workspaceId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    accent: string;
    projectType: 'personal' | 'collaborative';
    collaborators: string[];
}

const BoardSchema = new mongoose.Schema<IBoard>(
    {
        workspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: [true, 'Please provide a title for the board.'],
            default: 'Main Task',
        },
        description: {
            type: String,
            default: 'A brief description of this board...',
        },
        accent: {
            type: String,
            default: 'sunset',
        },
        projectType: {
            type: String,
            enum: ['personal', 'collaborative'],
            default: 'personal',
        },
        collaborators: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true }
);

const BoardModel =
    (mongoose.models.Board as mongoose.Model<IBoard> | undefined) ||
    mongoose.model<IBoard>('Board', BoardSchema);

export default BoardModel;
