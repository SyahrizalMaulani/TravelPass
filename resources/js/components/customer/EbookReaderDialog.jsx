const PAGES = [
    { file: 'Travel-Pass---Cover.webp', title: 'Cover Travel Pass Bandung' },
    { file: 'Travel-Pass---Page-1---2.webp', title: 'Halaman 1 E-Book Travel Pass' },
    { file: 'Travel-Pass---Page-2---3.webp', title: 'Halaman 2 E-Book Travel Pass' },
    { file: 'Travel-Pass---Page-3---4.webp', title: 'Halaman 3 E-Book Travel Pass' },
];

export default function EbookReaderDialog({ open, onClose }) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/75 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="E-Book Travel Pass Bandung">
            <section className="mx-auto flex h-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
                <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
                    <h2 className="text-lg font-extrabold">E-Book Travel Pass Bandung</h2>
                    <button onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold hover:bg-slate-50">Tutup</button>
                </header>
                <div className="overflow-y-auto bg-slate-100 p-3 sm:p-6">
                    <div className="mx-auto max-w-3xl space-y-4">
                        {PAGES.map((page) => (
                            <img key={page.file} src={`/assets/travel-pass/${page.file}`} alt={page.title} loading="lazy" className="h-auto w-full rounded-xl bg-white shadow-sm" />
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
