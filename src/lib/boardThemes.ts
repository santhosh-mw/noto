export interface BoardTheme {
    key: string;
    label: string;
    description: string;
    preview: string;
    pageGlow: string;
    shell: string;
    boardGlow: string;
    laneBacklog: string;
    laneProgress: string;
    laneDone: string;
    laneTabBacklog: string;
    laneTabProgress: string;
    laneTabDone: string;
    progressShell: string;
}

export const boardThemes: Record<string, BoardTheme> = {
    sunset: {
        key: 'sunset',
        label: 'Sunset',
        description: 'Warm, editorial, and energetic.',
        preview: 'from-amber-400 via-orange-400 to-rose-400',
        pageGlow: 'bg-[radial-gradient(circle,_rgba(255,196,142,0.46),_transparent_62%)]',
        shell: 'from-[#fff7ef] via-[#fff5ea] to-[#fffdf9]',
        boardGlow: 'from-amber-300 via-orange-300 to-rose-300',
        laneBacklog: 'border-[#e5c9a1] bg-[#fff7ea]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)]',
        laneProgress: 'border-[#f1c6a8] bg-[#fff1ea]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)]',
        laneDone: 'border-[#f0d8b5] bg-[#fff8ef]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)]',
        laneTabBacklog: 'bg-[#2c241b] text-white',
        laneTabProgress: 'bg-[#9b4d28] text-white',
        laneTabDone: 'bg-[#7b6847] text-white',
        progressShell: 'border-[#f3dac4] bg-[#fff4ea] text-[#7d4a2c]',
    },
    lagoon: {
        key: 'lagoon',
        label: 'Lagoon',
        description: 'Cool, atmospheric, and focused.',
        preview: 'from-cyan-400 via-sky-400 to-indigo-400',
        pageGlow: 'bg-[radial-gradient(circle,_rgba(123,211,255,0.34),_transparent_62%)]',
        shell: 'from-[#effbff] via-[#f4fbff] to-[#fbfdff]',
        boardGlow: 'from-cyan-300 via-sky-300 to-indigo-300',
        laneBacklog: 'border-[#cfe4ef] bg-[#f7fcff]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]',
        laneProgress: 'border-[#bfe1ef] bg-[#eefaff]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]',
        laneDone: 'border-[#d7ebf0] bg-[#f7fdff]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]',
        laneTabBacklog: 'bg-[#27414a] text-white',
        laneTabProgress: 'bg-[#0f5b78] text-white',
        laneTabDone: 'bg-[#2b7074] text-white',
        progressShell: 'border-[#d4ebf4] bg-[#eef9ff] text-[#2f627a]',
    },
    mint: {
        key: 'mint',
        label: 'Mint',
        description: 'Fresh, airy, and calm.',
        preview: 'from-emerald-400 via-teal-300 to-lime-300',
        pageGlow: 'bg-[radial-gradient(circle,_rgba(134,239,172,0.32),_transparent_62%)]',
        shell: 'from-[#f1fff4] via-[#f6fff7] to-[#fcfffd]',
        boardGlow: 'from-emerald-300 via-teal-300 to-lime-200',
        laneBacklog: 'border-[#d8ead8] bg-[#fafffa]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]',
        laneProgress: 'border-[#ccecdf] bg-[#f2fffb]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]',
        laneDone: 'border-[#cde9d8] bg-[#f3fff6]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]',
        laneTabBacklog: 'bg-[#244136] text-white',
        laneTabProgress: 'bg-[#1f7a66] text-white',
        laneTabDone: 'bg-[#246b4f] text-white',
        progressShell: 'border-[#d7edd4] bg-[#f0fbeb] text-[#35624d]',
    },
    aurora: {
        key: 'aurora',
        label: 'Aurora',
        description: 'Playful, cinematic, and bold.',
        preview: 'from-fuchsia-400 via-pink-400 to-orange-300',
        pageGlow: 'bg-[radial-gradient(circle,_rgba(244,114,182,0.28),_transparent_62%)]',
        shell: 'from-[#fff4fb] via-[#fff7f8] to-[#fffdf8]',
        boardGlow: 'from-fuchsia-300 via-pink-300 to-orange-200',
        laneBacklog: 'border-[#ead4e2] bg-[#fff9fd]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]',
        laneProgress: 'border-[#f0c8d8] bg-[#fff4f8]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]',
        laneDone: 'border-[#f1dccd] bg-[#fff8f3]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]',
        laneTabBacklog: 'bg-[#4d2742] text-white',
        laneTabProgress: 'bg-[#a13a74] text-white',
        laneTabDone: 'bg-[#9a5a3a] text-white',
        progressShell: 'border-[#f0d4e2] bg-[#fff1f7] text-[#8a4368]',
    },
};

export const defaultBoardTheme = boardThemes.sunset;
