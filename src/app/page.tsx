import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Building2, Layers3, ShieldCheck, Sparkles } from 'lucide-react';
import { getAuthContext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const authContext = await getAuthContext();

  if (authContext) {
    redirect('/app');
  }

  return (
    <main className="relative min-h-screen overflow-hidden text-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
      <div className="pointer-events-none absolute left-[-8%] top-[-5%] h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(255,196,142,0.45),_transparent_62%)] blur-3xl" />
      <div className="pointer-events-none absolute right-[-10%] top-[8%] h-96 w-96 rounded-full bg-[radial-gradient(circle,_rgba(123,211,255,0.35),_transparent_62%)] blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 py-8 sm:px-8 lg:px-10">
        <header className="shadow-board bg-noise flex items-center justify-between rounded-full border border-white/70 bg-[#fffaf1]/88 px-5 py-3 backdrop-blur-xl">
          <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.26em] text-[#6f5c47]">
            <Sparkles className="h-4 w-4" />
            Noto
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-[#6f5c47]">
              Log in
            </Link>
            <Link href="/signup" className="rounded-full bg-[#23180b] px-4 py-2 text-sm font-semibold text-white">
              Sign up
            </Link>
          </div>
        </header>

        <section className="grid gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.26em] text-[#7b6853]">
              Workspace-based planning
            </div>
            <h1 className="mt-6 font-serif text-5xl tracking-tight text-[#23180b] sm:text-7xl">
              Planning that feels curated, tactile, and alive.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-[#645544]">
              Noto gives every organization its own workspace, then turns boards and notes into a warmer,
              more expressive planning studio instead of another flat productivity grid.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#23180b] px-6 py-3.5 text-sm font-semibold text-white"
              >
                Create workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-[#dbcdb9] bg-white/82 px-6 py-3.5 text-sm font-semibold text-[#5d4934]"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="shadow-board bg-noise rounded-[2.7rem] border border-white/70 bg-[#fffaf1]/88 p-6 backdrop-blur-2xl">
            <div className="grid gap-4">
              <div className="rounded-[2.2rem] border border-[#3d2710]/20 bg-[linear-gradient(180deg,#221508_0%,#111827_100%)] p-6 text-white">
                <div className="text-sm font-semibold uppercase tracking-[0.24em] text-white/55">Workspace</div>
                <div className="mt-4 font-serif text-4xl text-[#fff4dc]">Acme Product</div>
                <div className="mt-2 text-sm leading-7 text-white/65">
                  Strategy boards, launch tasks, and delivery notes stay isolated from every other team, while the
                  interface still feels like a living boardroom wall.
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.75rem] border border-[#eadbc6] bg-[#fff7e8] p-5">
                  <Building2 className="h-5 w-5 text-[#7b6853]" />
                  <div className="mt-4 font-semibold text-[#23180b]">Workspace tenancy</div>
                  <div className="mt-2 text-sm leading-6 text-[#6e5e4b]">Organizations keep boards and notes scoped correctly.</div>
                </div>
                <div className="rounded-[1.75rem] border border-[#dbeaf0] bg-[#f1fbff] p-5">
                  <Layers3 className="h-5 w-5 text-[#5d7381]" />
                  <div className="mt-4 font-semibold text-[#23180b]">Visual planning</div>
                  <div className="mt-2 text-sm leading-6 text-[#6e5e4b]">A tactile studio board instead of another anonymous task app.</div>
                </div>
                <div className="rounded-[1.75rem] border border-[#d9eadf] bg-[#f2fcf5] p-5">
                  <ShieldCheck className="h-5 w-5 text-[#4d775d]" />
                  <div className="mt-4 font-semibold text-[#23180b]">Owned access</div>
                  <div className="mt-2 text-sm leading-6 text-[#6e5e4b]">Accounts, sessions, and workspace context live in MongoDB.</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
