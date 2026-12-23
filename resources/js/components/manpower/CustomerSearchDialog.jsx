import FieldError from "../shared/FieldError";

export default function CustomerSearchDialog({
    open,
    onClose,
    onSubmit,
    query,
    onQueryChange,
    results,
    busy,
    error,
}) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-label="Cari customer">
            <section className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold">Cari customer</h3>
                    <button onClick={onClose} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold">Tutup</button>
                </div>
                <form onSubmit={onSubmit} className="mt-4">
                    <div className="flex gap-2">
                        <input autoFocus required minLength={2} value={query} onChange={onQueryChange} placeholder="Nama, nomor WhatsApp, atau kode" aria-invalid={Boolean(error)} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3" />
                        <button disabled={busy} className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white disabled:opacity-70">{busy ? "Mencari…" : "Cari"}</button>
                    </div>
                    <FieldError message={error?.[0]} />
                </form>
                {results.length > 0 && (
                    <div className="mt-4 max-h-72 divide-y divide-slate-100 overflow-auto">
                        {results.map((customer) => (
                            <div key={customer.travel_pass_code} className="py-3 text-sm">
                                <strong>{customer.name}</strong> · {customer.travel_pass_code} · {customer.activation_status}
                                <div className="text-slate-500">{customer.phone} · {customer.registration_location_name || "Online"}</div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
