// components/Sidebar.js
import { NavLink } from 'react-router-dom';

export default function Sidebar({ role }) {
  const commonLinks = [{ path: '/', label: 'Home' }];

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard' },
    { path: '/admin/doctors', label: 'Manage Doctors' },
    { path: '/admin/specialties', label: 'Manage Specialties' },
    { path: '/admin/schedule/add', label: 'Add Schedule' },
    { path: '/admin/schedules', label: 'Manage Schedules' },
    { path: '/admin/appointments', label: 'Appointments' },
    { path: '/admin/patients', label: 'View Patients' }
  ];

  const doctorLinks = [
    { path: '/doctor/dashboard', label: 'Dashboard' },
    { path: '/doctor/profile', label: 'Profile' },
    { path: '/doctor/schedule', label: 'My Schedule' },
    { path: '/doctor/appointments', label: 'Appointments' },
    { path: '/doctor/patients', label: 'My Patients' }
  ];

  const patientLinks = [
    { path: '/patient/dashboard', label: 'Dashboard' },
    { path: '/patient/browse-doctors', label: 'Browse Doctors' },
    { path: '/patient/appointments', label: 'My Appointments' }
  ];

  let roleLinks = [];
  if (role === 'admin') roleLinks = adminLinks;
  if (role === 'doctor') roleLinks = doctorLinks;
  if (role === 'patient') roleLinks = patientLinks;

  return (
    <div style={{ width: '220px', background: '#f5f5f5', padding: '1rem', minHeight: '100vh' }}>
      <h3>{role.toUpperCase()} Panel</h3>
      <nav>
  {[...commonLinks, ...roleLinks].map((link, i) => (
    <div key={i} style={{ margin: '10px 0' }}>
      <NavLink
        to={link.path}
        style={({ isActive }) => ({
          display: 'block',
          padding: '10px',
          borderRadius: '5px',
          textDecoration: 'none',
          color: isActive ? 'white' : '#333',
          backgroundColor: isActive ? ' #9c8e8e' : 'transparent',
          fontWeight: isActive ? 'bold' : 'normal'
        })}
      >
        {link.label}
      </NavLink>
    </div>
  ))}
</nav>

    </div>
  );
}
