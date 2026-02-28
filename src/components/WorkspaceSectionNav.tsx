'use client';

import Link from 'next/link';
import { Blocks, Compass, GalleryVerticalEnd, Layers3, LogOut, TimerReset } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkspaceSectionNavProps {
    currentPath: string;
}

const items = [
    { href: '/app/dashboard', label: 'Dashboard', icon: Compass },
    { href: '/app/boards', label: 'Boards', icon: Layers3 },
    { href: '/app/templates', label: 'Templates', icon: GalleryVerticalEnd },
    { href: '/app/activity', label: 'Activity', icon: TimerReset },
    { href: '/app/focus', label: 'Focus', icon: Blocks },
];

export default function WorkspaceSectionNav({ currentPath }: WorkspaceSectionNavProps) {
    async function handleLogout() {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/';
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {items.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.href;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                            active
                                ? 'border-[#23180b] bg-[#23180b] text-white'
                                : 'border-[#e6d8c5] bg-white/75 text-[#6f5c47] hover:text-[#23180b]'
                        )}
                    >
                        <Icon className="h-4 w-4" />
                        {item.label}
                    </Link>
                );
            })}
            <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-2 rounded-full border border-[#e6d8c5] bg-white/75 px-3 py-2 text-sm font-medium text-[#6f5c47] transition-colors hover:text-[#23180b]"
            >
                <LogOut className="h-4 w-4" />
                Log out
            </button>
        </div>
    );
}
