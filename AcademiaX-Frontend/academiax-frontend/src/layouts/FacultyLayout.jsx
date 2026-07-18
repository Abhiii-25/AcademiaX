import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/faculty/dashboard', label: 'Dashboard', icon: 'bi-speedometer2', end: true }],
  },
  {
    label: 'Teaching',
    items: [
      { to: '/faculty/courses', label: 'My Courses', icon: 'bi-journal-bookmark' },
      { to: '/faculty/students', label: 'My Students', icon: 'bi-people' },
      { to: '/faculty/attendance', label: 'Attendance', icon: 'bi-calendar-check' },
      { to: '/faculty/materials', label: 'Study Materials', icon: 'bi-file-earmark-pdf' },
      { to: '/faculty/quizzes', label: 'Quizzes', icon: 'bi-patch-question' },
      { to: '/faculty/timetable', label: 'Timetable', icon: 'bi-calendar-week' },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/faculty/profile', label: 'Profile', icon: 'bi-person-circle' }],
  },
];

const TITLES = {
  '/faculty/dashboard': 'Dashboard',
  '/faculty/courses': 'My Courses',
  '/faculty/students': 'My Students',
  '/faculty/attendance': 'Attendance',
  '/faculty/materials': 'Study Materials',
  '/faculty/quizzes': 'Quizzes',
  '/faculty/quizzes/create': 'Create Quiz',
  '/faculty/timetable': 'Timetable',
  '/faculty/profile': 'Profile',
};

export default function FacultyLayout() {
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
