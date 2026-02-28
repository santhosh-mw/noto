'use client';

'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    tone?: 'danger' | 'default';
    onCancel: () => void;
    onConfirm: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancel',
    tone = 'danger',
    onCancel,
    onConfirm,
}: ConfirmDialogProps) {
    useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/45 px-4 py-6 backdrop-blur-sm">
            <div className="flex min-h-full items-center justify-center">
            <div className="w-full max-w-md rounded-[2rem] border border-white/60 bg-white p-6 shadow-[0_30px_90px_rgba(15,23,42,0.24)]">
                <div className="flex items-start gap-4">
                    <div
                        className={cn(
                            'rounded-2xl p-3',
                            tone === 'danger' ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-700'
                        )}
                    >
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
                        <p className="text-sm leading-6 text-slate-600">{description}</p>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-full bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-600"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={cn(
                            'rounded-full px-4 py-2.5 text-sm font-semibold text-white',
                            tone === 'danger' ? 'bg-rose-600' : 'bg-slate-900'
                        )}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
            </div>
        </div>
    );
}
