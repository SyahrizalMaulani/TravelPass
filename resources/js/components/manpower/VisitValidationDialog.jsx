export default function VisitValidationDialog({ onClose, notice, children }) {
    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Validasi kunjungan"
        >
            <section className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">SPG · Validasi merchant</p>
                        <h2 className="mt-1 text-xl font-extrabold">Scan QR customer</h2>
                    </div>
                    <button onClick={onClose} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:bg-slate-50">
                        Tutup
                    </button>
                </div>
                {notice && (
                    <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                        {notice}
                    </p>
                )}
                {children}
            </section>
        </div>
    );
}
