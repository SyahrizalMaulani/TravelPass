import { useCallback, useEffect, useState } from 'react';

const axios = window.axios;

function Metric({ label, value }) {
    return <article className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-slate-500">{label}</p><strong className="mt-2 block text-3xl font-black">{value ?? 0}</strong></article>;
}

export default function AdminDashboard({ admin, onLogout }) {
    const [data, setData] = useState(null);
    const [pending, setPending] = useState([]);
    const [form, setForm] = useState({ name: '', login_code: '', manpower_type: 'spg', placement_code: '', pin: '' });
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [pinEdits, setPinEdits] = useState({});

    const refresh = useCallback(async () => {
        const [dashboardResponse, pendingResponse] = await Promise.all([
            axios.get('/admin/api/dashboard'),
            axios.get('/admin/customers/online-pending'),
        ]);
        setData(dashboardResponse.data.dashboard);
        setPending(pendingResponse.data.customers);
    }, []);

    useEffect(() => { refresh().catch((error) => setNotice(error?.response?.data?.message || 'Data dashboard gagal dimuat.')); }, [refresh]);

    async function createManpower(event) {
        event.preventDefault();
        setBusy(true);
        try {
            await axios.post('/admin/api/manpower', form);
            setForm({ name: '', login_code: '', manpower_type: form.manpower_type, placement_code: '', pin: '' });
            setNotice('Akun Manpower berhasil dibuat.');
            await refresh();
        } catch (error) { setNotice(error?.response?.data?.message || 'Akun gagal dibuat.'); }
        finally { setBusy(false); }
    }

    async function updateAccount(user, patch) {
        try { await axios.patch(`/admin/api/manpower/${user.id}`, patch); setNotice('Akun Manpower diperbarui.'); await refresh(); }
        catch (error) { setNotice(error?.response?.data?.message || 'Akun gagal diperbarui.'); }
    }

    async function review(customer, approved) {
        setBusy(true);
        try {
            await axios.post(`/admin/customers/online-pending/${encodeURIComponent(customer.id)}/verify`, { approved });
            setNotice(approved ? `Pendaftaran ${customer.id} disetujui.` : `Pendaftaran ${customer.id} ditolak.`);
            await refresh();
        } catch (error) { setNotice(error?.response?.data?.message || 'Verifikasi gagal.'); }
        finally { setBusy(false); }
    }

    async function logout() {
        await axios.post('/admin/logout');
        onLogout();
    }

    const placements = form.manpower_type === 'spg' ? data?.merchants || [] : data?.placements || [];

    return (
        <main className="min-h-screen bg-[#f4f7f4] text-slate-900">
            <header className="bg-[#07543f] text-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5"><div><p className="text-xs font-bold uppercase tracking-widest text-white/70">YukLibur · Travel Pass</p><h1 className="text-2xl font-black">Panel Admin</h1><p className="text-sm">Halo, {admin.name}</p></div><button onClick={logout} className="rounded-xl border border-white/40 px-4 py-2 font-bold hover:bg-white/10">Keluar</button></div></header>
            <div className="mx-auto max-w-7xl space-y-8 px-5 py-7">
                {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold">{notice}</p>}
                <section className="grid gap-4 sm:grid-cols-3"><Metric label="Pendaftaran hari ini" value={data?.registrations_today} /><Metric label="Pendaftaran online menunggu" value={data?.pending_online} /><Metric label="Validasi kunjungan hari ini" value={data?.visits_today} /></section>
                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Pendaftaran per SPG hari ini</h2><ul className="mt-4 divide-y divide-slate-100">{data?.registrations_by_spg?.map((row) => <li key={row.id} className="flex justify-between py-3"><span>{row.name} · {row.login_code}</span><strong>{row.registrations_today}</strong></li>)}{!data?.registrations_by_spg?.length && <li className="py-3 text-slate-500">Belum ada pendaftaran SPG hari ini.</li>}</ul></div>
                    <div className="rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Validasi per SPG hari ini</h2><ul className="mt-4 divide-y divide-slate-100">{data?.visits_by_spg?.map((row) => <li key={row.id} className="flex justify-between py-3"><span>{row.name} · {row.login_code}</span><strong>{row.visits_today}</strong></li>)}{!data?.visits_by_spg?.length && <li className="py-3 text-slate-500">Belum ada validasi SPG hari ini.</li>}</ul></div>
                    <div className="rounded-3xl bg-white p-6 shadow-sm lg:col-span-2"><h2 className="text-xl font-extrabold">Merchant top kunjungan hari ini</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{data?.top_merchants?.map((row, index) => <div key={row.code} className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-500">#{index + 1} · {row.code}</p><strong className="mt-1 block">{row.name}</strong><p className="mt-1 text-sm">{row.visits_today} kunjungan</p></div>)}</div></div>
                </section>
                <section className="rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Kelola akun Manpower</h2><form onSubmit={createManpower} className="mt-4 grid gap-3 md:grid-cols-5"><input required placeholder="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3" /><input required placeholder="Kode login" value={form.login_code} onChange={(e) => setForm({ ...form, login_code: e.target.value.toUpperCase() })} className="rounded-xl border border-slate-300 px-3 py-3" /><select value={form.manpower_type} onChange={(e) => setForm({ ...form, manpower_type: e.target.value, placement_code: '' })} className="rounded-xl border border-slate-300 bg-white px-3 py-3"><option value="spg">SPG</option><option value="gs">GS</option></select><select required value={form.placement_code} onChange={(e) => setForm({ ...form, placement_code: e.target.value })} className="rounded-xl border border-slate-300 bg-white px-3 py-3"><option value="">Pilih penempatan</option>{placements.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select><input required type="password" minLength={4} placeholder="PIN" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-3" /><button disabled={busy} className="rounded-xl bg-[#00aa13] px-4 py-3 font-bold text-white md:col-span-5">{busy ? 'Menyimpan…' : 'Tambah akun'}</button></form>
                    <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="py-3">Manpower</th><th>Kode</th><th>Jenis / penempatan</th><th>Status</th><th>Ganti PIN</th></tr></thead><tbody>{data?.manpower?.map((user) => <tr key={user.id} className="border-b border-slate-100"><td className="py-3 font-bold">{user.name}</td><td>{user.login_code}</td><td>{user.manpower_type?.toUpperCase()} · {user.location_name}</td><td><button onClick={() => updateAccount(user, { is_active: !user.is_active })} className={`rounded-full px-3 py-1 text-xs font-bold ${user.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{user.is_active ? 'Aktif' : 'Nonaktif'}</button></td><td><form onSubmit={(e) => { e.preventDefault(); updateAccount(user, { pin: pinEdits[user.id] }); setPinEdits({ ...pinEdits, [user.id]: '' }); }} className="flex gap-2"><input type="password" minLength={4} required value={pinEdits[user.id] || ''} onChange={(e) => setPinEdits({ ...pinEdits, [user.id]: e.target.value })} className="w-28 rounded-lg border px-2 py-1" /><button className="font-bold text-emerald-700">Simpan</button></form></td></tr>)}</tbody></table></div>
                </section>
                <section className="rounded-3xl bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Verifikasi pendaftaran online</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{pending.map((customer) => <article key={customer.id} className="rounded-2xl border border-slate-200 p-4"><p className="font-bold">{customer.name} · {customer.id}</p><p className="mt-1 text-sm text-slate-600">{customer.phone} · {customer.origin_city}</p><a href={customer.proof_url} target="_blank" rel="noreferrer" className="mt-3 inline-block font-bold text-emerald-700">Lihat bukti Gojek PLUS</a><div className="mt-3 flex gap-2"><button disabled={busy} onClick={() => review(customer, true)} className="rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white">Verifikasi</button><button disabled={busy} onClick={() => review(customer, false)} className="rounded-lg bg-rose-700 px-4 py-2 font-bold text-white">Tolak</button></div></article>)}{pending.length === 0 && <p className="text-sm text-slate-500">Tidak ada pendaftaran menunggu.</p>}</div></section>
            </div>
        </main>
    );
}
