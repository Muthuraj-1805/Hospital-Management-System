import { NavLink } from 'react-router-dom';
import { FiActivity, FiClipboard, FiEdit3, FiList, FiPlusCircle, FiUser, FiUsers } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import { sections } from '../../pages/sections';

const navMap = {
  doctor: [
    { to: '/doctor/dashboard', label: 'Dashboard', icon: <FiActivity /> },
    { to: '/doctor/register', label: 'Register Doctor', icon: <FiPlusCircle /> },
    { to: '/doctor/list', label: 'Doctor List', icon: <FiList /> },
    { to: '/doctor/profile', label: 'Profile', icon: <FiUser /> },
  ],
  technician: [{ to: '/technician/dashboard', label: 'Dashboard', icon: <FiClipboard /> }],
  patient: [{ to: '/patient/dashboard', label: 'Dashboard', icon: <FiUsers /> }],
  units: [{ to: '/units/dashboard', label: 'Dashboard', icon: <FiClipboard /> }],
};

export default function Sidebar({ open, onClose }) {
  const auth = useAuth();
  const role = auth?.user?.role || 'doctor';
  const links = role === 'admin' ? [
    ...Object.entries(sections).map(([key,[label,icon]])=>({to:'/admin/'+key,label,icon})),
    ...navMap.doctor.slice(1)
  ] : navMap[role] || navMap.doctor;

  return (
    <aside className={`app-sidebar bg-white border-end shadow-sm ${open ? 'open' : ''}`}>
      <div className="sidebar-backdrop d-lg-none" onClick={onClose} role="presentation" />
      <div className="p-3 border-bottom">
        <div className="small text-uppercase text-muted">Signed in as</div>
        <div className="fw-semibold text-capitalize">{role}</div>
      </div>
      <nav className="p-2 position-relative">
        <button className="btn btn-sm btn-outline-secondary d-lg-none mb-3" type="button" onClick={onClose}>
          Close Menu
        </button>
        {links.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="me-2">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
        {role === 'doctor' && (
          <NavLink to={`/doctor/edit/${auth?.user?.docid || ''}`} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="me-2"><FiEdit3 /></span>
            <span>Edit Profile</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
