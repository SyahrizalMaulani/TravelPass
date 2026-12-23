export default function MerchantDetailPage({ merchant, stamped, onShowQr, loading }) {
    if (loading) return <section className="rounded-3xl bg-white p-8">Memuat detail merchant…</section>;
    if (!merchant) return <section className="rounded-3xl bg-white p-8"><h2 className="text-xl font-extrabold">Merchant tidak ditemukan</h2><a href="/login" className="mt-4 inline-block font-bold text-emerald-700">Kembali ke perjalanan</a></section>;

    return (
        <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-white shadow-sm">
            {merchant.image_url && <img src={merchant.image_url} alt={merchant.name} className="max-h-96 w-full object-cover" />}
            <div className="p-6 sm:p-9">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{merchant.region || 'Bandung'} · {merchant.category}</p>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{merchant.title || merchant.name}</h2>
                <section className="mt-7"><h3 className="text-lg font-extrabold">Cerita merchant</h3><p className="mt-2 whitespace-pre-line leading-7 text-slate-600">{merchant.story || 'Kenali merchant partner Travel Pass Bandung.'}</p></section>
                <section className="mt-6 rounded-2xl bg-emerald-50 p-5"><h3 className="font-extrabold text-emerald-900">Promo Travel Pass</h3><p className="mt-2 leading-6 text-emerald-950">{merchant.promo_detail || merchant.promo_label}</p><p className="mt-2 text-sm font-bold text-emerald-800">{merchant.promo_label}</p></section>
                <div className="mt-6 flex flex-wrap gap-3">
                    <a href="https://www.gojek.com/" target="_blank" rel="noreferrer" className="rounded-xl bg-[#00aa13] px-5 py-3 font-bold text-white hover:bg-[#008f11]">Buka Gojek</a>
                    {merchant.maps_url && <a href={merchant.maps_url} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-300 px-5 py-3 font-bold hover:bg-slate-50">Buka Google Maps</a>}
                    <button disabled={stamped} onClick={onShowQr} className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">{stamped ? 'Kunjungan tervalidasi' : 'Tampilkan QR kunjungan'}</button>
                </div>
                <a href="/login" className="mt-7 inline-block text-sm font-bold text-emerald-700 hover:underline">← Kembali ke rute pilihan</a>
            </div>
        </article>
    );
}
