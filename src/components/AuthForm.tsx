'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Building2, Mail, User2 } from 'lucide-react';

interface AuthFormProps {
    mode: 'login' | 'signup';
}

export default function AuthForm({ mode }: AuthFormProps) {
    const [name, setName] = useState('');
    const [workspaceName, setWorkspaceName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isSignup = mode === 'signup';

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(isSignup ? { name, workspaceName, email, password } : { email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            setError(data.error || 'Something went wrong');
            setSubmitting(false);
            return;
        }

        window.location.href = '/app';
    }

    return (
        <div className="shadow-board bg-noise w-full max-w-md rounded-[2.5rem] border border-white/70 bg-[#fffaf1]/90 p-8 backdrop-blur-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.26em] text-[#7b6853]">
                {isSignup ? 'Create account' : 'Welcome back'}
            </div>
            <h1 className="mt-4 font-serif text-5xl tracking-tight text-[#23180b]">
                {isSignup ? 'Open your studio.' : 'Return to your board.'}
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#6e5e4b]">
                {isSignup
                    ? 'Create an account and a workspace so your boards, notes, and collaborators stay separated with intention.'
                    : 'Sign in and continue from the exact workspace where your planning left off.'}
            </p>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                {isSignup ? (
                    <>
                        <label className="block rounded-[1.7rem] border border-[#eadbc6] bg-white/70 px-4 py-3">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6648]">
                                <User2 className="h-3.5 w-3.5" />
                                Your name
                            </div>
                            <input
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                className="mt-2 w-full bg-transparent text-base text-[#23180b] outline-none"
                                placeholder="Santhosh"
                                required
                            />
                        </label>
                        <label className="block rounded-[1.7rem] border border-[#dbeaf0] bg-[#f5fbff]/80 px-4 py-3">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#5d7381]">
                                <Building2 className="h-3.5 w-3.5" />
                                Workspace
                            </div>
                            <input
                                value={workspaceName}
                                onChange={(event) => setWorkspaceName(event.target.value)}
                                className="mt-2 w-full bg-transparent text-base text-[#23180b] outline-none"
                                placeholder="Acme Product"
                                required
                            />
                        </label>
                    </>
                ) : null}

                <label className="block rounded-[1.7rem] border border-[#eadbc6] bg-white/70 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6648]">
                        <Mail className="h-3.5 w-3.5" />
                        Email
                    </div>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="mt-2 w-full bg-transparent text-base text-[#23180b] outline-none"
                        placeholder="you@company.com"
                        required
                    />
                </label>

                <label className="block rounded-[1.7rem] border border-[#e8dfd1] bg-[#faf8f2]/90 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7c6648]">Password</div>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="mt-2 w-full bg-transparent text-base text-[#23180b] outline-none"
                        placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                        required
                    />
                </label>

                {error ? <div className="rounded-[1.35rem] bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</div> : null}

                <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#23180b] px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                    {submitting ? 'Working...' : isSignup ? 'Create account' : 'Sign in'}
                    <ArrowRight className="h-4 w-4" />
                </button>
            </form>

            <div className="mt-6 text-sm text-[#6e5e4b]">
                {isSignup ? 'Already have an account?' : 'Need a workspace?'}{' '}
                <Link href={isSignup ? '/login' : '/signup'} className="font-semibold text-[#23180b]">
                    {isSignup ? 'Sign in' : 'Create one'}
                </Link>
            </div>
        </div>
    );
}
