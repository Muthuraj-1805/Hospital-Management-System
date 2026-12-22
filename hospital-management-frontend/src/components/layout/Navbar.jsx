import { FiLogOut, FiMenu, FiUser } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import api from '../../api/axios';

export default function Navbar({ onToggleSidebar }) {
  const auth = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/logout').catch(() => {});
    auth?.logout?.();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-navbar navbar navbar-expand-lg navbar-dark bg-primary sticky-top shadow-sm">
      <div className="container-fluid">
        <button className="btn btn-primary border-0 d-lg-none me-2" type="button" onClick={onToggleSidebar}>
          <FiMenu />
        </button>
        <span className="navbar-brand fw-semibold text-white mb-0">Hospital Management</span>
        <div className="ms-auto d-flex align-items-center gap-2 text-white">
          <div className="d-none d-md-flex align-items-center gap-2 small">
            <FiUser />
            <span>{auth?.user?.docname || auth?.user?.email || 'Guest'}</span>
          </div>
          <button className="btn btn-outline-light btn-sm" type="button" onClick={handleLogout}>
            <FiLogOut className="me-1" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
