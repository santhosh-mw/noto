import mongoose from 'mongoose';

export interface ISession extends mongoose.Document {
    userId: mongoose.Types.ObjectId;
    tokenHash: string;
    expiresAt: Date;
}

const SessionSchema = new mongoose.Schema<ISession>(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        tokenHash: {
            type: String,
            required: true,
            unique: true,
        },
        expiresAt: {
            type: Date,
            required: true,
            index: { expires: 0 },
        },
    },
    { timestamps: true }
);

const SessionModel =
    (mongoose.models.Session as mongoose.Model<ISession> | undefined) ||
    mongoose.model<ISession>('Session', SessionSchema);

export default SessionModel;
