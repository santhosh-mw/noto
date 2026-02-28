import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { createSession, hashPassword, setCurrentWorkspace, slugifyWorkspaceName } from '@/lib/auth';
import User from '@/models/User';
import Workspace from '@/models/Workspace';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const name = body.name?.trim();
        const email = body.email?.trim().toLowerCase();
        const password = body.password;
        const workspaceName = body.workspaceName?.trim();

        if (!name || !email || !password || !workspaceName) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (password.length < 8) {
            return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
        }

        await dbConnect();

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: 'Account already exists' }, { status: 409 });
        }

        let slug = slugifyWorkspaceName(workspaceName);
        let suffix = 1;

        while (await Workspace.findOne({ slug })) {
            suffix += 1;
            slug = `${slugifyWorkspaceName(workspaceName)}-${suffix}`;
        }

        const user = await User.create({
            name,
            email,
            passwordHash: hashPassword(password),
        });

        const workspace = await Workspace.create({
            name: workspaceName,
            slug,
            ownerId: user._id,
            memberIds: [user._id],
            collaborators: [user.name],
        });

        await setCurrentWorkspace(user._id.toString(), workspace._id.toString());
        await createSession(user._id.toString());

        return NextResponse.json({
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
            },
            workspace: {
                id: workspace._id.toString(),
                name: workspace.name,
                slug: workspace.slug,
            },
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to sign up' }, { status: 500 });
    }
}
