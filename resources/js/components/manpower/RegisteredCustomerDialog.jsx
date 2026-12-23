import { useEffect, useRef } from "react";

export default function RegisteredCustomerDialog({ customer, onClose }) {
    const qrElement = useRef(null);

    useEffect(() => {
        if (!customer?.url || !qrElement.current) return undefined;
        let cancelled = false;
        const draw = () => {
            if (cancelled || !window.QRCode || !qrElement.current) return;
            qrElement.current.innerHTML = "";
            new window.QRCode(qrElement.current, {
                text: customer.url,
                width: 220,
                height: 220,
                correctLevel: window.QRCode.CorrectLevel.M,
            });
        };
        if (window.QRCode) draw();
        else {
            let script = document.querySelector("script[data-travel-pass-qr]");
            if (!script) {
                script = document.createElement("script");
                script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
                script.async = true;
                script.dataset.travelPassQr = "true";
                document.head.appendChild(script);
            }
            script.addEventListener("load", draw, { once: true });
        }
        return () => { cancelled = true; };
    }, [customer]);

    if (!customer) return null;

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-label="QR customer berhasil dibuat">
            <section className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Travel Pass aktif</p>
                <h3 className="mt-2 text-xl font-extrabold">{customer.name}</h3>
                <p className="mt-1 font-bold">{customer.id}</p>
                <div ref={qrElement} className="mx-auto mt-5 flex h-56 w-56 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2" />
                <p className="mt-3 text-sm text-slate-600">Minta customer memindai QR ini untuk membuka E-Book.</p>
                <button onClick={onClose} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">Selesai</button>
            </section>
        </div>
    );
}
