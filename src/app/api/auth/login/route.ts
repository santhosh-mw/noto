import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { createSession, verifyPassword } from '@/lib/auth';
import User from '@/models/User';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const email = body.email?.trim().toLowerCase();
        const password = body.password;

        if (!email || !password) {
            return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
        }

        await dbConnect();

        const user = await User.findOne({ email });
        if (!user || !verifyPassword(password, user.passwordHash)) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        await createSession(user._id.toString());

        return NextResponse.json({
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to log in' }, { status: 500 });
    }
}
