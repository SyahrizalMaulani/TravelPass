import CustomerApp from './CustomerApp';
import ManpowerPortal from './ManpowerPortal';
import AdminApp from './AdminApp';

export default function App() {
    return window.location.pathname.startsWith('/admin') ? (
        <AdminApp />
    ) : window.location.pathname.startsWith('/spg') ||
        window.location.pathname.startsWith('/gs') ? (
        <ManpowerPortal />
    ) : (
        <CustomerApp />
    );
}
