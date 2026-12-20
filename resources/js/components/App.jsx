import React, { useEffect, useRef, useState } from 'react';

const axios = window.axios;

function errorMessage(error) {
    const errors = error?.response?.data?.errors;
    if (errors) return Object.values(errors).flat()[0];
    return error?.response?.data?.message || 'Koneksi gagal. Coba lagi.';
}

function CustomerApp() {
    const [merchants, setMerchants] = useState([]);
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mode, setMode] = useState('register');
    const [form, setForm] = useState({ name: '', phone: '', origin_city: '' });
    const [notice, setNotice] = useState(document.getElementById('app')?.dataset.initialError || '');
    const [qrMerchant, setQrMerchant] = useState(null);
    const [qrPayload, setQrPayload] = useState('');
    const [memory, setMemory] = useState({ memory_date: '', memory_favorite_place: '', memory_favorite_merchant: '', memory_highlight: '', memory_note: '' });
    const [memorySaved, setMemorySaved] = useState(false);
    const qrElement = useRef(null);

    useEffect(() => {
        Promise.all([
            axios.get('/api/merchants'),
            axios.get('/api/customer/status').catch((error) => error?.response?.status === 401 ? null : Promise.reject(error)),
        ]).then(([merchantResponse, customerResponse]) => {
            setMerchants(merchantResponse.data.merchants);
            if (customerResponse?.data?.customer) setCustomer(customerResponse.data.customer);
        }).catch((error) => setNotice(errorMessage(error))).finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!customer) return undefined;
        const timer = window.setInterval(async () => {
            try {
                const response = await axios.get('/api/customer/status');
                setCustomer(response.data.customer);
            } catch (error) {
                if (error?.response?.status === 401) setCustomer(null);
            }
        }, 5000);
        return () => window.clearInterval(timer);
    }, [customer?.id]);

    useEffect(() => {
        if (!qrMerchant || !qrPayload || !qrElement.current) return undefined;
        let cancelled = false;
        const draw = () => {
            if (!cancelled && window.QRCode && qrElement.current) {
                qrElement.current.innerHTML = '';
                new window.QRCode(qrElement.current, { text: qrPayload, width: 240, height: 240, correctLevel: window.QRCode.CorrectLevel.M });
            }
        };
        if (window.QRCode) {
            draw();
        } else {
            const existing = document.querySelector('script[data-travel-pass-qr]');
            const script = existing || document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
            script.async = true;
            script.dataset.travelPassQr = 'true';
            script.onload = draw;
            if (!existing) document.head.appendChild(script);
        }
        return () => { cancelled = true; };
    }, [qrMerchant, qrPayload]);

    function updateForm(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function submitCustomer(event) {
        event.preventDefault();
        setNotice('');
        try {
            const endpoint = mode === 'register' ? '/customer/register' : '/customer/login';
            const response = await axios.post(endpoint, form);
            const status = await axios.get('/api/customer/status');
            setCustomer(status.data.customer);
            setNotice(mode === 'register' ? `Aktivasi berhasil. ID Travel Pass Anda ${response.data.customer.id}.` : 'Berhasil masuk ke E-Book.');
        } catch (error) {
            setNotice(errorMessage(error));
        }
    }

    async function logout() {
        await axios.post('/customer/logout');
        setCustomer(null);
        setForm({ name: '', phone: '', origin_city: '' });
        setNotice('Anda sudah keluar dari E-Book.');
    }

    async function showQr(merchant) {
        setQrMerchant(merchant);
        setQrPayload('');
        setNotice('');
        try {
            const response = await axios.get(`/api/customer/qr/${merchant.code}`);
            setQrPayload(response.data.payload);
        } catch (error) {
            setQrMerchant(null);
            setNotice(errorMessage(error));
        }
    }

    async function saveMemory(event) {
        event.preventDefault();
        setMemorySaved(false);
        try {
            await axios.patch('/customer/memories', memory);
            setMemorySaved(true);
        } catch (error) {
            setNotice(errorMessage(error));
        }
    }

    if (loading) {
        return <main className="grid min-h-screen place-items-center bg-[#f4f7f4] text-slate-700">Memuat Travel Pass…</main>;
    }

    return (
        <main className="min-h-screen bg-[#f4f7f4] text-slate-900">
            <header className="bg-[#00aa13] text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
                    <div className="flex items-center gap-3">
                        <img src="/assets/travel-pass/LOGO---GOJEK-2.webp" alt="Gojek" className="h-10 w-10 rounded-xl bg-white object-contain p-1" />
                        <div>
                            <img src="/assets/travel-pass/YUKLIBUR.webp" alt="YUKLIBUR" className="mb-1 h-5 w-auto object-contain object-left" />
                            <h1 className="text-2xl font-black sm:text-3xl">My Bandung Journey</h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <a href="/spg/login" className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold hover:bg-white/10">Portal SPG</a>
                        {customer && <button onClick={logout} className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold hover:bg-white/10">Keluar</button>}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-5 py-8">
                {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-900">{notice}</div>}
                {!customer ? (
                    <section className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                        <p className="text-sm font-bold uppercase tracking-wide text-[#008f11]">E-Book Travel Pass</p>
                        <h2 className="mt-2 text-2xl font-extrabold">{mode === 'register' ? 'Aktivasi Travel Pass' : 'Masuk ke E-Book'}</h2>
                        <img src="/assets/travel-pass/Travel-Pass---Cover.webp" alt="Cover E-Book Travel Pass Bandung" className="mt-5 w-full rounded-2xl object-cover" /><p className="mt-4 text-sm leading-6 text-slate-600">Simpan progres kunjungan dan kumpulkan stamp dari merchant partner Bandung.</p>
                        <form onSubmit={submitCustomer} className="mt-6 space-y-4">
                            <label className="block text-sm font-semibold">Nama lengkap<input required name="name" value={form.name} onChange={updateForm} autoComplete="name" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100" /></label>
                            <label className="block text-sm font-semibold">Nomor WhatsApp<input required name="phone" value={form.phone} onChange={updateForm} inputMode="tel" autoComplete="tel" placeholder="08xxxxxxxxxx" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100" /></label>
                            {mode === 'register' && <label className="block text-sm font-semibold">Asal kota<input required name="origin_city" value={form.origin_city} onChange={updateForm} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100" /></label>}
                            <button className="w-full rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white hover:bg-[#008f11]">{mode === 'register' ? 'Aktivasi dan buka E-Book' : 'Masuk'}</button>
                        </form>
                        <button onClick={() => { setNotice(''); setMode(mode === 'register' ? 'login' : 'register'); }} className="mt-5 text-sm font-bold text-[#008f11]">{mode === 'register' ? 'Sudah aktivasi? Masuk di sini' : 'Belum aktivasi? Daftar di sini'}</button>
                    </section>
                ) : (
                    <>
                        <section className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
                            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                                <p className="text-sm font-semibold text-slate-500">Halo, {customer.name}</p>
                                <h2 className="mt-1 text-2xl font-extrabold">ID Travel Pass: {customer.id}</h2>
                                <p className="mt-2 text-sm text-slate-600">{customer.origin_city} · Nikmati rekomendasi, promo, dan rute liburan Bandung.</p>
                            </div>
                            <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
                                <p className="text-sm font-bold text-emerald-300">PROGRES STAMP</p>
                                <div className="mt-2 flex items-end gap-2"><strong className="text-5xl font-black">{customer.total_stamps}</strong><span className="pb-1 text-lg text-slate-300">/ 8 stamp</span></div>
                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#00aa13] transition-all" style={{ width: `${Math.min(customer.total_stamps / 8 * 100, 100)}%` }} /></div>
                            </div>
                        </section>

                        <section className="mt-10">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">Panduan perjalanan</p>
                            <h2 className="mt-1 text-2xl font-extrabold">E-Book Travel Pass Bandung</h2>
                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                {['Travel-Pass---Cover.webp', 'Travel-Pass---Page-1---2.webp', 'Travel-Pass---Page-2---3.webp', 'Travel-Pass---Page-3---4.webp'].map((page, index) => (
                                    <figure key={page} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                        <img src={`/assets/travel-pass/${page}`} alt={index === 0 ? 'Cover Travel Pass Bandung' : `Halaman ${index} E-Book Travel Pass`} loading="lazy" className="h-auto w-full object-contain" />
                                    </figure>
                                ))}
                            </div>
                        </section>
                        <section className="mt-10">
                            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">Rute pilihan</p><h2 className="mt-1 text-2xl font-extrabold">8 merchant partner</h2></div><p className="text-sm text-slate-500">Progres diperbarui otomatis</p></div>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {merchants.map((merchant, index) => {
                                    const stamped = Boolean(customer.stamps?.[merchant.code]);
                                    return <article key={merchant.code} className="flex min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                        <div className="flex items-center justify-between"><span className="text-xs font-black uppercase tracking-wider text-slate-400">RUTE {index + 1} · {merchant.code}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${stamped ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{stamped ? 'STAMPED' : 'BELUM'}</span></div>
                                        <h3 className="mt-4 text-lg font-extrabold">{merchant.name}</h3><p className="mt-1 text-sm font-semibold text-[#008f11]">{merchant.promo_label}</p>
                                        {stamped && <p className="mt-2 text-xs text-slate-500">Tervalidasi {new Date(customer.stamps[merchant.code]).toLocaleString('id-ID')}</p>}
                                        <button disabled={stamped} onClick={() => showQr(merchant)} className="mt-auto rounded-xl bg-[#00aa13] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#008f11] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">{stamped ? 'Stamp berhasil' : 'Tampilkan QR stamp'}</button>
                                    </article>;
                                })}
                            </div>
                        </section>

                        <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">Memories from Bandung</p><h2 className="mt-1 text-2xl font-extrabold">Catat momen perjalanan</h2></div>
                            <form onSubmit={saveMemory} className="mt-5 grid gap-4 md:grid-cols-2">
                                <label className="text-sm font-semibold">Tanggal perjalanan<input type="date" value={memory.memory_date} onChange={(event) => setMemory({ ...memory, memory_date: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" /></label>
                                <label className="text-sm font-semibold">Tempat favorit<input value={memory.memory_favorite_place} onChange={(event) => setMemory({ ...memory, memory_favorite_place: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" /></label>
                                <label className="text-sm font-semibold">Merchant favorit<select value={memory.memory_favorite_merchant} onChange={(event) => setMemory({ ...memory, memory_favorite_merchant: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"><option value="">Pilih merchant</option>{merchants.map((merchant) => <option key={merchant.code} value={merchant.name}>{merchant.name}</option>)}</select></label>
                                <label className="text-sm font-semibold">Momen paling berkesan<input value={memory.memory_highlight} onChange={(event) => setMemory({ ...memory, memory_highlight: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" /></label>
                                <label className="text-sm font-semibold md:col-span-2">A Little Note from Bandung<textarea rows="3" value={memory.memory_note} onChange={(event) => setMemory({ ...memory, memory_note: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5" /></label>
                                <div className="flex items-center gap-3 md:col-span-2"><button className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white">Simpan memories</button>{memorySaved && <span role="status" className="text-sm font-semibold text-emerald-700">Memories tersimpan.</span>}</div>
                            </form>
                        </section>
                    </>
                )}
            </div>

            {qrMerchant && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-label={`QR stamp ${qrMerchant.name}`} onClick={() => { setQrMerchant(null); setQrPayload(''); }}><div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl" onClick={(event) => event.stopPropagation()}><p className="text-xs font-bold uppercase tracking-widest text-[#008f11]">STAMP HERE</p><h2 className="mt-2 text-xl font-extrabold">{qrMerchant.name}</h2><div ref={qrElement} className="mx-auto mt-5 flex min-h-60 w-60 items-center justify-center rounded-2xl bg-white p-2">{!qrPayload && <span className="text-sm text-slate-500">Menyiapkan QR…</span>}</div><p className="mt-4 text-sm text-slate-600">Tunjukkan QR ini kepada SPG di merchant.</p><button onClick={() => { setQrMerchant(null); setQrPayload(''); }} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">Tutup</button></div></div>}
        </main>
    );
}


function SpgPortal() {
    const [merchants, setMerchants] = useState([]);
    const [user, setUser] = useState(null);
    const [merchantCode, setMerchantCode] = useState('');
    const [pin, setPin] = useState('');
    const [customerId, setCustomerId] = useState('');
    const [notice, setNotice] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef(null);

    useEffect(() => {
        axios.get('/api/merchants').then((response) => {
            setMerchants(response.data.merchants);
            if (response.data.merchants.length) setMerchantCode(response.data.merchants[0].code);
        }).catch((error) => setNotice(errorMessage(error)));
        axios.get('/spg/session').then((response) => setUser(response.data.user)).catch(() => {});
        return () => {
            if (scannerRef.current?.isScanning) scannerRef.current.stop().catch(() => {});
        };
    }, []);

    async function login(event) {
        event.preventDefault();
        setNotice('');
        try {
            await axios.post('/spg/login', { merchant_code: merchantCode, pin });
            window.location.assign('/spg/scanner');
        } catch (error) {
            setNotice(errorMessage(error));
        }
    }

    async function validate(payload) {
        try {
            const response = await axios.post('/spg/stamps', payload);
            setNotice(`✅ ${response.data.customer_name} berhasil mendapat stamp. Progres ${response.data.total_stamps}/8.`);
        } catch (error) {
            setNotice(errorMessage(error));
        }
    }

    async function startScanner() {
        setNotice('');
        try {
            if (!window.Html5Qrcode) {
                await new Promise((resolve, reject) => {
                    let script = document.querySelector('script[data-travel-pass-scanner]');
                    if (!script) {
                        script = document.createElement('script');
                        script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
                        script.async = true;
                        script.dataset.travelPassScanner = 'true';
                        document.head.appendChild(script);
                    }
                    script.addEventListener('load', resolve, { once: true });
                    script.addEventListener('error', reject, { once: true });
                });
            }
            const scanner = new window.Html5Qrcode('spg-reader');
            scannerRef.current = scanner;
            await scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 230, height: 230 } }, async (decodedText) => {
                try {
                    await scanner.stop();
                    let qr;
                    try { qr = JSON.parse(decodedText); } catch { throw new Error('Format QR tidak valid.'); }
                    if (qr.merchant_id !== user.merchant_code) throw new Error('QR ini bukan untuk merchant tempat Anda bertugas.');
                    await validate({ customer_id: qr.customer_id, signature: qr.signature });
                } catch (error) {
                    setNotice(errorMessage(error));
                }
                setIsScanning(false);
            });
            setIsScanning(true);
        } catch (error) {
            setNotice(error?.message || 'Kamera tidak dapat dibuka. Gunakan input manual.');
            setIsScanning(false);
        }
    }

    async function submitManual(event) {
        event.preventDefault();
        await validate({ customer_id: customerId.trim().toUpperCase(), manual: true });
        setCustomerId('');
    }

    async function logout() {
        await axios.post('/spg/logout');
        window.location.assign('/spg/login');
    }

    return (
        <main className="min-h-screen bg-[#f4f7f4] text-slate-900">
            <header className="bg-[#00aa13] text-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">YUKLIBUR • TRAVEL PASS</p><h1 className="mt-1 text-2xl font-black">Portal SPG</h1></div><a href="/" className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold">Customer</a></div></header>
            <div className="mx-auto max-w-3xl px-5 py-8">
                {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800">{notice}</div>}
                {!user ? <section className="mx-auto max-w-md rounded-3xl bg-white p-7 shadow-sm"><h2 className="text-2xl font-extrabold">Login merchant</h2><p className="mt-2 text-sm text-slate-600">Pilih lokasi tugas dan masukkan PIN SPG.</p><form onSubmit={login} className="mt-6 space-y-4"><label className="block text-sm font-semibold">Merchant<select required value={merchantCode} onChange={(event) => setMerchantCode(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3">{merchants.map((merchant) => <option value={merchant.code} key={merchant.code}>{merchant.code} · {merchant.name}</option>)}</select></label><label className="block text-sm font-semibold">PIN<input required type="password" value={pin} onChange={(event) => setPin(event.target.value)} autoComplete="current-password" className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" /></label><button className="w-full rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white">Masuk</button></form></section> : <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#008f11]">{user.merchant_code}</p><h2 className="mt-1 text-2xl font-extrabold">{user.merchant_name}</h2><p className="mt-1 text-sm text-slate-600">SPG bertugas: {user.name}</p></div><button onClick={logout} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold">Keluar</button></div><div id="spg-reader" className="mt-6 min-h-64 overflow-hidden rounded-2xl bg-slate-100" />{!isScanning && <button onClick={startScanner} className="mt-4 w-full rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white">{scannerRef.current ? 'Scan QR berikutnya' : 'Buka kamera scanner'}</button>}<div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />Input manual<span className="h-px flex-1 bg-slate-200" /></div><form onSubmit={submitManual} className="flex flex-col gap-3 sm:flex-row"><input required value={customerId} onChange={(event) => setCustomerId(event.target.value)} placeholder="ID Customer, misalnya TP001" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3" /><button className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white">Validasi stamp</button></form></section>}
            </div>
        </main>
    );
}

export default function App() {
    return window.location.pathname.startsWith('/spg') ? <SpgPortal /> : <CustomerApp />;
}




