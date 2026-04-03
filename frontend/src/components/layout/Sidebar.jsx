import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = {
  admin: [
    { section: 'Overview', items: [
      { to: '/', label: 'Dashboard' },
    ]},
    { section: 'Management', items: [
      { to: '/students', label: 'Students' },
      { to: '/faculty', label: 'Faculty' },
      { to: '/courses', label: 'Courses' },
    ]},
    { section: 'Academic', items: [
      { to: '/attendance', label: 'Attendance' },
      { to: '/exams', label: 'Exams and Results' },
      { to: '/fees', label: 'Fees' },
    ]},
  ],
  faculty: [
    { section: 'Overview', items: [
      { to: '/', label: 'Dashboard' },
    ]},
    { section: 'Teaching', items: [
      { to: '/courses', label: 'My Courses' },
      { to: '/attendance', label: 'Attendance' },
      { to: '/exams', label: 'Exams and Results' },
    ]},
  ],
  student: [
    { section: 'Overview', items: [
      { to: '/', label: 'Dashboard' },
    ]},
    { section: 'Academics', items: [
      { to: '/courses', label: 'My Courses' },
      { to: '/attendance', label: 'Attendance' },
      { to: '/exams', label: 'Results' },
      { to: '/fees', label: 'Fees' },
    ]},
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navSections = NAV_ITEMS[user?.role] || NAV_ITEMS.student;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    // Close sidebar on mobile after navigation
    if (onClose) onClose();
  };

  const initials = user ? (user.first_name[0] + user.last_name[0]).toUpperCase() : '?';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">DC</span>
          Deccan Campus ERP
        </div>
      </div>

      <nav className="sidebar-nav">
        {navSections.map((section) => (
          <div className="nav-section" key={section.section}>
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={handleNavClick}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.first_name} {user?.last_name}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '10px' }} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}
