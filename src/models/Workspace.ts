import mongoose from 'mongoose';

export interface IWorkspace extends mongoose.Document {
    name: string;
    slug: string;
    ownerId: mongoose.Types.ObjectId;
    memberIds: mongoose.Types.ObjectId[];
    collaborators: string[];
}

const WorkspaceSchema = new mongoose.Schema<IWorkspace>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        memberIds: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: [],
        },
        collaborators: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true }
);

const WorkspaceModel =
    (mongoose.models.Workspace as mongoose.Model<IWorkspace> | undefined) ||
    mongoose.model<IWorkspace>('Workspace', WorkspaceSchema);

export default WorkspaceModel;
