import React, { useEffect, useRef, useState } from 'react';
import { errorMessage, responseFieldErrors } from './shared/errors';
import FieldError from './shared/FieldError';
import EbookReaderDialog from './customer/EbookReaderDialog';
import MerchantDetailPage from './customer/MerchantDetailPage';

const axios = window.axios;

function CustomerApp() {
    const merchantRouteCode = window.location.pathname.startsWith('/merchant/')
        ? decodeURIComponent(window.location.pathname.split('/').filter(Boolean).at(-1) || '')
        : null;
    const [merchants, setMerchants] = useState([]);
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [mode, setMode] = useState(() =>
        window.location.pathname === "/regist" ? "register" : "login"
    );
    const [form, setForm] = useState({
        name: "",
        phone: "",
        origin_city: "",
        travel_pass_code: "",
        plus_proof: null,
    });
    const [notice, setNotice] = useState(
        document.getElementById("app")?.dataset.initialError || ""
    );
    const [fieldErrors, setFieldErrors] = useState({});
    const [ebookOpen, setEbookOpen] = useState(false);
    const [qrMerchant, setQrMerchant] = useState(null);
    const [qrPayload, setQrPayload] = useState("");
    const [memory, setMemory] = useState({
        memory_date: "",
        memory_favorite_place: "",
        memory_favorite_merchant: "",
        memory_highlight: "",
        memory_note: "",
    });
    const [memorySaved, setMemorySaved] = useState(false);
    const [busyAction, setBusyAction] = useState("");
    const qrElement = useRef(null);
    const proofInput = useRef(null);

    useEffect(() => {
        Promise.all([
            axios.get("/api/merchants"),
            axios
                .get("/api/customer/status")
                .catch((error) =>
                    error?.response?.status === 401
                        ? null
                        : Promise.reject(error)
                ),
        ])
            .then(([merchantResponse, customerResponse]) => {
                setMerchants(merchantResponse.data.merchants);
                if (customerResponse?.data?.customer)
                    setCustomer(customerResponse.data.customer);
            })
            .catch((error) => setNotice(errorMessage(error)))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (!customer) return undefined;
        const timer = window.setInterval(async () => {
            try {
                const response = await axios.get("/api/customer/status");
                setCustomer(response.data.customer);
            } catch (error) {
                if (error?.response?.status === 401) {
                    setCustomer(null);
                    window.history.replaceState({}, '', '/login');
                }
            }
        }, 5000);
        return () => window.clearInterval(timer);
    }, [customer?.id]);

    useEffect(() => {
        if (!qrMerchant || !qrPayload || !qrElement.current) return undefined;
        let cancelled = false;
        const draw = () => {
            if (!cancelled && window.QRCode && qrElement.current) {
                qrElement.current.innerHTML = "";
                new window.QRCode(qrElement.current, {
                    text: qrPayload,
                    width: 240,
                    height: 240,
                    correctLevel: window.QRCode.CorrectLevel.M,
                });
            }
        };
        if (window.QRCode) {
            draw();
        } else {
            const existing = document.querySelector(
                "script[data-travel-pass-qr]"
            );
            const script = existing || document.createElement("script");
            script.src =
                "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
            script.async = true;
            script.dataset.travelPassQr = "true";
            script.onload = draw;
            if (!existing) document.head.appendChild(script);
        }
        return () => {
            cancelled = true;
        };
    }, [qrMerchant, qrPayload]);

    function updateForm(event) {
        const { name, value } = event.target;
        setForm((current) => ({
            ...current,
            [name]: value,
        }));
        setFieldErrors((current) => ({ ...current, [name]: undefined }));
    }

    async function submitCustomer(event) {
        event.preventDefault();
        setNotice("");
        setFieldErrors({});
        setBusyAction(mode);
        try {
            if (mode === "register") {
                const body = new FormData();
                Object.entries(form).forEach(([key, value]) => {
                    if (value) body.append(key, value);
                });
                const response = await axios.post("/customer/register", body);
                setNotice(
                    `Pendaftaran diterima. Kode Travel Pass: ${response.data.customer.id}. Akun aktif setelah bukti Gojek PLUS diverifikasi Manpower.`
                );
                setMode("login");
                window.history.replaceState({}, "", "/login");
                return;
            }
            const response = await axios.post("/customer/login", {
                travel_pass_code: form.travel_pass_code.trim().toUpperCase(),
            });
            const status = await axios.get("/api/customer/status");
            setCustomer(status.data.customer);
            window.history.replaceState(
                {},
                "",
                `/login/${encodeURIComponent(status.data.customer.id)}`
            );
            setNotice(
                `Berhasil masuk. Selamat datang, ${response.data.customer.name}.`
            );
        } catch (error) {
            setFieldErrors(responseFieldErrors(error));
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function logout() {
        setBusyAction("logout");
        try {
            await axios.post("/customer/logout");
            setCustomer(null);
            window.history.replaceState({}, "", "/login");
            setForm({
                name: "",
                phone: "",
                origin_city: "",
                travel_pass_code: "",
                plus_proof: null,
            });
            setNotice("Anda sudah keluar dari E-Book.");
        } catch (error) {
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function showQr(merchant) {
        setQrMerchant(merchant);
        setQrPayload("");
        setNotice("");
        setBusyAction("qr");
        try {
            const response = await axios.get(
                `/api/customer/qr/${merchant.code}`
            );
            setQrPayload(response.data.payload);
        } catch (error) {
            setQrMerchant(null);
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function saveMemory(event) {
        event.preventDefault();
        setMemorySaved(false);
        setBusyAction("memory");
        try {
            await axios.patch("/customer/memories", memory);
            setMemorySaved(true);
        } catch (error) {
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    if (loading) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#f4f7f4] text-slate-700">
                Memuat Travel Pass…
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#f4f7f4] text-slate-900">
            <header className="bg-[#00aa13] text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
                    <div className="flex items-center gap-3">
                        <img
                            src="/assets/travel-pass/LOGO---GOJEK-2.webp"
                            alt="Gojek"
                            className="h-14 w-14 rounded-sm bg-white object-contain p-1 sm:h-16 sm:w-16"
                        />
                        <div>
                            <h1 className="text-xl font-black leading-tight sm:text-3xl">
                                Travel Pass Gojek Bandung
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {!customer && (
                            <>
                                <a
                                    href="/login"
                                    aria-current={
                                        mode === "login" ? "page" : undefined
                                    }
                                    className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold hover:bg-white/10"
                                >
                                    Masuk
                                </a>
                                <a
                                    href="/regist"
                                    aria-current={
                                        mode === "register" ? "page" : undefined
                                    }
                                    className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold hover:bg-white/10"
                                >
                                    Daftar
                                </a>
                            </>
                        )}
                        {!customer && (
                            <a
                                href="/spg/login"
                                className="inline-flex items-center gap-2 rounded-lg bg-[#07543f] px-4 py-2 text-sm font-extrabold text-white shadow-sm ring-1 ring-white/30 hover:bg-[#064432]"
                                aria-label="Akses khusus petugas Manpower"
                            >
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <rect
                                        x="4"
                                        y="10"
                                        width="16"
                                        height="11"
                                        rx="2"
                                    />
                                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                </svg>
                                <span>Manpower</span>
                            </a>
                        )}
                        {customer && (
                            <button
                                disabled={busyAction === "logout"}
                                onClick={logout}
                                className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-70"
                            >
                                {busyAction === "logout" ? "Keluar…" : "Keluar"}
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-5 py-8">
                {notice && (
                    <div
                        role="status"
                        className="mb-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-900"
                    >
                        {notice}
                    </div>
                )}
                {!customer ? (
                    <section className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-9">
                        <p className="text-sm font-bold uppercase tracking-wide text-[#008f11]">
                            E-Book Travel Pass
                        </p>
                        <h2 className="mt-2 text-2xl font-extrabold">
                            {mode === "register"
                                ? "Daftar Travel Pass Online"
                                : "Masuk ke E-Book"}
                        </h2>
                        <img
                            src="/assets/travel-pass/Travel-Pass---Cover.webp"
                            alt="Cover E-Book Travel Pass Bandung"
                            className="mt-5 w-full rounded-2xl object-cover"
                        />
                        <p className="mt-4 text-sm leading-6 text-slate-600">
                            Simpan progres kunjungan dan kumpulkan stamp dari
                            merchant partner Bandung.
                        </p>
                        <form
                            onSubmit={submitCustomer}
                            className="mt-6 space-y-4"
                        >
                            {mode === "register" ? (
                                <>
                                    <label className="block text-sm font-semibold">
                                        Nama lengkap
                                        <input
                                            required
                                            name="name"
                                            value={form.name}
                                            onChange={updateForm}
                                            autoComplete="name"
                                            aria-invalid={Boolean(fieldErrors.name)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100"
                                        />
                                        <FieldError message={fieldErrors.name?.[0]} />
                                    </label>
                                    <label className="block text-sm font-semibold">
                                        Nomor WhatsApp
                                        <input
                                            required
                                            name="phone"
                                            value={form.phone}
                                            onChange={updateForm}
                                            inputMode="tel"
                                            autoComplete="tel"
                                            placeholder="08xxxxxxxxxx"
                                            aria-invalid={Boolean(fieldErrors.phone)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100"
                                        />
                                        <FieldError message={fieldErrors.phone?.[0]} />
                                    </label>
                                    <label className="block text-sm font-semibold">
                                        Asal kota
                                        <input
                                            required
                                            name="origin_city"
                                            value={form.origin_city}
                                            onChange={updateForm}
                                            aria-invalid={Boolean(fieldErrors.origin_city)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100"
                                        />
                                        <FieldError message={fieldErrors.origin_city?.[0]} />
                                    </label>
                                    <label className="block text-sm font-semibold">
                                        Bukti Gojek PLUS aktif
                                        <input
                                            ref={proofInput}
                                            required
                                            type="file"
                                            accept="image/jpeg,image/jpg,image/png"
                                            onChange={(event) =>
                                                { setFieldErrors((current) => ({ ...current, plus_proof: undefined })); setForm({
                                                    ...form,
                                                    plus_proof:
                                                        event.target
                                                            .files?.[0] || null,
                                                }); }
                                            }
                                            className="sr-only"
                                        />
                                        <span className="mt-2 flex min-h-16 w-full flex-col items-start gap-2 rounded-xl border border-slate-300 bg-white p-2 sm:flex-row sm:items-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    proofInput.current?.click()
                                                }
                                                className="inline-flex shrink-0 items-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 font-bold text-slate-800"
                                            >
                                                Pilih file bukti
                                            </button>
                                            <span className="min-w-0 truncate px-2 text-xs font-normal text-slate-500">
                                                {form.plus_proof?.name ||
                                                    "JPG, JPEG atau PNG · maks 5 MB"}
                                            </span>
                                        </span>
                                        <FieldError message={fieldErrors.plus_proof?.[0]} />
                                        <span className="mt-1 block text-xs font-normal text-slate-500">
                                            Akun aktif setelah bukti diperiksa
                                            Manpower.
                                        </span>
                                    </label>
                                </>
                            ) : (
                                <label className="block text-sm font-semibold">
                                    Kode Travel Pass
                                    <input
                                        required
                                        name="travel_pass_code"
                                        value={form.travel_pass_code}
                                        onChange={updateForm}
                                        autoCapitalize="characters"
                                        placeholder="TP26NAMA001"
                                        aria-invalid={Boolean(fieldErrors.travel_pass_code)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal uppercase outline-none focus:border-[#00aa13] focus:ring-2 focus:ring-emerald-100"
                                    />
                                    <FieldError message={fieldErrors.travel_pass_code?.[0]} />
                                </label>
                            )}
                            {busyAction && (
                                <p
                                    role="status"
                                    aria-live="polite"
                                    className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                                >
                                    {busyAction === "register"
                                        ? "Sedang mengirim pendaftaran Anda, mohon ditunggu…"
                                        : "Memuat data…"}
                                </p>
                            )}
                            <button
                                disabled={Boolean(busyAction)}
                                className="w-full rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white disabled:cursor-wait disabled:opacity-70"
                            >
                                {busyAction
                                    ? busyAction === "register"
                                        ? "Mengirim pendaftaran…"
                                        : "Memuat data…"
                                    : mode === "register"
                                    ? "Kirim pendaftaran"
                                    : "Masuk"}
                            </button>
                        </form>
                        <p className="mt-5 text-sm text-slate-600">
                            {mode === "register" ? (
                                <>
                                    Sudah punya kode?{" "}
                                    <a
                                        href="/login"
                                        className="font-bold text-[#008f11]"
                                    >
                                        Masuk di sini
                                    </a>
                                </>
                            ) : (
                                <>
                                    Belum punya kode?{" "}
                                    <a
                                        href="/regist"
                                        className="font-bold text-[#008f11]"
                                    >
                                        Daftar online dengan bukti Gojek PLUS
                                    </a>
                                </>
                            )}
                        </p>
                    </section>
                ) : merchantRouteCode ? (
                    <MerchantDetailPage
                        merchant={merchants.find((item) => item.code === merchantRouteCode)}
                        stamped={Boolean(customer.stamps?.[merchantRouteCode])}
                        onShowQr={() => {
                            const merchant = merchants.find((item) => item.code === merchantRouteCode);
                            if (merchant) showQr(merchant);
                        }}
                        loading={loading}
                    />
                ) : (
                    <>
                        <section className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
                            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                                <p className="text-sm font-semibold text-slate-500">
                                    Halo, {customer.name}
                                </p>
                                <h2 className="mt-1 text-2xl font-extrabold">
                                    ID Travel Pass: {customer.id}
                                </h2>
                                <p className="mt-2 text-sm text-slate-600">
                                    {customer.origin_city} · Nikmati
                                    rekomendasi, promo, dan rute liburan
                                    Bandung.
                                </p>
                            </div>
                            <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
                                <p className="text-sm font-bold text-emerald-300">
                                    PROGRES STAMP
                                </p>
                                <div className="mt-2 flex items-end gap-2">
                                    <strong className="text-5xl font-black">
                                        {customer.total_stamps}
                                    </strong>
                                    <span className="pb-1 text-lg text-slate-300">
                                        / 8 stamp
                                    </span>
                                </div>
                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
                                    <div
                                        className="h-full rounded-full bg-[#00aa13] transition-all"
                                        style={{
                                            width: `${Math.min(
                                                (customer.total_stamps / 8) *
                                                    100,
                                                100
                                            )}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="mt-10">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">
                                Panduan perjalanan
                            </p>
                            <h2 className="mt-1 text-2xl font-extrabold">
                                E-Book Travel Pass Bandung
                            </h2>
                            <figure className="mt-5 max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <img src="/assets/travel-pass/Travel-Pass---Cover.webp" alt="Cover Travel Pass Bandung" className="h-auto w-full object-contain" />
                            </figure>
                            <button onClick={() => setEbookOpen(true)} className="mt-4 rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white hover:bg-[#008f11]">Lihat detail E-Book</button>
                        </section>
                        <section className="mt-10">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">
                                        Rute pilihan
                                    </p>
                                    <h2 className="mt-1 text-2xl font-extrabold">
                                        8 merchant partner
                                    </h2>
                                </div>
                                <p className="text-sm text-slate-500">
                                    Progres diperbarui otomatis
                                </p>
                            </div>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {merchants.map((merchant, index) => {
                                    const stamped = Boolean(
                                        customer.stamps?.[merchant.code]
                                    );
                                    return (
                                        <article
                                            key={merchant.code}
                                            className="flex min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                    RUTE {index + 1} ·{" "}
                                                    {merchant.code}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                                        stamped
                                                            ? "bg-emerald-100 text-emerald-800"
                                                            : "bg-amber-50 text-amber-800"
                                                    }`}
                                                >
                                                    {stamped
                                                        ? "STAMPED"
                                                        : "BELUM"}
                                                </span>
                                            </div>
                                            <h3 className="mt-4 text-lg font-extrabold">
                                                {merchant.title || merchant.name}
                                            </h3>
                                            <p className="mt-1 text-sm font-semibold text-[#008f11]">
                                                {merchant.promo_label}
                                            </p>
                                            {stamped && (
                                                <p className="mt-2 text-xs text-slate-500">
                                                    Tervalidasi{" "}
                                                    {new Date(
                                                        customer.stamps[
                                                            merchant.code
                                                        ]
                                                    ).toLocaleString("id-ID")}
                                                </p>
                                            )}
                                            <a href={`/merchant/${encodeURIComponent(merchant.code)}`} className="mb-3 mt-4 rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-bold hover:bg-slate-50">Lihat detail merchant</a>
                                            <button
                                                disabled={
                                                    stamped ||
                                                    busyAction === "qr"
                                                }
                                                onClick={() => showQr(merchant)}
                                                className="mt-auto rounded-xl bg-[#00aa13] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#008f11] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                                            >
                                                {stamped
                                                    ? "Stamp berhasil"
                                                    : busyAction === "qr" &&
                                                      qrMerchant?.code ===
                                                          merchant.code
                                                    ? "Menyiapkan QR…"
                                                    : "Tampilkan QR stamp"}
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#008f11]">
                                    Memories from Bandung
                                </p>
                                <h2 className="mt-1 text-2xl font-extrabold">
                                    Catat momen perjalanan
                                </h2>
                            </div>
                            <form
                                onSubmit={saveMemory}
                                className="mt-5 grid gap-4 md:grid-cols-2"
                            >
                                <label className="text-sm font-semibold">
                                    Tanggal perjalanan
                                    <input
                                        type="date"
                                        value={memory.memory_date}
                                        onChange={(event) =>
                                            setMemory({
                                                ...memory,
                                                memory_date: event.target.value,
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                                    />
                                </label>
                                <label className="text-sm font-semibold">
                                    Tempat favorit
                                    <input
                                        value={memory.memory_favorite_place}
                                        onChange={(event) =>
                                            setMemory({
                                                ...memory,
                                                memory_favorite_place:
                                                    event.target.value,
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                                    />
                                </label>
                                <label className="text-sm font-semibold">
                                    Merchant favorit
                                    <select
                                        value={memory.memory_favorite_merchant}
                                        onChange={(event) =>
                                            setMemory({
                                                ...memory,
                                                memory_favorite_merchant:
                                                    event.target.value,
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5"
                                    >
                                        <option value="">Pilih merchant</option>
                                        {merchants.map((merchant) => (
                                            <option
                                                key={merchant.code}
                                                value={merchant.name}
                                            >
                                                {merchant.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="text-sm font-semibold">
                                    Momen paling berkesan
                                    <input
                                        value={memory.memory_highlight}
                                        onChange={(event) =>
                                            setMemory({
                                                ...memory,
                                                memory_highlight:
                                                    event.target.value,
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                                    />
                                </label>
                                <label className="text-sm font-semibold md:col-span-2">
                                    A Little Note from Bandung
                                    <textarea
                                        rows="3"
                                        value={memory.memory_note}
                                        onChange={(event) =>
                                            setMemory({
                                                ...memory,
                                                memory_note: event.target.value,
                                            })
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                                    />
                                </label>
                                <div className="flex items-center gap-3 md:col-span-2">
                                    <button
                                        disabled={busyAction === "memory"}
                                        className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white disabled:cursor-wait disabled:opacity-70"
                                    >
                                        {busyAction === "memory"
                                            ? "Menyimpan memories…"
                                            : "Simpan memories"}
                                    </button>
                                    {memorySaved && (
                                        <span
                                            role="status"
                                            className="text-sm font-semibold text-emerald-700"
                                        >
                                            Memories tersimpan.
                                        </span>
                                    )}
                                </div>
                            </form>
                        </section>
                    </>
                )}
            </div>

            {qrMerchant && (
                <div
                    className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`QR stamp ${qrMerchant.name}`}
                    onClick={() => {
                        setQrMerchant(null);
                        setQrPayload("");
                    }}
                >
                    <div
                        className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <p className="text-xs font-bold uppercase tracking-widest text-[#008f11]">
                            STAMP HERE
                        </p>
                        <h2 className="mt-2 text-xl font-extrabold">
                            {qrMerchant.name}
                        </h2>
                        <div
                            ref={qrElement}
                            className="mx-auto mt-5 flex min-h-60 w-60 items-center justify-center rounded-2xl bg-white p-2"
                        >
                            {!qrPayload && (
                                <span className="text-sm text-slate-500">
                                    Menyiapkan QR…
                                </span>
                            )}
                        </div>
                        <p className="mt-4 text-sm text-slate-600">
                            Tunjukkan QR ini kepada SPG di merchant.
                        </p>
                        <button
                            onClick={() => {
                                setQrMerchant(null);
                                setQrPayload("");
                            }}
                            className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-bold text-white"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}
            <EbookReaderDialog open={ebookOpen} onClose={() => setEbookOpen(false)} />
        </main>
    );
}

export default CustomerApp;
