import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-speedometer2', end: true }],
  },
  {
    label: 'Academics',
    items: [
      { to: '/admin/departments', label: 'Departments', icon: 'bi-diagram-3' },
      { to: '/admin/courses', label: 'Courses', icon: 'bi-journal-bookmark' },
      { to: '/admin/timetable', label: 'Timetable', icon: 'bi-calendar-week' },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/admin/students', label: 'Students', icon: 'bi-mortarboard' },
      { to: '/admin/faculty', label: 'Faculty', icon: 'bi-person-badge' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/attendance', label: 'Attendance', icon: 'bi-calendar-check' },
      { to: '/admin/announcements', label: 'Announcements', icon: 'bi-megaphone' },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/admin/profile', label: 'Profile', icon: 'bi-person-circle' }],
  },
];

const TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/students': 'Students',
  '/admin/faculty': 'Faculty',
  '/admin/departments': 'Departments',
  '/admin/courses': 'Courses',
  '/admin/attendance': 'Attendance',
  '/admin/timetable': 'Timetable',
  '/admin/announcements': 'Announcements',
  '/admin/profile': 'Profile',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = TITLES[location.pathname] || 'AcademiaX';

  return (
    <div className="ax-shell">
      <Sidebar navGroups={NAV_GROUPS} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="ax-main">
        <Topbar title={title} onMenuClick={() => setSidebarOpen((o) => !o)} />
        <main className="ax-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
