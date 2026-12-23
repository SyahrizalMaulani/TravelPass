import React, { useEffect, useRef, useState } from 'react';
import { errorMessage, responseFieldErrors } from './shared/errors';
import FieldError from './shared/FieldError';
import VisitValidationDialog from './manpower/VisitValidationDialog';
import CustomerSearchDialog from './manpower/CustomerSearchDialog';
import RegisteredCustomerDialog from './manpower/RegisteredCustomerDialog';

const axios = window.axios;
const GROUND_STAFF_PLACEMENTS = [
    { code: 'GSP-KIARA', name: 'Stasiun Kiaracondong' },
    { code: 'GSP-BANDUNG', name: 'Stasiun Bandung' },
    { code: 'GSP-PADALARANG', name: 'KCIC Padalarang' },
    { code: 'GSP-HUSEIN', name: 'Airport Husein' },
];

function SpgPortal() {
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const initialType = pathParts[0] === 'gs' ? 'gs' : 'spg';
    const initialPlacement = pathParts[1] === 'login' ? pathParts[2] || '' : '';
    const initialStaffCode = pathParts[1] === 'login' ? pathParts[3] || '' : '';
    const [merchants, setMerchants] = useState([]);
    const [user, setUser] = useState(null);
    const [staffCode, setStaffCode] = useState(initialStaffCode);
    const [manpowerType, setManpowerType] = useState(initialType);
    const [placement, setPlacement] = useState(initialPlacement);
    const [pin, setPin] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [registration, setRegistration] = useState({
        name: "",
        phone: "",
        origin_city: "",
        plus_proof: null,
    });
    const [registeredCustomer, setRegisteredCustomer] = useState(null);
    const [showSearch, setShowSearch] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [customerSearch, setCustomerSearch] = useState("");
    const [customerResults, setCustomerResults] = useState([]);
    const [notice, setNotice] = useState("");
    const [isScanning, setIsScanning] = useState(false);
    const [busyAction, setBusyAction] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const scannerRef = useRef(null);
    const registrationProofInput = useRef(null);

    function updateRegistration(field, value) {
        setRegistration((current) => ({ ...current, [field]: value }));
        setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }

    function updateLoginRoute(type, placementCode, code) {
        const prefix = type === 'gs' ? '/gs/login' : '/spg/login';
        const nextPath = placementCode && code
            ? `${prefix}/${encodeURIComponent(placementCode)}/${encodeURIComponent(code)}`
            : prefix;
        window.history.replaceState({}, '', nextPath);
    }

    useEffect(() => {
        axios
            .get("/api/merchants")
            .then((response) => setMerchants(response.data.merchants))
            .catch((error) => setNotice(errorMessage(error)));
        axios
            .get("/spg/session")
            .then((response) => {
                setUser(response.data.user);
                if (
                    window.location.pathname.endsWith("/scanner") &&
                    response.data.user.type === "spg"
                ) {
                    setShowScanner(true);
                }
            })
            .catch(() => {});
        return () => {
            if (scannerRef.current?.isScanning) {
                scannerRef.current.stop().catch(() => {});
            }
        };
    }, []);

    async function login(event) {
        event.preventDefault();
        setNotice("");
        setFieldErrors({});
        setBusyAction("login");
        try {
            const prefix = manpowerType === 'gs' ? '/gs' : '/spg';
            const response = await axios.post(`${prefix}/login/${encodeURIComponent(placement)}/${encodeURIComponent(staffCode)}`, {
                staff_code: staffCode,
                pin,
                placement_code: placement,
            });
            window.location.assign(response.data.user.portal_url);
        } catch (error) {
            setFieldErrors(responseFieldErrors(error));
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function registerCustomer(event) {
        event.preventDefault();
        setNotice("");
        setFieldErrors({});
        setBusyAction("register");
        const body = new FormData();
        Object.entries(registration).forEach(([key, value]) => {
            if (value) body.append(key, value);
        });
        try {
            const response = await axios.post("/spg/customers", body);
            setNotice(
                `✅ ${response.data.customer.name} terdaftar dengan kode ${response.data.customer.id} di ${response.data.customer.registration_location}.`
            );
            setRegisteredCustomer({
                ...response.data.customer,
                url: `${window.location.origin}/login/${encodeURIComponent(
                    response.data.customer.id
                )}`,
            });
            setRegistration({
                name: "",
                phone: "",
                origin_city: "",
                plus_proof: null,
            });
            if (registrationProofInput.current)
                registrationProofInput.current.value = "";
        } catch (error) {
            setFieldErrors(responseFieldErrors(error));
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function searchCustomers(event) {
        event.preventDefault();
        setFieldErrors({});
        setBusyAction("search");
        try {
            const response = await axios.get("/spg/customers/search", {
                params: { q: customerSearch },
            });
            setCustomerResults(response.data.customers);
        } catch (error) {
            setFieldErrors(responseFieldErrors(error));
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function validate(payload) {
        setBusyAction("stamp");
        try {
            const response = await axios.post("/spg/stamps", payload);
            setNotice(
                `✅ ${response.data.customer_name} berhasil mendapat stamp. Progres ${response.data.total_stamps}/8.`
            );
        } catch (error) {
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    async function startScanner() {
        setNotice("");
        setBusyAction("scanner");
        try {
            if (!window.Html5Qrcode) {
                await new Promise((resolve, reject) => {
                    let script = document.querySelector(
                        "script[data-travel-pass-scanner]"
                    );
                    if (!script) {
                        script = document.createElement("script");
                        script.src =
                            "https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js";
                        script.async = true;
                        script.dataset.travelPassScanner = "true";
                        document.head.appendChild(script);
                    }
                    script.addEventListener("load", resolve, { once: true });
                    script.addEventListener("error", reject, { once: true });
                });
            }
            const scanner = new window.Html5Qrcode("spg-reader");
            scannerRef.current = scanner;
            await scanner.start(
                { facingMode: "environment" },
                { fps: 10, qrbox: { width: 230, height: 230 } },
                async (decodedText) => {
                    try {
                        await scanner.stop();
                        let qr;
                        try {
                            qr = JSON.parse(decodedText);
                        } catch {
                            throw new Error("Format QR tidak valid.");
                        }
                        if (
                            user.type === "spg" &&
                            qr.merchant_id !== user.merchant_code
                        )
                            throw new Error(
                                "QR ini bukan untuk merchant tempat Anda bertugas."
                            );
                        await validate({
                            customer_id: qr.customer_id,
                            signature: qr.signature,
                        });
                    } catch (error) {
                        setNotice(errorMessage(error));
                    }
                    setIsScanning(false);
                }
            );
            setIsScanning(true);
        } catch (error) {
            setNotice(
                error?.message ||
                    "Kamera tidak dapat dibuka. Gunakan input manual."
            );
            setIsScanning(false);
        } finally {
            setBusyAction("");
        }
    }

    useEffect(() => {
        if (!showScanner || user?.type !== "spg") return undefined;
        const timer = window.setTimeout(() => {
            startScanner();
        }, 150);
        return () => window.clearTimeout(timer);
    }, [showScanner, user?.type]);

    async function closeScanner() {
        if (scannerRef.current?.isScanning)
            await scannerRef.current.stop().catch(() => {});
        setIsScanning(false);
        setShowScanner(false);
    }

    async function submitManual(event) {
        event.preventDefault();
        await validate({
            customer_id: customerId.trim().toUpperCase(),
            manual: true,
        });
        setCustomerId("");
    }

    async function logout() {
        setBusyAction("logout");
        try {
            await axios.post("/spg/logout");
            setUser(null);
            setRegisteredCustomer(null);
            setShowScanner(false);
            window.history.replaceState({}, "", "/spg/login");
        } catch (error) {
            setNotice(errorMessage(error));
        } finally {
            setBusyAction("");
        }
    }

    return (
        <main className="min-h-screen bg-[#f4f7f4] text-slate-900">
            <header className="bg-[#00aa13] text-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                            YUKLIBUR • TRAVEL PASS
                        </p>
                        <h1 className="mt-1 text-2xl font-black">
                            Portal Manpower
                        </h1>
                    </div>
                    <a
                        href="/"
                        className="rounded-full border border-white/60 px-4 py-2 text-sm font-bold"
                    >
                        Customer
                    </a>
                </div>
            </header>
            <div className="mx-auto max-w-3xl px-5 py-8">
                {notice && (
                    <div
                        role="status"
                        className="mb-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800"
                    >
                        {notice}
                    </div>
                )}
                {!user ? (
                    <section className="mx-auto max-w-md rounded-3xl bg-white p-7 shadow-sm">
                        <h2 className="text-2xl font-extrabold">
                            Login Manpower
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Akses khusus petugas. Pilih jenis, penempatan, kode,
                            dan PIN.
                        </p>
                        <div
                            className="mt-5 grid grid-cols-2 gap-2"
                            role="group"
                            aria-label="Jenis Manpower"
                        >
                            <button
                                type="button"
                                aria-pressed={manpowerType === "spg"}
                                onClick={() => {
                                    setManpowerType("spg");
                                    setPlacement("");
                                    setStaffCode("");
                                    updateLoginRoute('spg', '', '');
                                }}
                                className={`rounded-xl border px-4 py-3 font-extrabold ${
                                    manpowerType === "spg"
                                        ? "border-[#00aa13] bg-emerald-50 text-emerald-800"
                                        : "border-slate-200 bg-white text-slate-700"
                                }`}
                            >
                                SPG
                            </button>
                            <button
                                type="button"
                                aria-pressed={manpowerType === "gs"}
                                onClick={() => {
                                    setManpowerType("gs");
                                    setPlacement("");
                                    setStaffCode("");
                                    updateLoginRoute('gs', '', '');
                                }}
                                className={`rounded-xl border px-4 py-3 font-extrabold ${
                                    manpowerType === "gs"
                                        ? "border-[#00aa13] bg-emerald-50 text-emerald-800"
                                        : "border-slate-200 bg-white text-slate-700"
                                }`}
                            >
                                GS
                            </button>
                        </div>
                        <form onSubmit={login} className="mt-4 space-y-4">
                            <label className="block text-sm font-semibold">
                                Penempatan
                                <select
                                    required
                                    value={placement}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        setPlacement(value);
                                        setFieldErrors((current) => ({ ...current, placement_code: undefined }));
                                        setStaffCode(
                                            manpowerType === "spg" ? value : ""
                                        );
                                        updateLoginRoute(manpowerType, value, manpowerType === 'spg' ? value : '');
                                    }}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3"
                                >
                                    <option value="">Pilih penempatan</option>
                                    {manpowerType === "spg"
                                        ? merchants.map((merchant) => (
                                              <option
                                                  value={merchant.code}
                                                  key={merchant.code}
                                              >
                                                  {merchant.name}
                                              </option>
                                          ))
                                        : GROUND_STAFF_PLACEMENTS.map(
                                              (item) => (
                                                  <option
                                                      value={item.code}
                                                      key={item.code}
                                                  >
                                                      {item.name}
                                                  </option>
                                              )
                                          )}
                                </select>
                                <FieldError message={fieldErrors.placement_code?.[0]} />
                            </label>
                            {manpowerType === "gs" && placement && (
                                <label className="block text-sm font-semibold">
                                    Kode GS
                                    <input
                                        required
                                        value={staffCode}
                                        onChange={(event) =>
                                            { const value = event.target.value.toUpperCase(); setStaffCode(value); setFieldErrors((current) => ({ ...current, staff_code: undefined })); updateLoginRoute('gs', placement, value); }
                                        }
                                        placeholder="GS-TP1"
                                        aria-invalid={Boolean(fieldErrors.staff_code)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 uppercase"
                                    />
                                    <FieldError message={fieldErrors.staff_code?.[0]} />
                                </label>
                            )}
                            <label className="block text-sm font-semibold">
                                PIN
                                <input
                                    required
                                    type="password"
                                    value={pin}
                                    onChange={(event) =>
                                        { setPin(event.target.value); setFieldErrors((current) => ({ ...current, pin: undefined })); }
                                    }
                                    autoComplete="current-password"
                                    aria-invalid={Boolean(fieldErrors.pin)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"
                                />
                                <FieldError message={fieldErrors.pin?.[0]} />
                            </label>
                            {busyAction === "login" && (
                                <p
                                    role="status"
                                    aria-live="polite"
                                    className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                                >
                                    Memuat data Manpower…
                                </p>
                            )}
                            <button
                                disabled={!staffCode || Boolean(busyAction)}
                                className="w-full rounded-xl bg-[#07543f] px-5 py-3 font-extrabold text-white disabled:cursor-wait disabled:opacity-70"
                            >
                                {busyAction === "login"
                                    ? "Memuat data…"
                                    : "Masuk Manpower"}
                            </button>
                        </form>
                    </section>
                ) : (
                    <>
                        <section className="mb-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-[#008f11]">
                                        {user.staff_code} ·{" "}
                                        {user.type?.toUpperCase()}
                                    </p>
                                    <h2 className="mt-1 text-2xl font-extrabold">
                                        {user.location_name}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Manpower: {user.name}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {user.type === "spg" && (
                                        <button
                                            onClick={() => setShowScanner(true)}
                                            className="rounded-xl bg-[#00aa13] px-4 py-2 font-bold text-white hover:bg-[#008f11]"
                                        >
                                            Validasi kunjungan
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            setShowSearch(true);
                                            setCustomerResults([]);
                                        }}
                                        className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold hover:bg-slate-50"
                                    >
                                        Cari customer
                                    </button>
                                    <button
                                        disabled={busyAction === "logout"}
                                        onClick={logout}
                                        className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold disabled:opacity-70"
                                    >
                                        {busyAction === "logout"
                                            ? "Keluar…"
                                            : "Keluar"}
                                    </button>
                                </div>
                            </div>
                            <h3 className="mt-7 text-xl font-extrabold">
                                Daftarkan customer
                            </h3>
                            <p className="mt-1 text-sm text-slate-600">
                                Periksa Gojek PLUS aktif dan unggah buktinya.
                                Registrasi tercatat di lokasi penempatan Anda.
                            </p>
                            <form
                                onSubmit={registerCustomer}
                                className="mt-4 grid gap-3 sm:grid-cols-2"
                            >
                                <label className="block text-sm font-semibold">
                                    Nama lengkap
                                    <input
                                        required
                                        value={registration.name}
                                        onChange={(event) => updateRegistration("name", event.target.value)}
                                        aria-invalid={Boolean(fieldErrors.name)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"
                                    />
                                    <FieldError message={fieldErrors.name?.[0]} />
                                </label>
                                <label className="block text-sm font-semibold">
                                    Nomor WhatsApp
                                    <input
                                        required
                                        value={registration.phone}
                                        onChange={(event) => updateRegistration("phone", event.target.value)}
                                        aria-invalid={Boolean(fieldErrors.phone)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"
                                    />
                                    <FieldError message={fieldErrors.phone?.[0]} />
                                </label>
                                <label className="block text-sm font-semibold">
                                    Asal kota
                                    <input
                                        required
                                        value={registration.origin_city}
                                        onChange={(event) => updateRegistration("origin_city", event.target.value)}
                                        aria-invalid={Boolean(fieldErrors.origin_city)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3"
                                    />
                                    <FieldError message={fieldErrors.origin_city?.[0]} />
                                </label>
                                <label className="block text-sm font-semibold sm:col-span-2">
                                    Bukti Gojek PLUS
                                    <input
                                        ref={registrationProofInput}
                                        required
                                        type="file"
                                        accept="image/jpeg,image/png,application/pdf"
                                        onChange={(event) => updateRegistration("plus_proof", event.target.files?.[0] || null)}
                                        className="sr-only"
                                    />
                                    <span className="mt-2 flex min-h-16 w-full flex-col items-start gap-2 rounded-xl border border-slate-300 bg-white p-2 sm:flex-row sm:items-center">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                registrationProofInput.current?.click()
                                            }
                                            className="inline-flex shrink-0 items-center rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 font-bold text-slate-800"
                                        >
                                            Pilih file bukti
                                        </button>
                                        <span className="min-w-0 truncate px-2 text-xs font-normal text-slate-500">
                                            {registration.plus_proof?.name ||
                                                "JPG, PNG, atau PDF · maks 5 MB"}
                                        </span>
                                    </span>
                                    <FieldError message={fieldErrors.plus_proof?.[0]} />
                                </label>
                                {busyAction === "register" && (
                                    <p
                                        role="status"
                                        aria-live="polite"
                                        className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 sm:col-span-2"
                                    >
                                        Sedang mengirim pendaftaran Anda, mohon
                                        ditunggu…
                                    </p>
                                )}
                                <button
                                    disabled={Boolean(busyAction)}
                                    className="rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white disabled:cursor-wait disabled:opacity-70 sm:col-span-2"
                                >
                                    {busyAction === "register"
                                        ? "Mengirim pendaftaran…"
                                        : "Daftarkan dan aktifkan Travel Pass"}
                                </button>
                            </form>
                        </section>
                        {showScanner && user.type === "spg" && (
                            <VisitValidationDialog onClose={closeScanner} notice={notice}>
                                <div
                                    id="spg-reader"
                                    className="mt-5 min-h-64 overflow-hidden rounded-2xl bg-slate-100"
                                />
                                {busyAction === "scanner" && (
                                    <p
                                        role="status"
                                        aria-live="polite"
                                        className="mt-3 text-sm font-semibold text-slate-600"
                                    >
                                        Menyiapkan kamera…
                                    </p>
                                )}
                                {!isScanning && (
                                    <button
                                        disabled={Boolean(busyAction)}
                                        onClick={startScanner}
                                        className="mt-4 w-full rounded-xl bg-[#00aa13] px-5 py-3 font-extrabold text-white disabled:opacity-70"
                                    >
                                        Buka kamera scanner
                                    </button>
                                )}
                                <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                                    <span className="h-px flex-1 bg-slate-200" />
                                    Input manual
                                    <span className="h-px flex-1 bg-slate-200" />
                                </div>
                                <form
                                    onSubmit={submitManual}
                                    className="flex flex-col gap-3 sm:flex-row"
                                >
                                    <input
                                        required
                                        value={customerId}
                                        onChange={(event) =>
                                            setCustomerId(event.target.value)
                                        }
                                        placeholder="Kode Travel Pass"
                                        className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3"
                                    />
                                    <button
                                        disabled={busyAction === "stamp"}
                                        className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white disabled:opacity-70"
                                    >
                                        {busyAction === "stamp"
                                            ? "Memvalidasi stamp…"
                                            : "Validasi stamp"}
                                    </button>
                                </form>
                            </VisitValidationDialog>
                        )}
                    </>
                )}
            </div>
            <CustomerSearchDialog
                open={showSearch}
                onClose={() => setShowSearch(false)}
                onSubmit={searchCustomers}
                query={customerSearch}
                onQueryChange={(event) => {
                    setCustomerSearch(event.target.value);
                    setFieldErrors((current) => ({ ...current, q: undefined }));
                }}
                results={customerResults}
                busy={busyAction === "search"}
                error={fieldErrors.q}
            />
            <RegisteredCustomerDialog
                customer={registeredCustomer}
                onClose={() => setRegisteredCustomer(null)}
            />
        </main>
    );
}

export default SpgPortal;

