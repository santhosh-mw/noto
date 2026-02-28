import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Session from '@/models/Session';
import User from '@/models/User';
import Workspace from '@/models/Workspace';

const SESSION_COOKIE = 'sticky_canvas_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    currentWorkspaceId: string | null;
}

export interface AuthWorkspace {
    id: string;
    name: string;
    slug: string;
    ownerId: string;
    collaborators: string[];
}

export interface AuthContext {
    user: AuthUser;
    workspaces: AuthWorkspace[];
    currentWorkspace: AuthWorkspace | null;
}

function hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashPassword(password: string) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string) {
    const [salt, key] = storedHash.split(':');
    const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derivedKey, 'hex'));
}

export async function createSession(userId: string) {
    await dbConnect();

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await Session.create({
        userId,
        tokenHash,
        expiresAt,
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        expires: expiresAt,
    });
}

export async function destroySession() {
    await dbConnect();
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (token) {
        await Session.deleteOne({ tokenHash: hashToken(token) });
    }

    cookieStore.delete(SESSION_COOKIE);
}

export async function getAuthContext(): Promise<AuthContext | null> {
    await dbConnect();
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
        return null;
    }

    const session = await Session.findOne({
        tokenHash: hashToken(token),
        expiresAt: { $gt: new Date() },
    });

    if (!session) {
        return null;
    }

    const user = await User.findById(session.userId);
    if (!user) {
        return null;
    }

    const workspaces = await Workspace.find({
        memberIds: user._id,
    })
        .sort({ createdAt: 1 });

    const mappedWorkspaces = workspaces.map((workspace) => ({
        id: workspace._id.toString(),
        name: workspace.name,
        slug: workspace.slug,
        ownerId: workspace.ownerId.toString(),
        collaborators: workspace.collaborators || [],
    }));
    const currentWorkspace =
        mappedWorkspaces.find((workspace) => workspace.id === user.currentWorkspaceId?.toString()) ||
        mappedWorkspaces[0] ||
        null;

    return {
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            currentWorkspaceId: currentWorkspace?.id || null,
        },
        workspaces: mappedWorkspaces,
        currentWorkspace,
    };
}

export async function requireAuthContext() {
    const authContext = await getAuthContext();

    if (!authContext) {
        return {
            error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
        };
    }

    return { authContext };
}

export async function setCurrentWorkspace(userId: string, workspaceId: string | null) {
    await dbConnect();
    await User.findByIdAndUpdate(userId, { $set: { currentWorkspaceId: workspaceId } });
}

export function slugifyWorkspaceName(name: string) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);
}
