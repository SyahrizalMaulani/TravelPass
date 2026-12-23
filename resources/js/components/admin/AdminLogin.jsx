import { useState } from 'react';

const axios = window.axios;

export default function AdminLogin({ onLogin }) {
    const [loginCode, setLoginCode] = useState('ADMIN');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await axios.post('/admin/login', { login_code: loginCode, password });
            const response = await axios.get('/admin/session');
            onLogin(response.data.admin);
        } catch (exception) {
            setError(exception?.response?.data?.message || 'Login admin gagal.');
        } finally { setBusy(false); }
    }

    return (
        <main className="grid min-h-screen place-items-center bg-[#f4f7f4] px-5">
            <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">YukLibur · Admin</p>
                <h1 className="mt-2 text-2xl font-extrabold">Masuk panel admin</h1>
                {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">{error}</p>}
                <label className="mt-5 block text-sm font-semibold">Kode admin<input required value={loginCode} onChange={(event) => setLoginCode(event.target.value.toUpperCase())} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" /></label>
                <label className="mt-4 block text-sm font-semibold">Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3" /></label>
                <button disabled={busy} className="mt-5 w-full rounded-xl bg-[#07543f] px-5 py-3 font-extrabold text-white disabled:opacity-60">{busy ? 'Memeriksa…' : 'Masuk admin'}</button>
            </form>
        </main>
    );
}
