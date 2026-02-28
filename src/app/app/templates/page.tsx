import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';
import WorkspaceSectionNav from '@/components/WorkspaceSectionNav';
import { getAuthContext } from '@/lib/auth';
import { boardTemplates } from '@/lib/boardTemplates';
import { boardThemes } from '@/lib/boardThemes';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage() {
    const authContext = await getAuthContext();

    if (!authContext) {
        redirect('/login');
    }

    return (
        <main className="relative min-h-screen overflow-hidden px-6 py-8">
            <div className="pointer-events-none absolute inset-0 bg-paper-grid opacity-25" />
            <div className="pointer-events-none absolute inset-0 bg-noise opacity-45" />
            <div className="relative mx-auto max-w-7xl space-y-6">
                <section className="shadow-board bg-noise rounded-[2rem] border border-white/70 bg-[#fffaf1]/90 p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#ead8b8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#7c6648]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Templates
                            </div>
                            <h1 className="mt-4 font-serif text-5xl tracking-tight text-[#23180b]">Start from a stronger shape</h1>
                        </div>
                        <WorkspaceSectionNav currentPath="/app/templates" />
                    </div>
                </section>

                <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {boardTemplates.map((template) => {
                        const theme = boardThemes[template.accent] || boardThemes.sunset;
                        return (
                            <div key={template.key} className="shadow-board rounded-[2rem] border border-white/70 bg-[#fffaf1]/88 p-5">
                                <div className={`h-24 rounded-[1.4rem] bg-gradient-to-r ${theme.preview}`} />
                                <div className="mt-5 font-serif text-3xl text-[#23180b]">{template.label}</div>
                                <p className="mt-2 text-sm leading-7 text-[#6d5d4b]">{template.description}</p>
                                <div className="mt-4 space-y-2">
                                    {template.starterNotes.slice(0, 3).map((note) => (
                                        <div key={note.title} className="rounded-[1.2rem] border border-[#eadfcf] bg-white/75 px-3 py-3 text-sm text-[#3f3226]">
                                            {note.title}
                                        </div>
                                    ))}
                                </div>
                                <Link href="/app/boards" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#23180b] px-4 py-2 text-sm font-semibold text-white">
                                    Use in wizard
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        );
                    })}
                </section>
            </div>
        </main>
    );
}
