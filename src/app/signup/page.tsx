import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { getAuthContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function SignupPage() {
    const authContext = await getAuthContext();

    if (authContext) {
        redirect('/app');
    }

    return (
        <main className="relative min-h-screen overflow-hidden px-6 py-10">
            <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
            <div className="pointer-events-none absolute left-[-10%] top-[-8%] h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(255,196,142,0.42),_transparent_62%)] blur-3xl" />
            <div className="pointer-events-none absolute right-[-8%] bottom-[-10%] h-96 w-96 rounded-full bg-[radial-gradient(circle,_rgba(255,147,187,0.24),_transparent_62%)] blur-3xl" />
            <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
                <AuthForm mode="signup" />
            </div>
        </main>
    );
}
