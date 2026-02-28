import mongoose from 'mongoose';

export interface IUser extends mongoose.Document {
    name: string;
    email: string;
    passwordHash: string;
    currentWorkspaceId?: mongoose.Types.ObjectId | null;
}

const UserSchema = new mongoose.Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        currentWorkspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Workspace',
            default: null,
        },
    },
    { timestamps: true }
);

const UserModel =
    (mongoose.models.User as mongoose.Model<IUser> | undefined) ||
    mongoose.model<IUser>('User', UserSchema);

export default UserModel;
