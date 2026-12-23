import { useEffect, useState } from 'react';
import AdminDashboard from './admin/AdminDashboard';
import AdminLogin from './admin/AdminLogin';

const axios = window.axios;

export default function AdminApp() {
    const [admin, setAdmin] = useState(null);
    const [checking, setChecking] = useState(true);
    useEffect(() => {
        axios.get('/admin/session')
            .then((response) => setAdmin(response.data.admin))
            .catch(() => setAdmin(null))
            .finally(() => setChecking(false));
    }, []);

    if (checking) return <main className="grid min-h-screen place-items-center">Memeriksa sesi admin…</main>;
    return admin ? <AdminDashboard admin={admin} onLogout={() => setAdmin(null)} /> : <AdminLogin onLogin={setAdmin} />;
}
