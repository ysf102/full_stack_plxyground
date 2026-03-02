import './App.css';
import { AdminProvider, useAdmin } from './AdminContext';
import { AdminShell } from './AdminShell';
import { AdminLogin } from './pages/AdminLogin';

function AppInner() {
  const { admin, loading } = useAdmin();
  if (loading) {
    return <div className="center">Loading...</div>;
  }
  if (!admin) {
    return <AdminLogin />;
  }
  return <AdminShell />;
}

export default function App() {
  return (
    <AdminProvider>
      <AppInner />
    </AdminProvider>
  );
}

